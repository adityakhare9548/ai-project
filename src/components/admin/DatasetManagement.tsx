import React, { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BrainCircuit,
  CheckCircle2,
  Database,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  DatasetMeta,
  MlAnalyticsResponse,
  ModelStatus,
  REQUIRED_ML_FIELDS,
  fetchDataset,
  fetchMlAnalytics,
  fetchModelStatus,
  saveColumnMapping,
  trainMlModel,
  uploadDatasetCsv,
} from '../../services/mlApi';
import { useStore } from '../../context/StoreContext';
import { GlassCard } from '../ui/GlassCard';
import { MagneticButton } from '../ui/MagneticButton';

export const DatasetManagement: React.FC = () => {
  const { user, showToast } = useStore();
  const isAdmin = user?.role === 'admin';

  const [dataset, setDataset] = useState<DatasetMeta | null>(null);
  const [model, setModel] = useState<ModelStatus | null>(null);
  const [analytics, setAnalytics] = useState<MlAnalyticsResponse | null>(null);
  const [mappingDraft, setMappingDraft] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingMap, setSavingMap] = useState(false);
  const [training, setTraining] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setBackendError(null);
    try {
      const [modelRes, analyticsRes] = await Promise.all([
        fetchModelStatus(),
        fetchMlAnalytics(),
      ]);
      setModel(modelRes);
      setAnalytics(analyticsRes);

      if (isAdmin) {
        const dsRes = await fetchDataset('admin');
        setDataset(dsRes.dataset);
        setMappingDraft(dsRes.dataset?.mapping || {});
      }
    } catch (err) {
      setBackendError(
        err instanceof Error
          ? err.message
          : 'Could not reach the Python ML backend at http://127.0.0.1:8000.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setValidationError('Invalid file format. Please select a .csv file.');
      return;
    }

    setUploading(true);
    setValidationError(null);
    try {
      const res = await uploadDatasetCsv(file, 'admin');
      setDataset(res.dataset);
      setMappingDraft(res.dataset.mapping || {});
      showToast(
        `Uploaded ${res.dataset.filename} (${res.dataset.num_records} rows, ${res.dataset.num_columns} cols).`,
        'success'
      );
      const a = await fetchMlAnalytics();
      setAnalytics(a);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to upload dataset.';
      setValidationError(msg);
      showToast(msg, 'warning');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMapping = async () => {
    setSavingMap(true);
    setValidationError(null);
    try {
      const res = await saveColumnMapping(mappingDraft, 'admin');
      setDataset(res.dataset);
      showToast('Column mapping saved!', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save mapping.';
      setValidationError(msg);
      showToast(msg, 'warning');
    } finally {
      setSavingMap(false);
    }
  };

  const handleTrain = async () => {
    setTraining(true);
    setValidationError(null);
    try {
      const res = await trainMlModel('admin');
      setModel(res.model);
      const a = await fetchMlAnalytics();
      setAnalytics(a);
      showToast(
        `Random Forest trained! MAE: ${res.model.metrics?.mae ?? '—'} min`,
        'success'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Model training failed.';
      setValidationError(msg);
      showToast(msg, 'warning');
    } finally {
      setTraining(false);
    }
  };

  if (!isAdmin) {
    return (
      <GlassCard className="p-8 text-center border border-amber-500/30">
        <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto mb-3" />
        <h2 className="font-display font-bold text-xl text-white">Admin Access Required</h2>
        <p className="text-sm text-slate-400 mt-1.5 max-w-md mx-auto">
          Dataset uploading and Machine Learning model training are restricted to administrators.
          Sign in with an <strong className="text-white">Admin</strong> account from the Sign In
          page to manage the dataset and retrain the model.
        </p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      {/* Backend Connection Notice */}
      {backendError && (
        <GlassCard className="p-5 border border-rose-500/40 bg-rose-500/5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-display font-semibold text-white text-sm">
                  Python ML Backend Offline
                </div>
                <p className="text-xs text-slate-300 mt-0.5">{backendError}</p>
                <p className="text-[11px] text-slate-400 mt-1 font-mono">
                  Start with: backend\.venv\Scripts\uvicorn backend.app:app --reload --port 8000
                </p>
              </div>
            </div>
            <MagneticButton variant="outline" size="sm" onClick={loadAll}>
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </MagneticButton>
          </div>
        </GlassCard>
      )}

      {/* Validation Error */}
      {validationError && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs sm:text-sm text-rose-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* ML KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard neon className="p-5">
          <div className="text-xs text-slate-400 mb-1">Dataset Size</div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-white">
            {dataset?.num_records ?? analytics?.dataset_size ?? 0}
          </div>
          <div className="text-[11px] text-slate-500 truncate mt-0.5">
            {dataset?.filename || analytics?.dataset_filename || 'No CSV uploaded'}
          </div>
        </GlassCard>
        <GlassCard neon className="p-5">
          <div className="text-xs text-slate-400 mb-1">Training Records</div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-[#35D8FF]">
            {model?.train_records ?? 0}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Test split: {model?.test_records ?? 0} rows
          </div>
        </GlassCard>
        <GlassCard neon className="p-5">
          <div className="text-xs text-slate-400 mb-1">Model Status</div>
          <div
            className={`font-display font-bold text-xl sm:text-2xl mt-1 ${
              model?.trained ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {model?.trained ? 'Trained' : 'Not Trained'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 truncate">
            {model?.trained_at
              ? new Date(model.trained_at).toLocaleString()
              : 'Upload CSV & train'}
          </div>
        </GlassCard>
        <GlassCard neon className="p-5">
          <div className="text-xs text-slate-400 mb-1">Avg Predicted Wait</div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-[#FF7138]">
            {analytics?.predictions?.avg_predicted_wait != null
              ? `${analytics.predictions.avg_predicted_wait}m`
              : '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {analytics?.predictions?.count ?? 0} live prediction(s)
          </div>
        </GlassCard>
      </div>

      {/* Upload & Train Panel */}
      <GlassCard neon className="p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-[#FF7138]" />
              Dataset Management & Random Forest Training
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Upload a CSV dataset with queue metrics, verify or map columns, and train a real
              Scikit-learn <strong className="text-slate-200">RandomForestRegressor</strong>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-[12px] bg-white/[0.05] border border-[#35D8FF]/45 hover:border-[#35D8FF] text-xs font-accent font-semibold text-white transition-colors">
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#35D8FF]" />
              ) : (
                <Upload className="w-4 h-4 text-[#35D8FF]" />
              )}
              {dataset ? 'Replace CSV Dataset' : 'Upload CSV Dataset'}
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>

            <MagneticButton
              onClick={handleTrain}
              disabled={!dataset || !dataset.is_ready_for_training || training}
            >
              {training ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Training Model...
                </>
              ) : (
                <>
                  <BrainCircuit className="w-4 h-4" />
                  Train AI Model
                </>
              )}
            </MagneticButton>
          </div>
        </div>

        {/* Training progress banner */}
        {training && (
          <div className="p-4 rounded-xl bg-[#9166FF]/10 border border-[#9166FF]/40 flex items-center gap-3 text-xs sm:text-sm text-slate-200">
            <Loader2 className="w-4 h-4 animate-spin text-[#9166FF] shrink-0" />
            <span>
              Preprocessing dataset (SimpleImputer + OneHotEncoder), splitting train/test (80/20),
              and fitting RandomForestRegressor (200 trees)...
            </span>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading dataset and model status...
          </div>
        )}

        {/* Uploaded dataset summary */}
        {!loading && dataset && (
          <div className="space-y-5 pt-2 border-t border-white/10">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Filename</div>
                <div className="text-xs font-semibold text-white truncate mt-1 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#35D8FF] shrink-0" />
                  {dataset.filename}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Records</div>
                <div className="text-sm font-bold text-white mt-1">{dataset.num_records}</div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Columns</div>
                <div className="text-sm font-bold text-white mt-1">{dataset.num_columns}</div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Missing Values</div>
                <div
                  className={`text-sm font-bold mt-1 ${
                    dataset.total_missing_values > 0 ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {dataset.total_missing_values}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Duplicates</div>
                <div
                  className={`text-sm font-bold mt-1 ${
                    dataset.duplicate_records > 0 ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {dataset.duplicate_records}
                </div>
              </div>
            </div>

            {/* Column Mapping Configuration */}
            <div className="p-4 rounded-xl bg-[#0B0D16] border border-white/10 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-semibold text-sm text-white">
                    Feature & Target Column Mapping
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    If your CSV uses different header names, map them below before training.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveMapping}
                  disabled={savingMap}
                  className="px-3.5 py-1.5 rounded-lg bg-[#9166FF]/20 border border-[#9166FF]/45 text-xs font-accent font-semibold text-[#d3c2ff] hover:bg-[#9166FF] hover:text-white transition-colors self-start"
                >
                  {savingMap ? 'Saving...' : 'Save Mapping'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {REQUIRED_ML_FIELDS.map((field) => (
                  <div key={field} className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-300 flex items-center justify-between">
                      <span>{field}</span>
                      {field === 'Waiting_Time' && (
                        <span className="text-[10px] text-[#FF7138] font-semibold">Target</span>
                      )}
                    </label>
                    <select
                      value={mappingDraft[field] || ''}
                      onChange={(e) =>
                        setMappingDraft((prev) => ({ ...prev, [field]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#10121B] border border-white/15 text-xs text-white focus:outline-none focus:border-[#FF7138]"
                    >
                      <option value="">-- Select column --</option>
                      {dataset.columns.map((col) => (
                        <option key={col} value={col}>
                          {col}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
              {dataset.missing_required_fields.length > 0 && (
                <div className="text-xs text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Missing mapping for: {dataset.missing_required_fields.join(', ')}
                </div>
              )}
              {dataset.is_ready_for_training && (
                <div className="text-xs text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  Dataset validated and ready to train Random Forest Regressor.
                </div>
              )}
            </div>

            {/* First 10 Rows Preview */}
            <div>
              <h3 className="font-display font-semibold text-sm text-white mb-2.5">
                Dataset Preview (First 10 Rows)
              </h3>
              <div className="overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.04] text-slate-300">
                    <tr>
                      {dataset.columns.map((col) => (
                        <th key={col} className="px-3 py-2.5 font-semibold whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-slate-300">
                    {dataset.preview.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.02]">
                        {dataset.columns.map((col) => (
                          <td key={col} className="px-3 py-2 whitespace-nowrap">
                            {row[col] === null || row[col] === undefined ? (
                              <span className="text-amber-400/80 italic">null</span>
                            ) : (
                              String(row[col])
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </GlassCard>

      {/* Evaluation Metrics & Analytics Charts */}
      {model?.trained && model.metrics && (
        <div className="space-y-6">
          <GlassCard neon className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#35D8FF]" />
                  Model Evaluation Metrics ({model.algorithm})
                </h2>
                <p className="text-xs text-slate-400">
                  Evaluated on held-out test set ({model.test_records} rows) • Trained on{' '}
                  {model.train_records} rows
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-xs font-accent font-semibold text-emerald-300">
                Active Saved Model
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-xs text-slate-400">Mean Absolute Error (MAE)</div>
                <div className="font-display font-bold text-3xl text-[#FF7138] mt-1">
                  {model.metrics.mae} min
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Lower is more accurate</div>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-xs text-slate-400">Root Mean Squared Error (RMSE)</div>
                <div className="font-display font-bold text-3xl text-[#9166FF] mt-1">
                  {model.metrics.rmse} min
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Penalizes larger wait errors</div>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-xs text-slate-400">R² Score</div>
                <div className="font-display font-bold text-3xl text-[#35D8FF] mt-1">
                  {model.metrics.r2}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">Closer to 1.0 = stronger fit</div>
              </div>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Actual vs Predicted */}
            <GlassCard neon className="p-6">
              <h3 className="font-display font-bold text-base text-white mb-1">
                Actual vs Predicted Waiting Time
              </h3>
              <p className="text-xs text-slate-400 mb-4">Held-out test samples (minutes)</p>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={model.analytics?.actual_vs_predicted || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="index" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: '#10121B',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="actual"
                      name="Actual (min)"
                      stroke="#35D8FF"
                      strokeWidth={2}
                      dot={{ r: 2.5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      name="Predicted (min)"
                      stroke="#FF7138"
                      strokeWidth={2}
                      dot={{ r: 2.5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* Peak Hour Analysis */}
            <GlassCard neon className="p-6">
              <h3 className="font-display font-bold text-base text-white mb-1">
                Peak-Hour Analysis (From Dataset)
              </h3>
              <p className="text-xs text-slate-400 mb-4">Average wait time by time of day</p>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={model.analytics?.peak_hour_analysis || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="time_of_day" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: '#10121B',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="avg_wait" name="Avg Wait (min)" fill="#9166FF" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* Queue Length Trend */}
            <GlassCard neon className="p-6">
              <h3 className="font-display font-bold text-base text-white mb-1">
                Queue Length vs Waiting Time Trend
              </h3>
              <p className="text-xs text-slate-400 mb-4">Grouped by number of people waiting</p>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={model.analytics?.queue_length_trends || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="range" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        background: '#10121B',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="avg_wait" name="Avg Wait (min)" fill="#FF7138" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* Feature Importances */}
            <GlassCard neon className="p-6">
              <h3 className="font-display font-bold text-base text-white mb-1">
                Feature Importance (%)
              </h3>
              <p className="text-xs text-slate-400 mb-4">What drives predicted waiting time most</p>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={model.feature_importances || []}
                    layout="vertical"
                    margin={{ left: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                    <YAxis type="category" dataKey="feature" stroke="#94a3b8" fontSize={11} width={115} />
                    <Tooltip
                      contentStyle={{
                        background: '#10121B',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '12px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="importance" name="Importance (%)" fill="#35D8FF" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
};
