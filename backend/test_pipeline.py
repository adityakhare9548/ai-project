"""End-to-end verification script for SmartQ ML pipeline."""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from backend.ml_pipeline import (
    get_prediction_stats,
    load_model_meta,
    predict_wait_time,
    save_uploaded_dataset,
    train_model,
)

def main():
    # 1. Invalid file extension test
    try:
        save_uploaded_dataset(b"a,b\n1,2", "bad.txt")
        raise AssertionError("Expected ValueError for non-CSV extension")
    except ValueError as exc:
        print(f"[PASS] Invalid extension rejected: {exc}")

    # 2. Invalid CSV structure test
    try:
        save_uploaded_dataset(b"onlycol\n1", "bad.csv")
        raise AssertionError("Expected ValueError for <2 columns")
    except ValueError as exc:
        print(f"[PASS] Invalid CSV rejected: {exc}")

    # 3. Valid CSV upload test
    sample_bytes = (ROOT / "backend" / "sample_dataset.csv").read_bytes()
    meta = save_uploaded_dataset(sample_bytes, "sample_dataset.csv")
    print(
        f"[PASS] Upload validated: {meta['filename']} | "
        f"rows={meta['num_records']} cols={meta['num_columns']} "
        f"missing={meta['total_missing_values']} dups={meta['duplicate_records']} "
        f"ready={meta['is_ready_for_training']}"
    )

    # 4. Model training & evaluation test
    model_meta = train_model()
    print(
        f"[PASS] Trained {model_meta['algorithm']} | "
        f"train={model_meta['train_records']} test={model_meta['test_records']} | "
        f"MAE={model_meta['metrics']['mae']} min | "
        f"RMSE={model_meta['metrics']['rmse']} min | "
        f"R2={model_meta['metrics']['r2']}"
    )

    # 5. Persistence check
    loaded = load_model_meta()
    assert loaded.get("trained") is True
    print(f"[PASS] Model persisted & loaded | trained_at={loaded['trained_at']}")

    # 6. Predictions across different queue conditions
    cases = [
        ("Low Crowd Morning Express", 4, 3, 2.0, "Morning", "Express"),
        ("Medium Crowd Evening Fast Food", 14, 3, 2.6, "Evening", "Fast Food"),
        ("High Crowd Afternoon Regular", 28, 2, 3.4, "Afternoon", "Regular"),
    ]
    for label, ppl, ctr, svc, tod, qt in cases:
        res = predict_wait_time(ppl, ctr, svc, tod, qt)
        print(
            f"[PASS] Prediction ({label}): "
            f"{res['estimated_wait_minutes']} min ({res['status']})"
        )

    stats = get_prediction_stats()
    print(f"[PASS] Prediction log stats: count={stats['count']} avg={stats['avg_predicted_wait']} min")

if __name__ == "__main__":
    main()
