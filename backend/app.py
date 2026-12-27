"""FastAPI backend for SmartQ / Canteen Queue ML Pipeline."""

from __future__ import annotations

import os
from typing import Dict

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

try:
    from backend.ml_pipeline import (
        get_prediction_stats,
        load_dataset_meta,
        load_model_meta,
        predict_wait_time,
        save_uploaded_dataset,
        train_model,
        update_dataset_mapping,
    )
except ImportError:
    from ml_pipeline import (
        get_prediction_stats,
        load_dataset_meta,
        load_model_meta,
        predict_wait_time,
        save_uploaded_dataset,
        train_model,
        update_dataset_mapping,
    )

app = FastAPI(title="SmartQ ML Queue Prediction API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:4173",
        "http://localhost:4173",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB limit
OPTIONAL_ADMIN_KEY = os.getenv("SMARTQ_ADMIN_KEY", "")


def require_admin(
    x_user_role: str = Header(default=""),
    x_admin_key: str = Header(default=""),
) -> None:
    """Enforce admin-only access on dataset upload, mapping, and model training routes."""
    if x_user_role.strip().lower() != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required. Only administrators can manage datasets or train the ML model.",
        )
    if OPTIONAL_ADMIN_KEY and x_admin_key != OPTIONAL_ADMIN_KEY:
        raise HTTPException(status_code=403, detail="Invalid admin API key.")


class MappingUpdateRequest(BaseModel):
    mapping: Dict[str, str]


class PredictionRequest(BaseModel):
    Number_of_People: float = Field(..., ge=0, le=500)
    Counters_Open: float = Field(..., ge=1, le=50)
    Avg_Service_Time: float = Field(..., gt=0, le=120)
    Time_of_Day: str = Field(..., min_length=1, max_length=60)
    Queue_Type: str = Field(..., min_length=1, max_length=60)


@app.get("/api/health")
def health_check():
    model = load_model_meta()
    return {
        "status": "ok",
        "model_trained": bool(model.get("trained")),
        "dataset_uploaded": load_dataset_meta() is not None,
    }


@app.get("/api/dataset")
def get_dataset(_: None = Depends(require_admin)):
    meta = load_dataset_meta()
    if not meta:
        return {"uploaded": False, "dataset": None}
    return {"uploaded": True, "dataset": meta}


@app.post("/api/dataset/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    _: None = Depends(require_admin),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename.")
    content = await file.read()
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="CSV file exceeds the 10 MB limit.")
    try:
        meta = save_uploaded_dataset(content, filename=file.filename)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"ok": True, "dataset": meta}


@app.post("/api/dataset/mapping")
def set_mapping(
    payload: MappingUpdateRequest,
    _: None = Depends(require_admin),
):
    try:
        meta = update_dataset_mapping(payload.mapping)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"ok": True, "dataset": meta}


@app.post("/api/model/train")
def run_training(_: None = Depends(require_admin)):
    try:
        result = train_model()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Model training failed: {exc}") from exc
    return {"ok": True, "model": result}


@app.get("/api/model/status")
def model_status():
    return load_model_meta()


@app.post("/api/predict")
def predict(payload: PredictionRequest):
    try:
        return predict_wait_time(
            number_of_people=payload.Number_of_People,
            counters_open=payload.Counters_Open,
            avg_service_time=payload.Avg_Service_Time,
            time_of_day=payload.Time_of_Day,
            queue_type=payload.Queue_Type,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction error: {exc}") from exc


@app.get("/api/analytics")
def analytics():
    model = load_model_meta()
    dataset = load_dataset_meta()
    pred_stats = get_prediction_stats()
    return {
        "dataset_size": dataset.get("num_records", 0) if dataset else 0,
        "dataset_filename": dataset.get("filename") if dataset else None,
        "model_trained": bool(model.get("trained")),
        "train_records": model.get("train_records", 0) if model.get("trained") else 0,
        "test_records": model.get("test_records", 0) if model.get("trained") else 0,
        "metrics": model.get("metrics") if model.get("trained") else None,
        "trained_at": model.get("trained_at") if model.get("trained") else None,
        "feature_importances": model.get("feature_importances", []) if model.get("trained") else [],
        "charts": model.get("analytics", {}) if model.get("trained") else {},
        "predictions": pred_stats,
    }
