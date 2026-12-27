import React, { useMemo, useState } from 'react';
import {
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  Clock,
  Power,
  Search,
  SkipForward,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GlassCard } from '../components/ui/GlassCard';
import { useMlLivePrediction } from '../hooks/useMlLivePrediction';
import { OrderStatus, PickupCounter } from '../types';

export const StaffDashboardPage: React.FC = () => {
  const {
    orders,
    counters,
    menu,
    updateOrderStatus,
    advanceOrderStatus,
    setCounterStatus,
    advanceCounterServing,
    toggleItemAvailability,
  } = useStore();

  const [tab, setTab] = useState<'active' | 'completed' | 'menu'>('active');
  const [search, setSearch] = useState('');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toUpperCase();
    return orders.filter((o) => {
      const isDone = o.status === 'Completed' || o.status === 'Rejected';
      if (tab === 'active' && isDone) return false;
      if (tab === 'completed' && !isDone) return false;
      if (q) {
        return (
          o.tokenNumber.toUpperCase().includes(q) || o.studentName.toUpperCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, tab, search]);

  const activeCount = orders.filter(
    (o) => o.status !== 'Completed' && o.status !== 'Rejected'
  ).length;
  const readyCount = orders.filter((o) => o.status === 'Ready for Pickup').length;
  const incomingCount = orders.filter((o) => o.status === 'Order Placed').length;
  const openCounters = Math.max(1, counters.filter((c) => c.status !== 'Paused').length);
  const ml = useMlLivePrediction({
    peopleInQueue: activeCount,
    countersOpen: openCounters,
  });

  const badgeStyle = (status: OrderStatus) => {
    switch (status) {
      case 'Order Placed':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'Confirmed':
        return 'bg-[#9166FF]/20 text-[#b79bff] border-[#9166FF]/40';
      case 'Preparing':
        return 'bg-[#FF7138]/20 text-[#FF7138] border-[#FF7138]/40';
      case 'Ready for Pickup':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Completed':
        return 'bg-[#35D8FF]/20 text-[#35D8FF] border-[#35D8FF]/40';
      default:
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-accent uppercase tracking-[0.18em] text-[#9166FF]">
            Kitchen Queue
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-white mt-1">
            Staff Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Accept incoming orders, advance preparation stages, call next tokens, and control live
            menu availability.
          </p>
        </div>

        <div className="flex gap-3 text-center">
          <div className="glass rounded-xl px-4 py-2.5">
            <div className="font-display font-bold text-xl text-amber-300">{incomingCount}</div>
            <div className="text-[10px] text-slate-400">New</div>
          </div>
          <div className="glass rounded-xl px-4 py-2.5">
            <div className="font-display font-bold text-xl text-[#FF7138]">{activeCount}</div>
            <div className="text-[10px] text-slate-400">Active</div>
          </div>
          <div className="glass rounded-xl px-4 py-2.5">
            <div className="font-display font-bold text-xl text-emerald-400">{readyCount}</div>
            <div className="text-[10px] text-slate-400">Ready</div>
          </div>
        </div>
      </div>

      {/* AI Queue Load Banner */}
      <GlassCard className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#35D8FF]/15 border border-[#35D8FF]/35 flex items-center justify-center shrink-0">
            <BrainCircuit className="w-5 h-5 text-[#35D8FF]" />
          </div>
          <div>
            <div className="text-sm font-display font-semibold text-white">
              {ml.prediction
                ? `AI Predicted Queue Wait: ${ml.prediction.estimated_wait_minutes} min`
                : ml.offline
                ? 'AI Prediction Server Offline'
                : 'AI Model Not Trained Yet'}
            </div>
            <div className="text-xs text-slate-400">
              {ml.prediction
                ? `${activeCount} active orders • ${openCounters} open counter(s) • RandomForestRegressor`
                : 'Ask admin to upload a CSV dataset and train the model in Admin → Dataset Management.'}
            </div>
          </div>
        </div>
        {ml.prediction && (
          <span
            className={`px-3 py-1 rounded-full text-xs font-accent font-semibold border self-start sm:self-center ${
              ml.prediction.status === 'Low'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : ml.prediction.status === 'Moderate'
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
            }`}
          >
            {ml.prediction.status} Load
          </span>
        )}
      </GlassCard>

      {/* Pickup Counter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {counters.map((counter) => (
          <GlassCard key={counter.id} neon className="p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-display font-semibold text-white">{counter.name}</div>
                <div className="text-xs text-slate-400">{counter.specialty}</div>
              </div>
              <span
                className="font-display font-bold text-sm px-2.5 py-1 rounded-lg bg-white/5 border border-white/10"
                style={{ color: counter.color }}
              >
                {counter.currentServingToken || 'IDLE'}
              </span>
            </div>

            <div className="flex gap-1.5">
              {(['Active', 'Busy', 'Paused'] as PickupCounter['status'][]).map((s) => (
                <button
                  key={s}
                  onClick={() => setCounterStatus(counter.id, s)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                    counter.status === s
                      ? 'bg-white/15 border-white/30 text-white'
                      : 'bg-white/[0.03] border-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <button
              onClick={() => advanceCounterServing(counter.id)}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gradient-to-r from-[#9166FF]/25 to-[#35D8FF]/25 border border-[#35D8FF]/40 text-xs font-accent font-semibold text-white hover:brightness-125 transition-all"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Call Next Token
            </button>
          </GlassCard>
        ))}
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-xl glass border border-white/10">
          {[
            { id: 'active', label: `Active Orders (${activeCount})` },
            { id: 'completed', label: 'Completed / History' },
            { id: 'menu', label: 'Menu Availability' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-4 py-2 rounded-lg text-xs font-accent font-semibold transition-all ${
                tab === t.id
                  ? 'bg-[#FF7138] text-white shadow-glow-orange'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab !== 'menu' && (
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search token or student..."
              className="w-full pl-9 pr-3 py-2 rounded-xl glass border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#9166FF]/60"
            />
          </div>
        )}
      </div>

      {/* Orders List */}
      {tab !== 'menu' ? (
        <div className="space-y-3">
          {filteredOrders.length === 0 ? (
            <GlassCard className="p-12 text-center text-slate-400 text-sm">
              No orders in this view.
            </GlassCard>
          ) : (
            filteredOrders.map((order) => {
              const counter = counters.find((c) => c.id === order.counterId);
              return (
                <GlassCard
                  key={order.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display font-bold text-xl text-white">
                        {order.tokenNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeStyle(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                      <span className="text-xs text-slate-400">
                        • {order.studentName} ({order.studentId})
                      </span>
                      <span className="text-xs text-[#35D8FF]">• {counter?.shortCode}</span>
                    </div>

                    <div className="text-xs text-slate-300">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join('  |  ')}
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Est. {order.estimatedMinutes}m
                      </span>
                      <span>₹{order.total.toFixed(2)}</span>
                      <span>{order.paymentMethod}</span>
                    </div>
                  </div>

                  {tab === 'active' && (
                    <div className="flex flex-wrap items-center gap-2">
                      {order.status === 'Order Placed' && (
                        <>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'Confirmed')}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-white transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accept
                          </button>
                          <button
                            onClick={() => updateOrderStatus(order.id, 'Rejected')}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs font-semibold text-rose-300 hover:bg-rose-500 hover:text-white transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}

                      {order.status !== 'Order Placed' && order.status !== 'Ready for Pickup' && (
                        <button
                          onClick={() => advanceOrderStatus(order.id)}
                          className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF7138] to-[#FF8A4C] text-xs font-semibold text-white shadow-glow-orange hover:brightness-110"
                        >
                          Next Stage <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {order.status === 'Preparing' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Ready for Pickup')}
                          className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-semibold text-emerald-300 hover:bg-emerald-500 hover:text-white transition-colors"
                        >
                          Mark Ready
                        </button>
                      )}

                      {order.status === 'Ready for Pickup' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, 'Completed')}
                          className="px-4 py-2 rounded-xl bg-[#35D8FF] text-[#08090F] text-xs font-bold hover:brightness-110"
                        >
                          Complete Order
                        </button>
                      )}
                    </div>
                  )}
                </GlassCard>
              );
            })
          )}
        </div>
      ) : (
        /* Menu Availability Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {menu.map((item) => (
            <GlassCard key={item.id} className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-white truncate">{item.name}</div>
                  <div className="text-[11px] text-slate-400">
                    ₹{item.price} • Stock: {item.stock}
                  </div>
                </div>
              </div>

              <button
                onClick={() => toggleItemAvailability(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-accent font-semibold border transition-colors shrink-0 ${
                  item.available
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                }`}
              >
                <Power className="w-3 h-3" />
                {item.available ? 'Available' : 'Sold Out'}
              </button>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};
