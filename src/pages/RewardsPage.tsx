import React, { useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Gift,
  Lock,
  Sparkles,
  Target,
  Ticket,
  Trophy,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';

const REWARD_CATALOG = [
  { id: 'chai', title: 'Free Cutting Masala Chai', desc: 'Redeem at Brew & Chill 03', cost: 80 },
  { id: 'samosa', title: 'Crispy Samosa Plate (2 pcs)', desc: 'With mint & tamarind chutney', cost: 120 },
  { id: 'off50', title: '₹50 Off Meal Voucher', desc: 'Valid on orders above ₹150', cost: 200 },
  { id: 'coffee', title: 'Signature Cold Coffee', desc: 'Chilled espresso blend', cost: 250 },
  { id: 'dosa', title: 'Free Masala Dosa', desc: 'Served with sambar & chutney', cost: 300 },
];

const DISCOUNT_TIERS = [
  { name: 'Bronze Eater', minPts: 0, perk: '5% off on morning Breakfast orders', code: 'QUEUEBIT10' },
  { name: 'Silver Foodie', minPts: 150, perk: '20% off orders above ₹120', code: 'CAMPUS20' },
  { name: 'Gold Champion', minPts: 350, perk: 'Flat ₹50 off orders above ₹180', code: 'FIRST50' },
];

export const RewardsPage: React.FC = () => {
  const {
    user,
    orders,
    reviews,
    students,
    rewardPoints,
    claimedChallenges,
    redeemedRewards,
    claimChallenge,
    redeemReward,
  } = useStore();

  const completedCount = useMemo(
    () => orders.filter((o) => o.status === 'Completed').length,
    [orders]
  );

  const dailyChallenges = useMemo(
    () => [
      {
        id: 'ch-order',
        title: 'Complete an Order Today',
        desc: 'Finish at least 1 pickup order to unlock bonus points.',
        points: 40,
        progress: Math.min(1, completedCount),
        target: 1,
      },
      {
        id: 'ch-review',
        title: 'Share an Honest Review',
        desc: 'Rate any dish or the canteen on the Reviews page.',
        points: 30,
        progress: Math.min(1, reviews.length),
        target: 1,
      },
      {
        id: 'ch-streak',
        title: 'Campus Regular (3 Completed)',
        desc: 'Complete 3 orders this week to climb the leaderboard.',
        points: 75,
        progress: Math.min(3, completedCount),
        target: 3,
      },
    ],
    [completedCount, reviews.length]
  );

  const leaderboard = useMemo(() => {
    const base = students.map((s) => ({
      id: s.id,
      name: s.name,
      studentId: s.studentId,
      department: s.department,
      points:
        user && s.studentId === user.studentId
          ? Math.max(rewardPoints, Math.round(s.totalOrders * 15))
          : Math.round(s.totalOrders * 15),
      isMe: Boolean(user && s.studentId === user.studentId),
    }));
    if (user && !base.some((b) => b.isMe)) {
      base.push({
        id: user.id,
        name: user.name,
        studentId: user.studentId || 'YOU',
        department: user.department || 'Campus',
        points: rewardPoints,
        isMe: true,
      });
    }
    return base.sort((a, b) => b.points - a.points);
  }, [students, user, rewardPoints]);

  const champion = leaderboard[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header + Points Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <span className="text-xs font-accent uppercase tracking-[0.18em] text-[#FF7138]">
            Campus Food Rewards
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.02em] text-white mt-1">
            Eat, Earn & Unlock Perks
          </h1>
          <p className="text-sm text-slate-400 mt-2 max-w-xl">
            Earn points automatically on every completed order (1 pt per ₹5 spent), beat daily
            challenges, unlock student discounts, and compete for the weekly crown.
          </p>
        </div>

        <GlassCard
          neon
          className="lg:col-span-5 p-6 bg-gradient-to-br from-[#FF7138]/15 via-[#10121B] to-[#9166FF]/15 flex items-center justify-between"
        >
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400">Your Points Balance</div>
            <div className="font-display font-bold text-5xl text-gradient mt-1">
              <AnimatedCounter value={rewardPoints} />
            </div>
            <div className="text-xs text-slate-300 mt-2">
              {completedCount} completed orders • {redeemedRewards.length} vouchers unlocked
            </div>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-[#FF7138]/20 border border-[#FF7138]/45 flex items-center justify-center">
            <Award className="w-7 h-7 text-[#FF7138]" />
          </div>
        </GlassCard>
      </div>

      {/* Canteen Champion of the Week Spotlight */}
      {champion && (
        <GlassCard
          neon
          className="p-6 sm:p-7 bg-gradient-to-r from-amber-500/10 via-[#10121B] to-[#FF7138]/10 border border-amber-400/35"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="w-16 h-16 rounded-2xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center shrink-0">
                <Crown className="w-8 h-8 text-amber-300" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-accent font-bold uppercase tracking-[0.18em] text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  Canteen Champion of the Week
                </div>
                <div className="font-display font-bold text-2xl sm:text-3xl text-white mt-0.5">
                  {champion.name}{' '}
                  {champion.isMe && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 align-middle">
                      YOU
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {champion.department} • {champion.studentId}
                </div>
              </div>
            </div>
            <div className="text-center sm:text-right">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Weekly Score
              </div>
              <div className="font-display font-bold text-3xl text-amber-300">
                {champion.points} pts
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Daily Challenges + Weekly Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Challenges */}
        <GlassCard className="lg:col-span-6 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#FF7138]" />
            <h2 className="font-display font-bold text-xl text-white">Daily Food Challenges</h2>
          </div>

          <div className="space-y-3">
            {dailyChallenges.map((ch) => {
              const done = ch.progress >= ch.target;
              const claimed = claimedChallenges.includes(ch.id);
              const pct = Math.min(100, (ch.progress / ch.target) * 100);
              return (
                <div
                  key={ch.id}
                  className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-white">{ch.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{ch.desc}</div>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#FF7138]/15 text-[#FF7138]">
                      +{ch.points} pts
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FF7138] to-emerald-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-slate-300 shrink-0">
                      {ch.progress}/{ch.target}
                    </span>
                  </div>

                  {claimed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Claimed
                    </span>
                  ) : done ? (
                    <MagneticButton
                      size="sm"
                      onClick={() => claimChallenge(ch.id, ch.points, ch.title)}
                    >
                      Claim +{ch.points} pts
                    </MagneticButton>
                  ) : (
                    <span className="text-[11px] text-slate-500">In progress</span>
                  )}
                </div>
              );
            })}
          </div>
        </GlassCard>

        {/* Weekly Leaderboard */}
        <GlassCard className="lg:col-span-6 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="font-display font-bold text-xl text-white">Weekly Leaderboard</h2>
          </div>

          <div className="space-y-2.5">
            {leaderboard.map((row, idx) => (
              <div
                key={row.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border ${
                  row.isMe
                    ? 'bg-[#FF7138]/15 border-[#FF7138]/50'
                    : idx === 0
                    ? 'bg-amber-400/10 border-amber-400/35'
                    : 'bg-white/[0.03] border-white/[0.07]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-display font-bold text-xs ${
                      idx === 0
                        ? 'bg-amber-400 text-[#08090F]'
                        : idx === 1
                        ? 'bg-slate-300 text-[#08090F]'
                        : idx === 2
                        ? 'bg-orange-400/80 text-[#08090F]'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      {row.name} {row.isMe && <span className="text-[#FF7138] text-xs">(You)</span>}
                    </div>
                    <div className="text-[11px] text-slate-400">{row.department}</div>
                  </div>
                </div>
                <span className="font-display font-bold text-sm text-white">{row.points} pts</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Student-Exclusive Discount Tiers */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-2xl text-white">
          Student-Exclusive Discount Tiers
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DISCOUNT_TIERS.map((tier) => {
            const unlocked = rewardPoints >= tier.minPts;
            return (
              <GlassCard
                key={tier.name}
                className={`p-5 border ${
                  unlocked ? 'border-emerald-500/40' : 'border-white/10 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-display font-bold text-base text-white">{tier.name}</span>
                  {unlocked ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                      Unlocked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                      <Lock className="w-3 h-3" /> {tier.minPts} pts
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mb-3">{tier.perk}</p>
                <div className="text-[11px] font-accent text-[#FF7138]">
                  Code: <span className="font-bold">{tier.code}</span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Redeem Points */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Gift className="w-5 h-5 text-[#FF7138]" />
          <h2 className="font-display font-bold text-2xl text-white">Redeem Points</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {REWARD_CATALOG.map((item) => {
            const canAfford = rewardPoints >= item.cost;
            return (
              <GlassCard key={item.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between">
                    <Ticket className="w-4 h-4 text-[#35D8FF]" />
                    <span className="font-accent font-bold text-xs text-[#FF7138]">
                      {item.cost} pts
                    </span>
                  </div>
                  <div className="font-display font-semibold text-lg text-white mt-2">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
                </div>
                <MagneticButton
                  size="sm"
                  disabled={!canAfford}
                  variant={canAfford ? 'primary' : 'ghost'}
                  onClick={() => redeemReward(item.id, item.title, item.cost)}
                >
                  {canAfford ? 'Redeem Now' : `Need ${item.cost - rewardPoints} more pts`}
                </MagneticButton>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* Redeemed Vouchers Wallet */}
      {redeemedRewards.length > 0 && (
        <GlassCard className="p-6 space-y-3">
          <h3 className="font-display font-bold text-lg text-white">Your Redeemed Vouchers</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {redeemedRewards.map((v) => (
              <div
                key={v.id}
                className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35"
              >
                <div className="text-xs font-semibold text-white">{v.title}</div>
                <div className="font-mono text-sm font-bold text-emerald-300 mt-1">{v.code}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
};
