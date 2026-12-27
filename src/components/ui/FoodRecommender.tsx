import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Compass,
  Flame,
  HeartPulse,
  IndianRupee,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MenuItem } from '../../types';
import { GlassCard } from './GlassCard';

type Mood = 'all' | 'spicy' | 'healthy' | 'sweet' | 'filling';

const MOODS: { id: Mood; label: string; color: string; desc: string }[] = [
  { id: 'spicy', label: 'Spicy', color: '#FF7138', desc: 'Bold & fiery picks' },
  { id: 'healthy', label: 'Healthy', color: '#22C55E', desc: 'Light & refreshing' },
  { id: 'sweet', label: 'Sweet', color: '#9166FF', desc: 'Desserts & chilled sips' },
  { id: 'filling', label: 'Filling', color: '#35D8FF', desc: 'Hearty campus meals' },
];

function matchesMood(item: MenuItem, mood: Mood): boolean {
  if (mood === 'all') return true;
  const hay = `${item.name} ${item.description} ${item.category} ${item.tags.join(' ')}`.toLowerCase();
  switch (mood) {
    case 'spicy':
      return /spicy|chilli|schezwan|peri|tikka|samosa|vada|masala|manchurian|fiery|lollipop|wings|biryani/.test(
        hay
      );
    case 'healthy':
      return /healthy|light|juice|idli|poha|soda|no added sugar|high protein|grilled|steamed|tandoori|lime/.test(
        hay
      );
    case 'sweet':
      return (
        item.category === 'Desserts' ||
        /sweet|brownie|jamun|lassi|cold coffee|mango|choco|cream/.test(hay)
      );
    case 'filling':
      return (
        (item.calories || 0) >= 400 ||
        /biryani|pizza|burger|paratha|bhature|bowl|noodles|rice|sandwich|roll|pav bhaji/.test(hay)
      );
  }
}

