# SmartQ / Canteen Queue — Machine Learning Pipeline Guide

This project now includes a real **Python + FastAPI + Scikit-learn** machine learning backend for canteen queue waiting-time prediction.

## 1. Prerequisites
- **Node.js** 18+ (for the React + Vite frontend)
- **Python** 3.10+ (already verified with Python 3.15 in `backend/.venv`)

## 2. Backend Setup (One-Time)
From the project root (`c:\Users\mange\OneDrive\Desktop\ai`):

```powershell
python -m venv backend\.venv
backend\.venv\Scripts\pip install -r backend\requirements.txt
```

## 3. Running Both Servers
Open **two terminals** at the project root:

**Terminal 1 — Python ML Backend (port 8000):**
```powershell
backend\.venv\Scripts\uvicorn backend.app:app --reload --port 8000
```

**Terminal 2 — Frontend (port 5173):**
```powershell
npm run dev
```

Vite automatically proxies `/api/*` requests from `http://127.0.0.1:5173` to `http://127.0.0.1:8000`.

## 4. Uploading a Dataset & Training the Model (Admin Only)
1. Open `http://127.0.0.1:5173/auth` and sign in with an **Admin** account.
2. Go to **Admin** (`/admin`) → **Dataset Management**.
3. Click **Upload CSV Dataset** (you can test with `backend/sample_dataset.csv`).
4. Review the summary (rows, columns, missing values, duplicates) and the **10-row preview**.
5. If your CSV has different column names, map them to:
   - `Number_of_People` (numeric)
   - `Counters_Open` (numeric)
   - `Avg_Service_Time` (numeric)
   - `Time_of_Day` (categorical)
   - `Queue_Type` (categorical)
   - `Waiting_Time` (target numeric variable)
   and click **Save Mapping**.
6. Click **Train AI Model**. The backend will run:
   - `SimpleImputer` (median for numeric, most-frequent for categorical)
   - `OneHotEncoder(handle_unknown='ignore')` for categorical columns
   - 80/20 `train_test_split`
   - `RandomForestRegressor(n_estimators=200, random_state=42)`
   - Evaluation (`MAE`, `RMSE`, `R²`)
7. The trained pipeline is persisted to `backend/artifacts/model.joblib` and stays available after restarting the server.

## 5. Student AI Waiting-Time Predictions
1. Visit **Live Queue** (`/queue`).
2. Scroll to **AI-Based Waiting-Time Predictor**.
3. Keep the live pre-filled queue values or enter custom values (`Number_of_People`, `Counters_Open`, `Avg_Service_Time`, `Time_of_Day`, `Queue_Type`).
4. Click **Predict Waiting Time** to receive a real estimate (`Low`, `Moderate`, or `High`) from the saved Random Forest model.

## 6. Retraining with a New Dataset
- Go back to **Admin** → **Dataset Management**.
- Click **Replace CSV Dataset**, upload the new `.csv`, confirm column mapping, and click **Train AI Model**.
- The old model is immediately replaced and all new predictions use the freshly trained model.
