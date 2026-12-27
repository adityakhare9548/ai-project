import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  Clock,
  Copy,
  MapPin,
  Plus,
  Sparkles,
  Store,
  Ticket,
  UtensilsCrossed,
} from 'lucide-react';
import { FEST_EVENTS, FestDish } from '../data/fests';
import { useStore } from '../context/StoreContext';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';

type DietFilter = 'all' | 'veg' | 'nonveg';

const REMINDERS_KEY = 'canteen_queue_fest_reminders_v1';

export const FestsPage: React.FC = () => {
  const { menu, addToCart, applyPromoCode, showToast } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialEventId = searchParams.get('event') || FEST_EVENTS[0].id;
  const activeFest = useMemo(
    () => FEST_EVENTS.find((f) => f.id === initialEventId) || FEST_EVENTS[0],
    [initialEventId]
  );

  const [diet, setDiet] = useState<DietFilter>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [remindedIds, setRemindedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(REMINDERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const selectFest = (id: string) => {
    setSearchParams({ event: id }, { replace: true });
    setDiet('all');
  };

  const filteredDishes = useMemo(() => {
    return activeFest.dishes.filter((d) => {
      if (diet === 'veg') return d.isVeg;
      if (diet === 'nonveg') return !d.isVeg;
      return true;
    });
  }, [activeFest, diet]);

  const handleCopyPromo = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      // ignore clipboard errors
    }
    const result = applyPromoCode(code);
    if (!result.ok) {
      showToast(`Code ${code} copied — ${result.message}`, 'info');
    }
  };

  const handleReminder = (id: string, title: string) => {
    const exists = remindedIds.includes(id);
    const next = exists ? remindedIds.filter((r) => r !== id) : [...remindedIds, id];
    setRemindedIds(next);
    try {
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    showToast(
      exists ? `Reminder removed for ${title}.` : `Reminder set for ${title}!`,
      exists ? 'info' : 'success'
    );
  };

  const handleDishAction = (dish: FestDish) => {
    if (dish.menuItemId) {
      addToCart(dish.menuItemId, 1);
    } else {
      showToast(`${dish.name} is a fest-only stall dish — available live at ${dish.stall}!`, 'info');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-accent uppercase tracking-[0.2em] text-[#FF7138]">
            <Sparkles className="w-3.5 h-3.5" />
            Campus Fests & Carnivals
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-white mt-1.5">
            Fest Details & Special Menus
          </h1>
          <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
            Pick a campus food event below to inspect its full schedule, stalls, promo codes, and
            dedicated dishes menu with prices.
          </p>
        </div>
        <MagneticButton variant="outline" size="sm" onClick={() => navigate('/menu')}>
          Full Canteen Menu
          <ArrowRight className="w-3.5 h-3.5" />
        </MagneticButton>
      </div>

      {/* Fest Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {FEST_EVENTS.map((fest) => {
          const active = fest.id === activeFest.id;
          return (
            <button
              key={fest.id}
              type="button"
              onClick={() => selectFest(fest.id)}
              className={`text-left rounded-2xl border p-4 transition-all ${
                active
                  ? 'bg-[#10121B] shadow-2xl'
                  : 'bg-[#10121B]/60 border-white/10 hover:border-white/25 hover:bg-[#10121B]/85'
              }`}
              style={
                active
                  ? {
                      borderColor: fest.accent,
                      boxShadow: `0 0 28px ${fest.accent}25`,
                    }
                  : undefined
              }
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-accent font-semibold border"
                  style={{
                    background: `${fest.accent}18`,
                    borderColor: `${fest.accent}45`,
                    color: fest.accent,
                  }}
                >
                  <Ticket className="w-3 h-3" />
                  {fest.perk}
                </span>
                <span className="text-[11px] text-slate-400">{fest.dishes.length} dishes</span>
              </div>
              <div className="font-display font-bold text-lg text-white">{fest.title}</div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: fest.accent }} />
                <span className="truncate">{fest.date}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Fest Detail Card */}
      <GlassCard className="overflow-hidden border border-white/10">
        <div className="relative h-56 sm:h-72 overflow-hidden bg-[#0B0D16]">
          {!failedImages[activeFest.id] ? (
            <img
              src={activeFest.bannerImage}
              alt={activeFest.title}
              onError={() => setFailedImages((p) => ({ ...p, [activeFest.id]: true }))}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                background: `radial-gradient(circle at 30% 40%, ${activeFest.accent}35, #08090F 72%)`,
              }}
            >
              <Sparkles className="w-12 h-12 opacity-40" style={{ color: activeFest.accent }} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090F] via-[#08090F]/70 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-accent font-semibold border"
                style={{
                  background: `${activeFest.accent}22`,
                  borderColor: `${activeFest.accent}55`,
                  color: activeFest.accent,
                }}
              >
                <Ticket className="w-3.5 h-3.5" />
                {activeFest.entry}
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white">
                {activeFest.title}
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">{activeFest.tagline}</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <MagneticButton
                size="sm"
                onClick={() => handleReminder(activeFest.id, activeFest.title)}
              >
                <Bell className="w-3.5 h-3.5" />
                {remindedIds.includes(activeFest.id) ? 'Reminder Set' : 'Remind Me'}
              </MagneticButton>
              <button
                type="button"
                onClick={() => handleCopyPromo(activeFest.promoCode)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-white/[0.06] border border-dashed border-white/25 hover:border-[#FF7138] text-xs font-mono font-bold text-white transition-colors"
              >
                <span>{activeFest.promoCode}</span>
                {copiedCode === activeFest.promoCode ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-300" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Event Info Grid */}
        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Date</div>
                <div className="text-sm font-semibold text-white mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" style={{ color: activeFest.accent }} />
                  {activeFest.date}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Hours</div>
                <div className="text-sm font-semibold text-white mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" style={{ color: activeFest.accent }} />
                  {activeFest.hours}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Venue</div>
                <div className="text-sm font-semibold text-white mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" style={{ color: activeFest.accent }} />
                  <span className="truncate">{activeFest.location}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display font-semibold text-lg text-white mb-2">About This Fest</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{activeFest.description}</p>
            </div>

            <div>
              <h3 className="font-display font-semibold text-lg text-white mb-2.5">
                Event Highlights
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeFest.highlights.map((h) => (
                  <li
                    key={h}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 p-3 rounded-xl bg-white/[0.03] border border-white/10"
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                      style={{ background: activeFest.accent }}
                    />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Schedule Timeline */}
          <div className="lg:col-span-5">
            <h3 className="font-display font-semibold text-lg text-white mb-3">Event Schedule</h3>
            <div className="space-y-3">
              {activeFest.schedule.map((slot) => (
                <div
                  key={slot.time}
                  className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex gap-3.5 items-start"
                >
                  <span
                    className="shrink-0 text-[11px] font-mono font-bold px-2.5 py-1 rounded-md border"
                    style={{
                      background: `${activeFest.accent}15`,
                      borderColor: `${activeFest.accent}40`,
                      color: activeFest.accent,
                    }}
                  >
                    {slot.time}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-white">{slot.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{slot.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Separate Fest Dishes Menu */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span
              className="text-xs font-accent uppercase tracking-[0.18em]"
              style={{ color: activeFest.accent }}
            >
              Separate Event Menu
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
              {activeFest.title} — Dishes & Prices
            </h2>
          </div>

          {/* Diet Filter */}
          <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#10121B] border border-white/10 self-start">
            {(
              [
                { id: 'all', label: `All (${activeFest.dishes.length})` },
                { id: 'veg', label: 'Veg' },
                { id: 'nonveg', label: 'Non-Veg' },
              ] as { id: DietFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDiet(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-accent font-semibold transition-colors ${
                  diet === opt.id
                    ? 'bg-[#FF7138] text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filteredDishes.length === 0 ? (
          <GlassCard className="p-10 text-center">
            <UtensilsCrossed className="w-7 h-7 text-slate-500 mx-auto mb-2" />
            <div className="font-display font-semibold text-white">No dishes match this filter</div>
            <button
              type="button"
              onClick={() => setDiet('all')}
              className="mt-3 text-xs text-[#35D8FF] hover:underline"
            >
              Show all fest dishes
            </button>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDishes.map((dish) => {
              const linkedMenu = dish.menuItemId
                ? menu.find((m) => m.id === dish.menuItemId)
                : undefined;
              const dishImage = linkedMenu?.image || dish.image;
              return (
              <GlassCard
                key={dish.id}
                tilt
                className="overflow-hidden flex flex-col h-full border border-white/10"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#0B0D16]">
                  {!failedImages[dish.id] ? (
                    <img
                      src={dishImage}
                      alt={dish.name}
                      loading="lazy"
                      onError={() => setFailedImages((p) => ({ ...p, [dish.id]: true }))}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#10121B] text-slate-500 gap-1.5">
                      <UtensilsCrossed className="w-7 h-7 opacity-60" />
                      <span className="text-[11px]">{dish.name}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08090F]/85 via-transparent to-transparent" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold backdrop-blur-md border ${
                        dish.isVeg
                          ? 'bg-emerald-950/75 border-emerald-500/50 text-emerald-300'
                          : 'bg-rose-950/75 border-rose-500/50 text-rose-300'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          dish.isVeg ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                      />
                      {dish.isVeg ? 'Veg' : 'Non-Veg'}
                    </span>
                    {dish.badge && (
                      <span
                        className="px-2 py-0.5 rounded-md text-[10px] font-accent font-semibold backdrop-blur-md border"
                        style={{
                          background: '#08090FCC',
                          borderColor: `${activeFest.accent}60`,
                          color: activeFest.accent,
                        }}
                      >
                        {dish.badge}
                      </span>
                    )}
                  </div>

                  {/* Stall Label */}
                  <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1.5 text-[11px] text-slate-200 font-medium">
                    <Store className="w-3.5 h-3.5" style={{ color: activeFest.accent }} />
                    <span>{dish.stall}</span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      {dish.menuItemId ? (
                        <Link
                          to={`/menu/${dish.menuItemId}`}
                          className="font-display font-bold text-lg text-white leading-snug hover:text-[#FF7138] transition-colors"
                        >
                          {dish.name}
                        </Link>
                      ) : (
                        <h3 className="font-display font-bold text-lg text-white leading-snug">
                          {dish.name}
                        </h3>
                      )}
                      <span className="font-display font-bold text-lg text-[#FF7138] shrink-0">
                        ₹{dish.price}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400 mt-1.5 leading-relaxed">
                      {dish.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#35D8FF]" />
                      ~{dish.prepTime} min
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDishAction(dish)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-accent font-semibold transition-colors ${
                        dish.menuItemId
                          ? 'bg-[#FF7138] text-white hover:bg-[#ff814d]'
                          : 'bg-white/[0.06] border border-white/20 text-slate-200 hover:border-[#35D8FF] hover:text-white'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {dish.menuItemId ? 'Add to Cart' : 'Stall Exclusive'}
                    </button>
                  </div>
                </div>
              </GlassCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
