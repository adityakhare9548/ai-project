"""SmartQ ML Pipeline: CSV validation, preprocessing, RandomForest training, persistence, and inference."""

from __future__ import annotations

import json
import math
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
ARTIFACTS_DIR = BASE_DIR / "artifacts"

DATASET_PATH = DATA_DIR / "dataset.csv"
DATASET_META_PATH = ARTIFACTS_DIR / "dataset_meta.json"
MODEL_PATH = ARTIFACTS_DIR / "model.joblib"
MODEL_META_PATH = ARTIFACTS_DIR / "model_meta.json"
PREDICTIONS_LOG_PATH = ARTIFACTS_DIR / "predictions_log.json"

DATA_DIR.mkdir(parents=True, exist_ok=True)
ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

EXPECTED_FEATURES = [
    "Number_of_People",
    "Counters_Open",
    "Avg_Service_Time",
    "Time_of_Day",
    "Queue_Type",
]
NUMERIC_FEATURES = ["Number_of_People", "Counters_Open", "Avg_Service_Time"]
CATEGORICAL_FEATURES = ["Time_of_Day", "Queue_Type"]
TARGET_COLUMN = "Waiting_Time"
ALL_REQUIRED_FIELDS = EXPECTED_FEATURES + [TARGET_COLUMN]

# Common aliases to help auto-detect columns when CSV headers differ slightly
FIELD_ALIASES: Dict[str, List[str]] = {
    "Number_of_People": ["number_of_people", "people", "queue_length", "num_people", "crowd", "queue_size"],
    "Counters_Open": ["counters_open", "active_counters", "counters", "open_counters", "num_counters"],
    "Avg_Service_Time": ["avg_service_time", "service_time", "avg_prep_time", "prep_time", "average_service_time"],
    "Time_of_Day": ["time_of_day", "time", "hour", "slot", "period", "meal_time"],
    "Queue_Type": ["queue_type", "counter_type", "queue", "category", "lane_type", "type"],
    "Waiting_Time": ["waiting_time", "wait_time", "actual_wait", "wait_minutes", "target", "waiting_minutes"],
}


def auto_detect_mapping(columns: List[str]) -> Dict[str, str]:
    """Auto-map CSV columns to canonical SmartQ feature names using exact or alias matching."""
    lower_map = {c.strip().lower(): c for c in columns}
    mapping: Dict[str, str] = {}
    for canonical in ALL_REQUIRED_FIELDS:
        if canonical in columns:
            mapping[canonical] = canonical
            continue
        if canonical.lower() in lower_map:
            mapping[canonical] = lower_map[canonical.lower()]
            continue
        for alias in FIELD_ALIASES.get(canonical, []):
            if alias in lower_map:
                mapping[canonical] = lower_map[alias]
                break
    return mapping


def _safe_value(val: Any) -> Any:
    if val is None:
        return None
    if isinstance(val, (float, np.floating)):
        if math.isnan(val) or math.isinf(val):
            return None
        return round(float(val), 3)
    if isinstance(val, (int, np.integer)):
        return int(val)
    return str(val)


