import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  Flame,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';
import { FoodCard } from '../components/ui/FoodCard';

export const FoodDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { menu, favourites, toggleFavourite, addToCart, setCartDrawerOpen } = useStore();
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');

  const item = menu.find((m) => m.id === id);

  if (!item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <GlassCard className="p-10">
          <h1 className="font-display font-bold text-2xl text-white">Dish not found</h1>
          <p className="text-slate-400 text-sm mt-2 mb-6">
            This item may have been removed from the canteen menu.
          </p>
          <MagneticButton onClick={() => navigate('/menu')}>Back to Menu</MagneticButton>
        </GlassCard>
      </div>
    );
  }

  const isFav = favourites.includes(item.id);
  const related = menu.filter((m) => m.category === item.category && m.id !== item.id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/menu"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Menu
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Image */}
        <div className="lg:col-span-6">
          <GlassCard neon className="overflow-hidden relative">
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-[320px] sm:h-[440px] object-cover"
            />
            <button
              onClick={() => toggleFavourite(item.id)}
              aria-label="Toggle favourite"
              className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center backdrop-blur border ${
                isFav
                  ? 'bg-rose-500/30 border-rose-400 text-rose-400'
                  : 'bg-black/50 border-white/20 text-white hover:text-rose-400'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFav ? 'fill-current' : ''}`} />
            </button>
          </GlassCard>
        </div>

        {/* Details */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-accent font-semibold bg-[#9166FF]/20 text-[#b79bff] border border-[#9166FF]/40">
                {item.category}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium border ${
                  item.isVeg
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                }`}
              >
                {item.isVeg ? '● Pure Veg' : '● Non-Veg'}
              </span>
              {!item.available && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-500 text-white">
                  Sold Out
                </span>
              )}
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-5xl text-white">
              {item.name}
            </h1>
            <p className="text-slate-300 mt-3 leading-relaxed">{item.description}</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <GlassCard className="p-3.5 text-center">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400 mx-auto mb-1" />
              <div className="font-display font-bold text-white">{item.rating}</div>
              <div className="text-[11px] text-slate-400">{item.reviewCount} ratings</div>
            </GlassCard>
            <GlassCard className="p-3.5 text-center">
              <Clock className="w-4 h-4 text-[#35D8FF] mx-auto mb-1" />
              <div className="font-display font-bold text-white">{item.prepTime} min</div>
              <div className="text-[11px] text-slate-400">Est. prep</div>
            </GlassCard>
            <GlassCard className="p-3.5 text-center">
              <Flame className="w-4 h-4 text-[#FF7138] mx-auto mb-1" />
              <div className="font-display font-bold text-white">{item.calories || 320}</div>
              <div className="text-[11px] text-slate-400">kcal approx</div>
            </GlassCard>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Special note */}
          <div>
            <label className="text-xs font-accent font-medium text-slate-300 block mb-2">
              Preparation preference (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Less spicy, extra chutney, no onions..."
              className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF7138]/60"
            />
          </div>

          {/* Price + Qty + Add */}
          <GlassCard neon className="p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-400">Total Price</div>
              <div className="font-display font-bold text-3xl text-white">
                ₹{item.price * qty}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 p-1">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-white"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center font-accent font-bold text-white">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-white"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <MagneticButton
                disabled={!item.available}
                onClick={() => {
                  addToCart(item.id, qty, note || undefined);
                  setCartDrawerOpen(true);
                }}
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Tray
              </MagneticButton>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Related Dishes */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display font-bold text-2xl text-white mb-6">
            More from {item.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((r) => (
              <FoodCard key={r.id} item={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
