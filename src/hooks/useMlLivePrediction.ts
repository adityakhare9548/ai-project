import { useEffect, useState } from 'react';
import {
  ModelStatus,
  PredictionResult,
  fetchModelStatus,
  predictQueueWait,
} from '../services/mlApi';

function getCurrentTimeOfDay(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 17) return 'Afternoon';
  return 'Evening';
}

interface UseMlLivePredictionOptions {
  peopleInQueue: number;
  countersOpen: number;
  avgServiceTime?: number;
  queueType?: string;
}

export function useMlLivePrediction({
  peopleInQueue,
  countersOpen,
  avgServiceTime = 2.8,
  queueType = 'Regular',
}: UseMlLivePredictionOptions) {
  const [modelStatus, setModelStatus] = useState<ModelStatus | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  const safeCounters = Math.max(1, countersOpen);
  const safePeople = Math.max(0, peopleInQueue);

  useEffect(() => {
    let active = true;
    fetchModelStatus()
      .then((status) => {
        if (!active) return;
        setModelStatus(status);
        setOffline(false);
        if (!status.trained) {
          setPrediction(null);
          setLoading(false);
          return;
        }
        return predictQueueWait({
          Number_of_People: safePeople,
          Counters_Open: safeCounters,
          Avg_Service_Time: avgServiceTime,
          Time_of_Day: getCurrentTimeOfDay(),
          Queue_Type: queueType,
        }).then((pred) => {
          if (!active) return;
          setPrediction(pred);
          setLoading(false);
        });
      })
      .catch(() => {
        if (!active) return;
        setOffline(true);
        setPrediction(null);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [safePeople, safeCounters, avgServiceTime, queueType]);

  return {
    modelStatus,
    trained: Boolean(modelStatus?.trained),
    loading,
    offline,
    prediction,
  };
}