def inspect_dataframe(df: pd.DataFrame, filename: str, mapping: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
    """Compute validation details, missing values, duplicates, and 10-row preview."""
    columns = [str(c) for c in df.columns]
    detected = auto_detect_mapping(columns)
    active_mapping = mapping if mapping else detected

    missing_by_col = {str(col): int(df[col].isna().sum()) for col in df.columns}
    total_missing = int(df.isna().sum().sum())
    duplicate_rows = int(df.duplicated().sum())

    preview_records = [
        {str(k): _safe_value(v) for k, v in row.items()}
        for row in df.head(10).to_dict(orient="records")
    ]

    missing_required = [
        field for field in ALL_REQUIRED_FIELDS
        if field not in active_mapping or active_mapping[field] not in columns
    ]

    # Collect unique values for categorical suggestions when mapped
    category_values: Dict[str, List[str]] = {}
    for cat_field in CATEGORICAL_FEATURES:
        src_col = active_mapping.get(cat_field)
        if src_col and src_col in columns:
            vals = sorted({str(v).strip() for v in df[src_col].dropna().unique() if str(v).strip()})
            category_values[cat_field] = vals[:25]

    return {
        "filename": filename,
        "uploaded_at": datetime.now(timezone.utc).isoformat(),
        "num_records": int(len(df)),
        "num_columns": int(len(columns)),
        "columns": columns,
        "mapping": active_mapping,
        "missing_required_fields": missing_required,
        "is_ready_for_training": len(missing_required) == 0 and len(df) >= 10,
        "total_missing_values": total_missing,
        "missing_values_by_column": missing_by_col,
        "duplicate_records": duplicate_rows,
        "preview": preview_records,
        "category_values": category_values,
    }


def save_uploaded_dataset(file_bytes: bytes, filename: str) -> Dict[str, Any]:
    """Validate and persist an uploaded CSV file."""
    if not filename.lower().endswith(".csv"):
        raise ValueError("Invalid file type. Please upload a .csv file.")
    if not file_bytes or len(file_bytes) == 0:
        raise ValueError("The uploaded CSV file is empty.")

    try:
        from io import BytesIO
        df = pd.read_csv(BytesIO(file_bytes))
    except Exception as exc:
        raise ValueError(f"Could not parse CSV file: {exc}") from exc

    if df.empty or len(df.columns) < 2:
        raise ValueError("CSV must contain at least 2 columns and 1 data row.")

    # Trim whitespace from column names
    df.columns = [str(c).strip() for c in df.columns]
    df.to_csv(DATASET_PATH, index=False)

    meta = inspect_dataframe(df, filename=filename)
    DATASET_META_PATH.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    return meta


def load_dataset_meta() -> Optional[Dict[str, Any]]:
    if not DATASET_PATH.exists():
        return None
    if DATASET_META_PATH.exists():
        try:
            return json.loads(DATASET_META_PATH.read_text(encoding="utf-8"))
        except Exception:
            pass
    df = pd.read_csv(DATASET_PATH)
    meta = inspect_dataframe(df, filename=DATASET_PATH.name)
    DATASET_META_PATH.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    return meta


def update_dataset_mapping(mapping: Dict[str, str]) -> Dict[str, Any]:
    if not DATASET_PATH.exists():
        raise ValueError("No dataset uploaded yet. Upload a CSV file first.")
    df = pd.read_csv(DATASET_PATH)
    df.columns = [str(c).strip() for c in df.columns]

    existing_meta = load_dataset_meta() or {}
    filename = existing_meta.get("filename", DATASET_PATH.name)

    meta = inspect_dataframe(df, filename=filename, mapping=mapping)
    DATASET_META_PATH.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    return meta


def _prepare_dataframe(df: pd.DataFrame, mapping: Dict[str, str]) -> Tuple[pd.DataFrame, pd.Series]:
    missing_fields = [f for f in ALL_REQUIRED_FIELDS if f not in mapping or mapping[f] not in df.columns]
    if missing_fields:
        raise ValueError(f"Missing mapped columns: {', '.join(missing_fields)}. Configure column mapping first.")

    rename_map = {mapping[field]: field for field in ALL_REQUIRED_FIELDS}
    work = df[[mapping[f] for f in ALL_REQUIRED_FIELDS]].rename(columns=rename_map).copy()

    # Coerce numeric columns & target
    for col in NUMERIC_FEATURES + [TARGET_COLUMN]:
        work[col] = pd.to_numeric(work[col], errors="coerce")

    # Convert categorical columns cleanly while keeping NaN for SimpleImputer
    for col in CATEGORICAL_FEATURES:
        work[col] = work[col].apply(
            lambda v: np.nan if pd.isna(v) or str(v).strip() == "" else str(v).strip()
        )

    # Drop duplicate rows and rows where the target Waiting_Time is missing
    work = work.drop_duplicates()
    work = work.dropna(subset=[TARGET_COLUMN])

    if len(work) < 10:
        raise ValueError(
            f"Only {len(work)} valid training rows remain after removing missing targets and duplicates. "
            "Upload a dataset with at least 10 valid rows."
        )

    X = work[EXPECTED_FEATURES]
    y = work[TARGET_COLUMN].astype(float)
    return X, y


def _compute_dataset_analytics(
    df: pd.DataFrame,
    mapping: Dict[str, str],
    actual_vs_pred: List[Dict[str, Any]],
) -> Dict[str, Any]:
    rename_map = {mapping[f]: f for f in ALL_REQUIRED_FIELDS if f in mapping and mapping[f] in df.columns}
    work = df.rename(columns=rename_map).copy()

    for col in NUMERIC_FEATURES + [TARGET_COLUMN]:
        if col in work.columns:
            work[col] = pd.to_numeric(work[col], errors="coerce")

    # Queue length trend (binned by Number_of_People)
    queue_trend: List[Dict[str, Any]] = []
    if "Number_of_People" in work.columns and TARGET_COLUMN in work.columns:
        valid_q = work.dropna(subset=["Number_of_People", TARGET_COLUMN]).copy()
        if not valid_q.empty:
            valid_q["bucket"] = (valid_q["Number_of_People"] // 5) * 5
            grouped = (
                valid_q.groupby("bucket")[TARGET_COLUMN]
                .agg(["mean", "count"])
                .reset_index()
                .sort_values("bucket")
            )
            for _, row in grouped.iterrows():
                b = int(row["bucket"])
                queue_trend.append({
                    "range": f"{b}-{b + 4}",
                    "avg_wait": round(float(row["mean"]), 2),
                    "samples": int(row["count"]),
                })

    # Peak-hour analysis (grouped by Time_of_Day)
    peak_hours: List[Dict[str, Any]] = []
    if "Time_of_Day" in work.columns and TARGET_COLUMN in work.columns:
        valid_t = work.dropna(subset=["Time_of_Day", TARGET_COLUMN]).copy()
        if not valid_t.empty:
            agg_dict: Dict[str, Any] = {TARGET_COLUMN: "mean"}
            if "Number_of_People" in valid_t.columns:
                agg_dict["Number_of_People"] = "mean"
            grouped = valid_t.groupby("Time_of_Day").agg(agg_dict).reset_index()
            for _, row in grouped.iterrows():
                peak_hours.append({
                    "time_of_day": str(row["Time_of_Day"]),
                    "avg_wait": round(float(row[TARGET_COLUMN]), 2),
                    "avg_people": round(float(row.get("Number_of_People", 0) or 0), 1),
                })
            peak_hours.sort(key=lambda r: r["avg_wait"], reverse=True)

    return {
        "queue_length_trends": queue_trend,
        "peak_hour_analysis": peak_hours,
        "actual_vs_predicted": actual_vs_pred,
    }


def train_model() -> Dict[str, Any]:
    """Train RandomForestRegressor on uploaded dataset with full preprocessing pipeline."""
    meta = load_dataset_meta()
    if not meta or not DATASET_PATH.exists():
        raise ValueError("No dataset found. Please upload a CSV dataset first.")

    df = pd.read_csv(DATASET_PATH)
    df.columns = [str(c).strip() for c in df.columns]
    mapping = meta.get("mapping") or auto_detect_mapping(list(df.columns))

    X, y = _prepare_dataframe(df, mapping)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    numeric_transformer = Pipeline(
        steps=[("imputer", SimpleImputer(strategy="median"))]
    )
    categorical_transformer = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ]
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, NUMERIC_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES),
        ]
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            (
                "regressor",
                RandomForestRegressor(
                    n_estimators=200,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )

    pipeline.fit(X_train, y_train)
    preds = pipeline.predict(X_test)

    mae = float(mean_absolute_error(y_test, preds))
    rmse = float(np.sqrt(mean_squared_error(y_test, preds)))
    r2 = float(r2_score(y_test, preds)) if len(y_test) >= 2 else 0.0

    # Extract feature importances
    rf = pipeline.named_steps["regressor"]
    pre = pipeline.named_steps["preprocessor"]
    cat_encoder: OneHotEncoder = pre.named_transformers_["cat"].named_steps["onehot"]
    feature_names = NUMERIC_FEATURES + list(cat_encoder.get_feature_names_out(CATEGORICAL_FEATURES))
    importances = [
        {"feature": name.replace("Time_of_Day_", "Time: ").replace("Queue_Type_", "Queue: "), "importance": round(float(imp) * 100, 2)}
        for name, imp in zip(feature_names, rf.feature_importances_)
    ]
    importances.sort(key=lambda item: item["importance"], reverse=True)

    # Actual vs predicted comparison samples (up to 25 test points)
    actual_vs_pred = [
        {
            "index": i + 1,
            "actual": round(float(act), 2),
            "predicted": round(float(prd), 2),
            "error": round(abs(float(act) - float(prd)), 2),
        }
        for i, (act, prd) in enumerate(zip(y_test.tolist()[:25], preds.tolist()[:25]))
    ]

    # Collect known categorical values from training data
    category_values = {
        col: sorted({str(v) for v in X[col].dropna().unique()})
        for col in CATEGORICAL_FEATURES
    }

    analytics = _compute_dataset_analytics(df, mapping, actual_vs_pred)

    # Persist model pipeline
    joblib.dump(pipeline, MODEL_PATH)

    model_meta = {
        "trained": True,
        "algorithm": "RandomForestRegressor",
        "n_estimators": 200,
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "dataset_filename": meta.get("filename", DATASET_PATH.name),
        "dataset_size": int(len(df)),
        "clean_records": int(len(X)),
        "train_records": int(len(X_train)),
        "test_records": int(len(X_test)),
        "mapping": mapping,
        "category_values": category_values,
        "metrics": {
            "mae": round(mae, 3),
            "rmse": round(rmse, 3),
            "r2": round(r2, 4),
        },
        "feature_importances": importances[:10],
        "analytics": analytics,
    }
    MODEL_META_PATH.write_text(json.dumps(model_meta, indent=2), encoding="utf-8")
    return model_meta


def load_model_meta() -> Dict[str, Any]:
    if not MODEL_PATH.exists() or not MODEL_META_PATH.exists():
        return {
            "trained": False,
            "algorithm": "RandomForestRegressor",
            "message": "Model has not been trained yet. Ask the admin to upload a CSV dataset and train the model.",
        }
    try:
        meta = json.loads(MODEL_META_PATH.read_text(encoding="utf-8"))
        meta["trained"] = True
        return meta
    except Exception:
        return {
            "trained": False,
            "algorithm": "RandomForestRegressor",
            "message": "Model metadata could not be read. Please retrain the model.",
        }


def _classify_wait(minutes: float) -> str:
    if minutes <= 7:
        return "Low"
    if minutes <= 15:
        return "Moderate"
    return "High"


def _log_prediction(entry: Dict[str, Any]) -> None:
    logs: List[Dict[str, Any]] = []
    if PREDICTIONS_LOG_PATH.exists():
        try:
            logs = json.loads(PREDICTIONS_LOG_PATH.read_text(encoding="utf-8"))
        except Exception:
            logs = []
    logs.append(entry)
    logs = logs[-200:]  # keep latest 200 predictions
    PREDICTIONS_LOG_PATH.write_text(json.dumps(logs, indent=2), encoding="utf-8")


def get_prediction_stats() -> Dict[str, Any]:
    if not PREDICTIONS_LOG_PATH.exists():
        return {"count": 0, "avg_predicted_wait": None, "recent": []}
    try:
        logs = json.loads(PREDICTIONS_LOG_PATH.read_text(encoding="utf-8"))
    except Exception:
        return {"count": 0, "avg_predicted_wait": None, "recent": []}
    if not logs:
        return {"count": 0, "avg_predicted_wait": None, "recent": []}
    avg = sum(float(l.get("estimated_wait_minutes", 0)) for l in logs) / len(logs)
    return {
        "count": len(logs),
        "avg_predicted_wait": round(avg, 2),
        "recent": logs[-10:][::-1],
    }


def predict_wait_time(
    number_of_people: float,
    counters_open: float,
    avg_service_time: float,
    time_of_day: str,
    queue_type: str,
) -> Dict[str, Any]:
    if not MODEL_PATH.exists():
        raise RuntimeError(
            "Model is not trained yet. Please ask the admin to upload a CSV dataset and click 'Train Model'."
        )

    pipeline = joblib.load(MODEL_PATH)
    model_meta = load_model_meta()

    sample = pd.DataFrame(
        [
            {
                "Number_of_People": float(number_of_people),
                "Counters_Open": float(counters_open),
                "Avg_Service_Time": float(avg_service_time),
                "Time_of_Day": str(time_of_day).strip(),
                "Queue_Type": str(queue_type).strip(),
            }
        ]
    )

    raw_pred = float(pipeline.predict(sample)[0])
    estimated = max(0.0, round(raw_pred, 1))
    status = _classify_wait(estimated)

    result = {
        "model_trained": True,
        "algorithm": model_meta.get("algorithm", "RandomForestRegressor"),
        "trained_at": model_meta.get("trained_at"),
        "estimated_wait_minutes": estimated,
        "status": status,
        "inputs": {
            "Number_of_People": float(number_of_people),
            "Counters_Open": float(counters_open),
            "Avg_Service_Time": float(avg_service_time),
            "Time_of_Day": str(time_of_day).strip(),
            "Queue_Type": str(queue_type).strip(),
        },
        "predicted_at": datetime.now(timezone.utc).isoformat(),
    }
    _log_prediction(result)
    return result
