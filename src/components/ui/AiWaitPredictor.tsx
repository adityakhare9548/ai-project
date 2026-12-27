import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BrainCircuit,
  Clock,
  Loader2,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ModelStatus,
  PredictionResult,
  fetchModelStatus,
  predictQueueWait,
} from '../../services/mlApi';
import { useStore } from '../../context/StoreContext';
import { GlassCard } from './GlassCard';
import { MagneticButton } from './MagneticButton';

const DEFAULT_TIMES = ['Morning', 'Afternoon', 'Evening'];
const DEFAULT_QUEUES = ['Regular', 'Express', 'Fast Food', 'Beverages'];

function inferTimeOfDay(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}

export const AiWaitPredictor: React.FC = () => {
  const { counters, orders, getQueueMetrics, showToast } = useStore();
  const metrics = getQueueMetrics();
  const openCounters = Math.max(1, counters.filter((c) => c.status !== 'Paused').length);

  const [modelStatus, setModelStatus] = useState<ModelStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);

  const [people, setPeople] = useState(Math.max(1, metrics.totalPending));
  const [countersOpen, setCountersOpen] = useState(openCounters);
  const [avgServiceTime, setAvgServiceTime] = useState(2.8);
  const [timeOfDay, setTimeOfDay] = useState(inferTimeOfDay());
  const [queueType, setQueueType] = useState('Regular');

  const [predicting, setPredicting] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [predError, setPredError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setStatusLoading(true);
    fetchModelStatus()
      .then((res) => {
        if (!active) return;
        setModelStatus(res);
        setBackendError(null);
      })
      .catch((err) => {
        if (!active) return;
        setBackendError(
          err instanceof Error ? err.message : 'Python ML backend is not reachable.'
        );
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const timeOptions = modelStatus?.category_values?.Time_of_Day?.length
    ? modelStatus.category_values.Time_of_Day
    : DEFAULT_TIMES;
  const queueOptions = modelStatus?.category_values?.Queue_Type?.length
    ? modelStatus.category_values.Queue_Type
    : DEFAULT_QUEUES;

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setPredicting(true);
    setPredError(null);
    try {
      const res = await predictQueueWait({
        Number_of_People: Number(people),
        Counters_Open: Number(countersOpen),
        Avg_Service_Time: Number(avgServiceTime),
        Time_of_Day: timeOfDay,
        Queue_Type: queueType,
      });
      setPrediction(res);
    } catch (err) {
      setPrediction(null);
      setPredError(err instanceof Error ? err.message : 'Prediction failed.');
    } finally {
      setPredicting(false);
    }
  };

  const statusStyle = {
    Low: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
    Moderate: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
    High: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
  };

  return (
    <GlassCard neon className="p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-accent uppercase tracking-[0.18em] text-[#35D8FF]">
            <BrainCircuit className="w-3.5 h-3.5" />
            Real ML Inference
          </div>
          <h2 className="font-display font-bold text-2xl text-white mt-0.5">
            AI-Based Waiting-Time Predictor
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Predictions come directly from the admin-trained{' '}
            <strong className="text-slate-200">Random Forest Regressor</strong> backend model.
          </p>
        </div>

        {modelStatus?.trained && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-xs font-accent font-semibold text-emerald-300 self-start">
            <Sparkles className="w-3.5 h-3.5" />
            Model Ready (MAE: {modelStatus.metrics?.mae ?? '—'} min)
          </span>
        )}
      </div>

      {/* Loading */}
      {statusLoading && (
        <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          Checking ML model status...
        </div>
      )}

      {/* Backend unreachable or model not trained */}
      {!statusLoading && (backendError || !modelStatus?.trained) && (
        <div className="p-5 rounded-xl bg-amber-500/10 border border-amber-500/35 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-200 space-y-1">
            <div className="font-display font-semibold text-white">
              {backendError
                ? 'ML Prediction Server Unavailable'
                : 'AI Model Not Trained Yet'}
            </div>
            <p className="text-slate-300">
              {backendError
                ? 'Start the Python FastAPI ML server on port 8000 to enable live Random Forest predictions.'
                : 'The admin needs to upload a CSV dataset and click "Train AI Model" in Admin Dashboard → Dataset Management before predictions can be generated.'}
            </p>
          </div>
        </div>
      )}

      {/* Prediction Form (always shown clearly, submit disabled until model trained) */}
      {!statusLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handlePredict} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Number of People in Queue
              </label>
              <input
                type="number"
                min={0}
                max={500}
                value={people}
                onChange={(e) => setPeople(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Active Counters Open
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={countersOpen}
                onChange={(e) => setCountersOpen(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">
                Avg Service Time (min / person)
              </label>
              <input
                type="number"
                min={0.5}
                max={60}
                step={0.1}
                value={avgServiceTime}
                onChange={(e) => setAvgServiceTime(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Time of Day</label>
              <select
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10121B] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]"
              >
                {timeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs text-slate-300 font-medium block mb-1">Queue Type</label>
              <select
                value={queueType}
                onChange={(e) => setQueueType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#10121B] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]"
              >
                {queueOptions.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 flex flex-wrap gap-2.5 pt-1">
              <MagneticButton
                type="submit"
                disabled={!modelStatus?.trained || Boolean(backendError) || predicting}
              >
                {predicting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Predicting...
                  </>
                ) : (
                  <>
                    <BrainCircuit className="w-4 h-4" />
                    Predict Waiting Time
                  </>
                )}
              </MagneticButton>
              <button
                type="button"
                onClick={async () => {
                  const activeOrders = orders.filter(
                    (o) => o.status !== 'Completed' && o.status !== 'Rejected'
                  );
                  const livePeople = Math.max(1, metrics.totalPending);
                  const liveCounters = openCounters;
                  const liveAvgService =
                    activeOrders.length > 0
                      ? Math.max(
                          1,
                          Math.round(
                            (activeOrders.reduce((s, o) => s + (o.estimatedMinutes || 6), 0) /
                              activeOrders.length /
                              Math.max(1, livePeople)) *
                              10
                          ) / 10
                        )
                      : 2.8;
                  const inferredTime = inferTimeOfDay();
                  const liveTime = timeOptions.includes(inferredTime)
                    ? inferredTime
                    : timeOptions[0];
                  const liveQueue = queueOptions.includes(queueType)
                    ? queueType
                    : queueOptions[0];

                  setPeople(livePeople);
                  setCountersOpen(liveCounters);
                  setAvgServiceTime(liveAvgService);
                  setTimeOfDay(liveTime);
                  setQueueType(liveQueue);

                  if (modelStatus?.trained && !backendError) {
                    setPredicting(true);
                    setPredError(null);
                    try {
                      const res = await predictQueueWait({
                        Number_of_People: livePeople,
                        Counters_Open: liveCounters,
                        Avg_Service_Time: liveAvgService,
                        Time_of_Day: liveTime,
                        Queue_Type: liveQueue,
                      });
                      setPrediction(res);
                      showToast(
                        `Live queue loaded (${livePeople} waiting, ${liveCounters} open) — ${res.estimated_wait_minutes} min wait`,
                        'success'
                      );
                    } catch (err) {
                      const msg = err instanceof Error ? err.message : 'Prediction failed.';
                      setPredError(msg);
                      showToast(msg, 'warning');
                    } finally {
                      setPredicting(false);
                    }
                  } else {
                    showToast(
                      `Loaded live queue values (${livePeople} waiting, ${liveCounters} counter(s) open).`,
                      'info'
                    );
                  }
                }}
                disabled={predicting}
                className="px-4 py-2.5 rounded-[12px] bg-white/[0.04] border border-white/15 text-xs font-accent font-semibold text-slate-200 hover:border-[#35D8FF]/60 hover:text-white transition-colors disabled:opacity-50"
              >
                Use Live Queue Values
              </button>
            </div>
          </form>

          {/* Prediction Result Card */}
          <div className="lg:col-span-5">
            <div className="p-6 rounded-2xl bg-[#0B0D16] border border-white/10 space-y-4">
              {predError && (
                <div className="text-xs text-rose-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{predError}</span>
                </div>
              )}

              {prediction ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-slate-400">
                      Estimated Wait Time
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-accent font-semibold border ${
                        statusStyle[prediction.status]
                      }`}
                    >
                      {prediction.status} Wait
                    </span>
                  </div>
                  <div className="font-display font-bold text-5xl text-[#FF7138] flex items-baseline gap-2">
                    {prediction.estimated_wait_minutes}
                    <span className="text-lg font-medium text-slate-300">minutes</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10 text-xs text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#9166FF]" />
                      {prediction.inputs.Number_of_People} in queue
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#35D8FF]" />
                      {prediction.inputs.Counters_Open} counter(s) open
                    </div>
                    <div className="col-span-2 text-[11px] text-slate-400">
                      Model: {prediction.algorithm} • {prediction.inputs.Time_of_Day} •{' '}
                      {prediction.inputs.Queue_Type}
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-6 text-center space-y-2">
                  <Clock className="w-8 h-8 text-slate-600 mx-auto" />
                  <div className="text-sm font-semibold text-slate-200">
                    No prediction yet
                  </div>
                  <p className="text-xs text-slate-400">
                    Enter queue conditions and click <strong className="text-white">Predict Waiting Time</strong> to get a real Random Forest estimate.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </GlassCard>
  );
};
