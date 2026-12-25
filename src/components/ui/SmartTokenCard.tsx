import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ChefHat, Clock, MapPin, QrCode, ScanLine, Sparkles } from 'lucide-react';
import { Order, PickupCounter } from '../../types';

interface SmartTokenCardProps {
  order: Order;
  counter?: PickupCounter;
  onScanCollect?: () => void;
  compact?: boolean;
}

/** Deterministic crisp SVG QR-style matrix generated from token metadata (zero dependencies) */
function generateMatrix(seedText: string, size = 15): boolean[][] {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const nextRand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 100) / 100;
  };

  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const border = r === 0 || r === 4 || c === 0 || c === 4;
        const center = r === 2 && c === 2;
        grid[r0 + r][c0 + c] = border || center;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder =
        (r < 6 && c < 6) || (r < 6 && c >= size - 6) || (r >= size - 6 && c < 6);
      if (inFinder) continue;
      grid[r][c] = nextRand() > 0.44;
    }
  }
  return grid;
}

export const SmartTokenCard: React.FC<SmartTokenCardProps> = ({
  order,
  counter,
  onScanCollect,
  compact = false,
}) => {
  const matrix = useMemo(
    () => generateMatrix(`${order.tokenNumber}-${order.studentId}-${order.id}`),
    [order.tokenNumber, order.studentId, order.id]
  );

  const theme = useMemo(() => {
    switch (order.status) {
      case 'Preparing':
        return {
          label: 'NOW PREPARING',
          color: '#FF7138',
          bg: 'from-[#FF7138]/20 via-[#11131F] to-[#1A100E]',
          border: 'border-[#FF7138]/55',
          badge: 'bg-[#FF7138]/20 text-[#FF9D6E] border-[#FF7138]/50',
          icon: ChefHat,
          pulse: true,
        };
      case 'Ready for Pickup':
        return {
          label: 'READY FOR PICKUP',
          color: '#22C55E',
          bg: 'from-emerald-500/22 via-[#0F1815] to-[#0B1210]',
          border: 'border-emerald-400/70',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/60',
          icon: Sparkles,
          pulse: true,
        };
      case 'Completed':
        return {
          label: 'COLLECTED',
          color: '#35D8FF',
          bg: 'from-[#35D8FF]/15 via-[#10131E] to-[#0D1018]',
          border: 'border-[#35D8FF]/45',
          badge: 'bg-[#35D8FF]/15 text-[#35D8FF] border-[#35D8FF]/40',
          icon: CheckCircle2,
          pulse: false,
        };
      default:
        return {
          label: order.status.toUpperCase(),
          color: '#9166FF',
          bg: 'from-[#9166FF]/15 via-[#11121E] to-[#0C0D15]',
          border: 'border-[#9166FF]/45',
          badge: 'bg-[#9166FF]/20 text-[#C5AEFF] border-[#9166FF]/45',
          icon: Clock,
          pulse: false,
        };
    }
  }, [order.status]);

  const StatusIcon = theme.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-2xl border ${theme.border} bg-gradient-to-br ${theme.bg} ${
        compact ? 'p-4' : 'p-5 sm:p-6'
      } transition-all duration-500`}
      style={{
        boxShadow: theme.pulse
          ? `0 0 36px ${theme.color}28, inset 0 1px 0 rgba(255,255,255,0.08)`
          : 'inset 0 1px 0 rgba(255,255,255,0.06)',
      }}
    >
      {/* Animated shimmer sweep when Preparing / Ready */}
      {theme.pulse && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 opacity-20"
          style={{
            background: `linear-gradient(90deg, transparent, ${theme.color}, transparent)`,
          }}
          initial={{ left: '-60%' }}
          animate={{ left: '130%' }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <div className="relative flex flex-col sm:flex-row items-center justify-between gap-5">
        {/* Left Token Meta */}
        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-accent font-bold border ${theme.badge}`}
            >
              <StatusIcon className="w-3.5 h-3.5" />
              {theme.label}
            </span>
            {order.status === 'Ready for Pickup' && (
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            )}
          </div>

          <motion.div
            key={`${order.tokenNumber}-${order.status}`}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-white"
          >
            {order.tokenNumber}
          </motion.div>

          <div className="text-xs text-slate-300 space-y-1">
            <div>
              {order.studentName} • <span className="text-slate-400">{order.studentId}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5" style={{ color: theme.color }} />
              {counter?.name || 'Express Counter 01'} ({counter?.shortCode || 'C-01'})
            </div>
          </div>

          {onScanCollect && order.status === 'Ready for Pickup' && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onScanCollect}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-[#08090F] text-xs font-accent font-bold hover:bg-emerald-400 transition-colors"
              >
                <ScanLine className="w-4 h-4" />
                Scan Token & Mark Collected
              </button>
            </div>
          )}
        </div>

        {/* Right QR Code Pass */}
        <div className="shrink-0 flex flex-col items-center gap-1.5">
          <div className="p-2.5 rounded-xl bg-white shadow-lg">
            <svg
              viewBox={`0 0 ${matrix.length} ${matrix.length}`}
              className={compact ? 'w-20 h-20' : 'w-24 h-24 sm:w-28 sm:h-28'}
              role="img"
              aria-label={`QR code for token ${order.tokenNumber}`}
            >
              {matrix.map((row, r) =>
                row.map((on, c) =>
                  on ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c}
                      y={r}
                      width="1.02"
                      height="1.02"
                      fill="#08090F"
                    />
                  ) : null
                )
              )}
            </svg>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-accent text-slate-400">
            <QrCode className="w-3 h-3" />
            {order.status === 'Completed' ? 'Verified • Used' : 'Scan at Pickup'}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
