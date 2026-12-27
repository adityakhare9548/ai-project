export const REQUIRED_ML_FIELDS = [
  'Number_of_People',
  'Counters_Open',
  'Avg_Service_Time',
  'Time_of_Day',
  'Queue_Type',
  'Waiting_Time',
] as const;

export type MlFieldName = (typeof REQUIRED_ML_FIELDS)[number];

export interface DatasetMeta {
  filename: string;
  uploaded_at: string;
  num_records: number;
  num_columns: number;
  columns: string[];
  mapping: Record<string, string>;
  missing_required_fields: string[];
  is_ready_for_training: boolean;
  total_missing_values: number;
  missing_values_by_column: Record<string, number>;
  duplicate_records: number;
  preview: Record<string, string | number | null>[];
  category_values?: Record<string, string[]>;
}

export interface ModelMetrics {
  mae: number;
  rmse: number;
  r2: number;
}

export interface ModelAnalyticsCharts {
  queue_length_trends?: { range: string; avg_wait: number; samples: number }[];
  peak_hour_analysis?: { time_of_day: string; avg_wait: number; avg_people: number }[];
  actual_vs_predicted?: { index: number; actual: number; predicted: number; error: number }[];
}

export interface ModelStatus {
  trained: boolean;
  algorithm: string;
  message?: string;
  n_estimators?: number;
  trained_at?: string;
  dataset_filename?: string;
  dataset_size?: number;
  clean_records?: number;
  train_records?: number;
  test_records?: number;
  mapping?: Record<string, string>;
  category_values?: Record<string, string[]>;
  metrics?: ModelMetrics;
  feature_importances?: { feature: string; importance: number }[];
  analytics?: ModelAnalyticsCharts;
}

export interface PredictionResult {
  model_trained: boolean;
  algorithm: string;
  trained_at?: string;
  estimated_wait_minutes: number;
  status: 'Low' | 'Moderate' | 'High';
  inputs: {
    Number_of_People: number;
    Counters_Open: number;
    Avg_Service_Time: number;
    Time_of_Day: string;
    Queue_Type: string;
  };
  predicted_at: string;
}

export interface MlAnalyticsResponse {
  dataset_size: number;
  dataset_filename: string | null;
  model_trained: boolean;
  train_records: number;
  test_records: number;
  metrics: ModelMetrics | null;
  trained_at: string | null;
  feature_importances: { feature: string; importance: number }[];
  charts: ModelAnalyticsCharts;
  predictions: {
    count: number;
    avg_predicted_wait: number | null;
    recent: PredictionResult[];
  };
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.detail === 'string') return data.detail;
    if (Array.isArray(data?.detail)) return data.detail.map((d: { msg?: string }) => d.msg).join(', ');
    return data?.message || `Request failed (${res.status})`;
  } catch {
    return `Backend error (${res.status}). Make sure the Python ML server is running on port 8000.`;
  }
}

export async function fetchMlHealth(): Promise<{ status: string; model_trained: boolean; dataset_uploaded: boolean }> {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function fetchDataset(role: string): Promise<{ uploaded: boolean; dataset: DatasetMeta | null }> {
  const res = await fetch(`${API_BASE}/api/dataset`, {
    headers: { 'X-User-Role': role },
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function uploadDatasetCsv(
  file: File,
  role: string
): Promise<{ ok: boolean; dataset: DatasetMeta }> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${API_BASE}/api/dataset/upload`, {
    method: 'POST',
    headers: { 'X-User-Role': role },
    body: form,
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function saveColumnMapping(
  mapping: Record<string, string>,
  role: string
): Promise<{ ok: boolean; dataset: DatasetMeta }> {
  const res = await fetch(`${API_BASE}/api/dataset/mapping`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Role': role,
    },
    body: JSON.stringify({ mapping }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function trainMlModel(role: string): Promise<{ ok: boolean; model: ModelStatus }> {
  const res = await fetch(`${API_BASE}/api/model/train`, {
    method: 'POST',
    headers: { 'X-User-Role': role },
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function fetchModelStatus(): Promise<ModelStatus> {
  const res = await fetch(`${API_BASE}/api/model/status`);
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function fetchMlAnalytics(): Promise<MlAnalyticsResponse> {
  const res = await fetch(`${API_BASE}/api/analytics`);
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function predictQueueWait(input: {
  Number_of_People: number;
  Counters_Open: number;
  Avg_Service_Time: number;
  Time_of_Day: string;
  Queue_Type: string;
}): Promise<PredictionResult> {
  const res = await fetch(`${API_BASE}/api/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}
