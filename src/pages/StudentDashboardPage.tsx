import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  BrainCircuit,
  Clock,
  Heart,
  RotateCcw,
  Sparkles,
  Tag,
  User as UserIcon,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PROMO_CODES } from '../data/seed';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';
import { FoodCard } from '../components/ui/FoodCard';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { FoodRecommender } from '../components/ui/FoodRecommender';
import { useMlLivePrediction } from '../hooks/useMlLivePrediction';

export const StudentDashboardPage: React.FC = () => {
  const { user, orders, counters, menu, favourites, notifications, reorder, getQueueMetrics } =
    useStore();
  const navigate = useNavigate();

  const myOrders = orders.filter((o) => (user ? o.userId === user.id : false));
  const activeOrder = myOrders.find(
    (o) => o.status !== 'Completed' && o.status !== 'Rejected'
  );
  const recentOrders = (myOrders.length ? myOrders : orders).slice(0, 4);
  const favDishes = menu.filter((m) => favourites.includes(m.id));
  const popularDishes = menu.filter((m) => m.popular && m.available).slice(0, 4);
  const metrics = getQueueMetrics(activeOrder?.id);
  const openCounters = Math.max(1, counters.filter((c) => c.status !== 'Paused').length);
  const ml = useMlLivePrediction({
    peopleInQueue: metrics.totalPending,
    countersOpen: openCounters,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-accent uppercase tracking-[0.18em] text-[#35D8FF]">
            Dashboard
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-white mt-1">
            Welcome back, {user?.name?.split(' ')[0] || 'Student'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {user?.department || 'Campus'} • ID: {user?.studentId || 'DEMO'} — Your active orders,
            saved favourites, and quick reorders.
          </p>
        </div>
        <div className="flex gap-3">
          <MagneticButton onClick={() => navigate('/menu')}>
            Order Food <ArrowRight className="w-4 h-4" />
          </MagneticButton>
          <MagneticButton variant="outline" onClick={() => navigate('/queue')}>
            Live Queue
          </MagneticButton>
        </div>
      </div>

      {/* Active Token + Live Queue Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <GlassCard
          neon
          className="lg:col-span-7 p-6 sm:p-7 bg-gradient-to-br from-[#FF7138]/15 via-[#10121B] to-[#9166FF]/15"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-accent text-[#35D8FF] mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                {activeOrder ? 'Active Order Token' : 'No Active Order'}
              </div>
              <div className="font-display font-bold text-5xl sm:text-6xl text-white">
                {activeOrder ? activeOrder.tokenNumber : '—'}
              </div>
              <p className="text-sm text-slate-300 mt-2">
                {activeOrder
                  ? `${activeOrder.status} • Est. wait ~${metrics.estimatedWaitMinutes} mins`
                  : 'Hungry between classes? Grab a quick bite and skip the line.'}
              </p>
            </div>

            <div className="space-y-2.5 text-right">
              <div className="glass rounded-xl px-4 py-2.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Now Serving
                </div>
                <div className="font-display font-bold text-xl text-emerald-400">
                  {metrics.currentServingToken}
                </div>
              </div>
              {activeOrder && (
                <MagneticButton
                  size="sm"
                  onClick={() => navigate(`/queue?token=${activeOrder.tokenNumber}`)}
                >
                  Track Live <ArrowRight className="w-3.5 h-3.5" />
                </MagneticButton>
              )}
            </div>
          </div>
        </GlassCard>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <GlassCard className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <Clock className="w-5 h-5 text-[#FF7138]" />
              {ml.prediction && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-accent font-semibold border ${
                    ml.prediction.status === 'Low'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : ml.prediction.status === 'Moderate'
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                  }`}
                >
                  <BrainCircuit className="w-2.5 h-2.5" />
                  {ml.prediction.status}
                </span>
              )}
            </div>
            <div>
              <div className="font-display font-bold text-3xl text-white">
                {ml.prediction ? (
                  <span>{ml.prediction.estimated_wait_minutes}m</span>
                ) : (
                  <AnimatedCounter value={metrics.estimatedWaitMinutes} suffix="m" />
                )}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {ml.prediction ? 'AI Predicted Wait' : 'Est. Wait Time'}
              </div>
            </div>
          </GlassCard>
          <GlassCard className="p-5 flex flex-col justify-between">
            <Activity className="w-5 h-5 text-[#9166FF]" />
            <div>
              <div className="font-display font-bold text-3xl text-white">
                <AnimatedCounter value={metrics.totalPending} />
              </div>
              <div className="text-xs text-slate-400 mt-0.5">Orders in Queue</div>
            </div>
          </GlassCard>
          <GlassCard className="p-5 flex flex-col justify-between">
            <Heart className="w-5 h-5 text-rose-400" />
            <div>
              <div className="font-display font-bold text-3xl text-white">{favDishes.length}</div>
              <div className="text-xs text-slate-400 mt-0.5">Saved Favourites</div>
            </div>
          </GlassCard>
          <GlassCard className="p-5 flex flex-col justify-between">
            <UserIcon className="w-5 h-5 text-[#35D8FF]" />
            <Link to="/profile" className="text-xs font-semibold text-[#35D8FF] hover:underline">
              View Profile →
            </Link>
          </GlassCard>
        </div>
      </div>

      {/* Quick Reorder + Special Offers + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders / Quick Reorder */}
        <GlassCard className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-xl text-white">
              Recent Orders & Quick Reorder
            </h2>
            <Link to="/profile" className="text-xs text-[#35D8FF] hover:underline">
              Full history
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-white">{ord.tokenNumber}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                      {ord.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-sm text-white">₹{ord.total.toFixed(0)}</span>
                  <button
                    onClick={() => reorder(ord.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FF7138]/15 border border-[#FF7138]/40 text-xs font-accent font-semibold text-[#FF7138] hover:bg-[#FF7138] hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reorder
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Offers & Alerts */}
        <div className="space-y-6">
          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-4 h-4 text-[#FF7138]" />
              <h3 className="font-display font-semibold text-base text-white">Special Discounts</h3>
            </div>
            <div className="space-y-2.5">
              {PROMO_CODES.map((p) => (
                <div
                  key={p.code}
                  className="p-3 rounded-xl bg-gradient-to-r from-[#FF7138]/10 to-[#9166FF]/10 border border-white/10"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-accent font-bold text-xs text-[#FF7138]">{p.code}</span>
                    <span className="text-[11px] font-bold text-emerald-400">{p.label}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{p.description}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4 text-[#35D8FF]" />
              <h3 className="font-display font-semibold text-base text-white">Notifications</h3>
            </div>
            <div className="space-y-2.5">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="text-xs pb-2.5 border-b border-white/5 last:border-0">
                  <div className="font-semibold text-white">{n.title}</div>
                  <div className="text-slate-400 mt-0.5">{n.message}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Favourites */}
      {favDishes.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-2xl text-white mb-4">Your Favourites</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favDishes.slice(0, 4).map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* AI Food Recommendation */}
      <FoodRecommender />

      {/* Available Dishes */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-bold text-2xl text-white">Suggested Dishes</h2>
          <Link to="/menu" className="text-xs text-[#35D8FF] hover:underline">
            See all →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularDishes.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
};
