import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  CheckCircle2,
  ChefHat,
  Clock,
  FastForward,
  MapPin,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Queue3DScene } from '../components/three/Queue3DScene';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';
import { OrderStatus } from '../types';

const STEPS: { status: OrderStatus; label: string; desc: string }[] = [
  { status: 'Order Placed', label: 'Order Placed', desc: 'Token issued' },
  { status: 'Confirmed', label: 'Confirmed', desc: 'Accepted by kitchen' },
  { status: 'Preparing', label: 'Preparing', desc: 'Freshly cooking' },
  { status: 'Ready for Pickup', label: 'Ready for Pickup', desc: 'Collect now' },
  { status: 'Completed', label: 'Completed', desc: 'Enjoy your meal!' },
];

export const QueueTrackingPage: React.FC = () => {
  const { orders, counters, user, getQueueMetrics, advanceOrderStatus } = useStore();
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') || '';
  const [searchToken, setSearchToken] = useState(initialToken);

  const activeOrders = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Completed' && o.status !== 'Rejected')
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [orders]
  );

  const selectedOrder = useMemo(() => {
    if (searchToken.trim()) {
      const q = searchToken.trim().toUpperCase();
      return orders.find((o) => o.tokenNumber.toUpperCase() === q) || null;
    }
    return (
      activeOrders.find((o) => user && o.userId === user.id) || activeOrders[0] || orders[0] || null
    );
  }, [searchToken, orders, activeOrders, user]);

  const metrics = getQueueMetrics(selectedOrder?.id);
  const currentStepIndex = selectedOrder
    ? Math.max(
        0,
        STEPS.findIndex((s) => s.status === selectedOrder.status)
      )
    : 0;
  const progressPct = ((currentStepIndex + 1) / STEPS.length) * 100;
  const selectedCounter = counters.find((c) => c.id === selectedOrder?.counterId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-xs font-accent text-emerald-300 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Real-Time Queue Sync Active
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-white">
            Live Queue Tracking
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Monitor your digital token, live wait time, and counter traffic in real time.
          </p>
        </div>

        {/* Token Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchToken}
            onChange={(e) => setSearchToken(e.target.value)}
            placeholder="Lookup token (e.g. QB-103)"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#35D8FF]/60"
          />
        </div>
      </div>

      {/* Top Live KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Current Serving',
            value: metrics.currentServingToken,
            icon: Activity,
            color: '#22C55E',
            isText: true,
          },
          {
            label: 'Total Pending',
            value: metrics.totalPending,
            icon: ChefHat,
            color: '#FF7138',
          },
          {
            label: 'People Ahead',
            value: metrics.peopleAhead,
            icon: Users,
            color: '#9166FF',
          },
          {
            label: 'Est. Wait Time',
            value: metrics.estimatedWaitMinutes,
            suffix: ' min',
            icon: Clock,
            color: '#35D8FF',
          },
        ].map((kpi) => (
          <GlassCard key={kpi.label} neon className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400">{kpi.label}</span>
              <kpi.icon className="w-4 h-4" style={{ color: kpi.color }} />
            </div>
            <div className="font-display font-bold text-3xl text-white">
              {kpi.isText ? (
                kpi.value
              ) : (
                <AnimatedCounter value={kpi.value as number} suffix={kpi.suffix} />
              )}
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Main Active Token Tracker + 3D View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Token Card */}
        <div className="lg:col-span-6 space-y-6">
          {selectedOrder ? (
            <GlassCard neon className="p-6 sm:p-8 relative overflow-hidden">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-slate-400">
                    Tracking Digital Token
                  </div>
                  <motion.div
                    key={selectedOrder.tokenNumber}
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="font-display font-bold text-5xl sm:text-6xl text-gradient mt-1"
                  >
                    {selectedOrder.tokenNumber}
                  </motion.div>
                  <div className="text-xs text-slate-300 mt-1">
                    {selectedOrder.studentName} • {selectedOrder.studentId}
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-accent font-semibold border ${
                      selectedOrder.status === 'Ready for Pickup'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 animate-pulse'
                        : selectedOrder.status === 'Preparing'
                        ? 'bg-[#FF7138]/20 text-[#FF7138] border-[#FF7138]/50'
                        : selectedOrder.status === 'Completed'
                        ? 'bg-[#35D8FF]/20 text-[#35D8FF] border-[#35D8FF]/50'
                        : 'bg-[#9166FF]/20 text-[#b79bff] border-[#9166FF]/50'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {selectedOrder.status}
                  </span>
                  <div className="flex items-center justify-end gap-1.5 text-xs text-slate-400 mt-2">
                    <MapPin className="w-3.5 h-3.5 text-[#35D8FF]" />
                    {selectedCounter?.name || 'Counter 01'}
                  </div>
                </div>
              </div>

              {/* Animated Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Order Progress</span>
                  <span className="text-white font-semibold">{Math.round(progressPct)}%</span>
                </div>
                <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#FF7138] via-[#9166FF] to-[#35D8FF]"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                </div>
              </div>

              {/* 5-step Stepper */}
              <div className="grid grid-cols-5 gap-2 mb-6">
                {STEPS.map((step, idx) => {
                  const done = idx <= currentStepIndex;
                  const active = idx === currentStepIndex;
                  return (
                    <div key={step.status} className="text-center">
                      <div
                        className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center border text-xs font-bold mb-1.5 transition-all ${
                          done
                            ? active
                              ? 'bg-[#FF7138] border-[#FF7138] text-white shadow-glow-orange scale-110'
                              : 'bg-emerald-500/25 border-emerald-400 text-emerald-300'
                            : 'bg-white/5 border-white/15 text-slate-500'
                        }`}
                      >
                        {done && !active ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                      <div
                        className={`text-[10px] font-medium leading-tight ${
                          done ? 'text-white' : 'text-slate-500'
                        }`}
                      >
                        {step.label}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Items Summary */}
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-4 mb-5">
                <div className="text-xs font-accent font-semibold text-slate-300 mb-2">
                  Order Tray
                </div>
                <div className="space-y-1.5">
                  {selectedOrder.items.map((item) => (
                    <div key={item.itemId} className="flex justify-between text-xs">
                      <span className="text-slate-200">
                        {item.quantity}× {item.name}
                      </span>
                      <span className="text-slate-400">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Demo Control */}
              {selectedOrder.status !== 'Completed' && selectedOrder.status !== 'Rejected' && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400">
                    Want to test real-time status updates?
                  </span>
                  <MagneticButton
                    variant="secondary"
                    size="sm"
                    onClick={() => advanceOrderStatus(selectedOrder.id)}
                  >
                    <FastForward className="w-3.5 h-3.5" />
                    Advance Status (Demo)
                  </MagneticButton>
                </div>
              )}
            </GlassCard>
          ) : (
            <GlassCard className="p-10 text-center">
              <h2 className="font-display font-semibold text-xl text-white">Token not found</h2>
              <p className="text-sm text-slate-400 mt-2 mb-5">
                Try searching for an active token like QB-101, QB-102, or QB-103.
              </p>
              <Link to="/menu">
                <MagneticButton>Place New Order</MagneticButton>
              </Link>
            </GlassCard>
          )}
        </div>

        {/* Right 3D Canteen Queue Visualization */}
        <div className="lg:col-span-6">
          <GlassCard neon className="p-4 h-[460px] flex flex-col">
            <div className="flex items-center justify-between px-2 pb-3">
              <div>
                <h3 className="font-display font-semibold text-base text-white">
                  3D Queue Environment
                </h3>
                <p className="text-[11px] text-slate-400">
                  Drag to rotate • Capsules mirror live pending orders
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#35D8FF]/15 text-[#35D8FF] text-[10px] font-accent font-semibold">
                Interactive 3D
              </span>
            </div>
            <div className="flex-1 min-h-0">
              <Queue3DScene
                counters={counters}
                orders={orders}
                activeOrderToken={selectedOrder?.tokenNumber}
              />
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Live Multi-Counter Board */}
      <div>
        <h2 className="font-display font-bold text-2xl text-white mb-4">
          All Active Queue Tokens
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {counters.map((counter) => {
            const list = activeOrders.filter((o) => o.counterId === counter.id);
            return (
              <GlassCard key={counter.id} className="p-5">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                  <div>
                    <div className="font-display font-semibold text-white">{counter.name}</div>
                    <div className="text-[11px] text-slate-400">{counter.specialty}</div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                      counter.status === 'Active'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : counter.status === 'Busy'
                        ? 'bg-[#FF7138]/20 text-[#FF7138]'
                        : 'bg-slate-600/30 text-slate-300'
                    }`}
                  >
                    {counter.status}
                  </span>
                </div>

                {list.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">No active tokens</p>
                ) : (
                  <div className="space-y-2.5">
                    {list.map((order) => (
                      <button
                        key={order.id}
                        onClick={() => setSearchToken(order.tokenNumber)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                          selectedOrder?.id === order.id
                            ? 'bg-white/10 border-[#35D8FF]/60'
                            : 'bg-white/[0.03] border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div>
                          <div className="font-display font-bold text-sm text-white">
                            {order.tokenNumber}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate max-w-[140px]">
                            {order.studentName}
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`text-[10px] font-semibold ${
                              order.status === 'Ready for Pickup'
                                ? 'text-emerald-400'
                                : 'text-[#FF7138]'
                            }`}
                          >
                            {order.status}
                          </span>
                          <div className="text-[10px] text-slate-500">
                            {order.status === 'Ready for Pickup'
                              ? 'Now!'
                              : `~${order.estimatedMinutes}m`}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </GlassCard>
            );
          })}
        </div>
      </div>
    </div>
  );
};