export const FoodRecommender: React.FC = () => {
  const { menu, orders, user, addToCart } = useStore();
  const [mood, setMood] = useState<Mood>('all');
  const [budget, setBudget] = useState(160);
  const [diet, setDiet] = useState<'all' | 'veg' | 'nonveg'>('all');

  const orderedItemIds = useMemo(() => {
    const mine = orders.filter((o) => (user ? o.userId === user.id : false));
    const ids = new Set<string>();
    mine.forEach((o) => o.items.forEach((i) => ids.add(i.itemId)));
    return ids;
  }, [orders, user]);

  const orderedCategories = useMemo(() => {
    const cats = new Set<string>();
    menu.forEach((m) => {
      if (orderedItemIds.has(m.id)) cats.add(m.category);
    });
    return cats;
  }, [menu, orderedItemIds]);

  const pool = useMemo(
    () =>
      menu.filter((m) => {
        if (!m.available) return false;
        if (m.price > budget) return false;
        if (diet === 'veg' && !m.isVeg) return false;
        if (diet === 'nonveg' && m.isVeg) return false;
        if (!matchesMood(m, mood)) return false;
        return true;
      }),
    [menu, budget, diet, mood]
  );

  const recommendedFromHistory = useMemo(() => {
    if (orderedCategories.size === 0) return pool.slice(0, 3);
    const sameCat = pool.filter(
      (m) => orderedCategories.has(m.category) && !orderedItemIds.has(m.id)
    );
    return (sameCat.length ? sameCat : pool).slice(0, 3);
  }, [pool, orderedCategories, orderedItemIds]);

  const discoverNew = useMemo(
    () =>
      pool
        .filter((m) => !orderedItemIds.has(m.id) && !recommendedFromHistory.some((r) => r.id === m.id))
        .slice(0, 3),
    [pool, orderedItemIds, recommendedFromHistory]
  );

  const soldOutItems = useMemo(() => menu.filter((m) => !m.available), [menu]);
  const alternatives = useMemo(
    () =>
      soldOutItems.map((out) => {
        const sub = menu.find(
          (m) =>
            m.available &&
            m.id !== out.id &&
            m.category === out.category &&
            m.isVeg === out.isVeg
        );
        return { out, sub };
      }).filter((x): x is { out: MenuItem; sub: MenuItem } => Boolean(x.sub)),
    [soldOutItems, menu]
  );

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const miniCard = (item: MenuItem, tag: string) => (
    <div
      key={item.id}
      className="flex items-center gap-3.5 p-3 rounded-xl bg-white/[0.03] border border-white/[0.08] hover:border-[#FF7138]/40 transition-colors"
    >
      <Link to={`/menu/${item.id}`} className="shrink-0 block w-20 h-16 rounded-lg overflow-hidden bg-[#131622] border border-white/10">
        {!failedImages[item.id] ? (
          <img
            src={item.image}
            alt={item.name}
            onError={() => setFailedImages((p) => ({ ...p, [item.id]: true }))}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-500">
            <Utensils className="w-5 h-5" />
          </div>
        )}
      </Link>
      <div className="min-w-0 flex-1">
        <span className="text-[10px] font-accent text-[#FF7138] block">{tag}</span>
        <Link
          to={`/menu/${item.id}`}
          className="text-sm font-semibold text-white truncate block hover:text-[#FF7138]"
        >
          {item.name}
        </Link>
        <div className="text-[11px] text-slate-400">
          ₹{item.price} • {item.prepTime}m • {item.isVeg ? 'Veg' : 'Non-Veg'}
        </div>
      </div>
      <button
        onClick={() => addToCart(item.id)}
        aria-label={`Add ${item.name}`}
        className="w-8 h-8 rounded-lg bg-[#FF7138]/20 border border-[#FF7138]/45 text-[#FF7138] hover:bg-[#FF7138] hover:text-white flex items-center justify-center transition-colors shrink-0"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <GlassCard neon className="p-6 space-y-6">
      {/* Heading */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-accent uppercase tracking-[0.18em] text-[#FF7138]">
            <Sparkles className="w-3.5 h-3.5" />
            Smart Recommendation Engine
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
            Your mood today?{' '}
            <span className="text-gradient">Spicy, healthy, sweet or filling?</span>
          </h2>
        </div>

        {/* Budget & Diet Controls */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 glass rounded-xl px-3.5 py-2">
            <IndianRupee className="w-3.5 h-3.5 text-[#35D8FF]" />
            <span className="text-xs text-slate-400">Budget</span>
            <input
              type="range"
              min={30}
              max={220}
              step={10}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-24 accent-[#FF7138]"
            />
            <span className="text-xs font-bold text-white w-9 text-right">₹{budget}</span>
          </div>

          <div className="inline-flex rounded-xl bg-white/[0.04] border border-white/10 p-1 text-[11px] font-medium">
            {(['all', 'veg', 'nonveg'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDiet(d)}
                className={`px-2.5 py-1 rounded-lg capitalize transition-colors ${
                  diet === d ? 'bg-[#FF7138] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {d === 'nonveg' ? 'Non-Veg' : d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mood Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <button
          onClick={() => setMood('all')}
          className={`p-3 rounded-xl border text-left transition-all ${
            mood === 'all'
              ? 'bg-white/10 border-white/30 text-white'
              : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-white'
          }`}
        >
          <Utensils className="w-4 h-4 mb-1.5 text-slate-300" />
          <div className="text-xs font-accent font-semibold">Any Mood</div>
          <div className="text-[10px] text-slate-400">All options</div>
        </button>
        {MOODS.map((m) => {
          const active = mood === m.id;
          const Icon =
            m.id === 'spicy' ? Flame : m.id === 'healthy' ? HeartPulse : m.id === 'sweet' ? Sparkles : Compass;
          return (
            <button
              key={m.id}
              onClick={() => setMood(m.id)}
              className="p-3 rounded-xl border text-left transition-all"
              style={{
                background: active ? `${m.color}22` : 'rgba(255,255,255,0.02)',
                borderColor: active ? `${m.color}88` : 'rgba(255,255,255,0.09)',
              }}
            >
              <Icon className="w-4 h-4 mb-1.5" style={{ color: m.color }} />
              <div className="text-xs font-accent font-semibold text-white">{m.label}</div>
              <div className="text-[10px] text-slate-400">{m.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Recommendations Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Based on History & Budget */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-accent uppercase tracking-wider text-slate-400">
            Picked For Your Taste & Budget
          </h3>
          {recommendedFromHistory.length > 0 ? (
            recommendedFromHistory.map((item) =>
              miniCard(item, orderedCategories.has(item.category) ? 'Based on past orders' : `Under ₹${budget}`)
            )
          ) : (
            <p className="text-xs text-slate-500 p-4 rounded-xl bg-white/[0.02]">
              No matches under ₹{budget}. Try raising the budget or changing mood.
            </p>
          )}
        </div>

        {/* Discover New */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-accent uppercase tracking-wider text-slate-400">
            Discover Something New
          </h3>
          {discoverNew.length > 0 ? (
            discoverNew.map((item) => miniCard(item, 'Not tried yet'))
          ) : (
            <p className="text-xs text-slate-500 p-4 rounded-xl bg-white/[0.02]">
              Adjust filters to uncover more new dishes.
            </p>
          )}
        </div>

        {/* Smart Alternatives for Sold Out */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-accent uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            Smart In-Stock Alternatives
          </h3>
          {alternatives.length > 0 ? (
            alternatives.map(({ out, sub }) => (
              <div key={out.id} className="space-y-1.5">
                <div className="text-[11px] text-rose-300/90 px-1">
                  <span className="line-through">{out.name}</span> is sold out — try:
                </div>
                {miniCard(sub, 'Recommended swap')}
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 p-4 rounded-xl bg-white/[0.02]">
              All menu items are currently available.
            </p>
          )}
        </div>
      </div>
    </GlassCard>
  );
};
