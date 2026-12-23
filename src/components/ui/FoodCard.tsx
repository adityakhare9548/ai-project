import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, Minus, Plus, Star } from 'lucide-react';
import { MenuItem } from '../../types';
import { useStore } from '../../context/StoreContext';
import { GlassCard } from './GlassCard';

interface FoodCardProps {
  item: MenuItem;
}

export const FoodCard: React.FC<FoodCardProps> = ({ item }) => {
  const { cart, favourites, toggleFavourite, addToCart, updateCartQuantity } = useStore();
  const [imgError, setImgError] = useState(false);

  const isFav = favourites.includes(item.id);
  const cartEntry = cart.find((c) => c.itemId === item.id);

  return (
    <GlassCard
      tilt
      neon
      className="group overflow-hidden flex flex-col h-full transition-all duration-300 hover:bg-[#161928]/80"
    >
      {/* Image Header */}
      <div className="relative h-48 overflow-hidden bg-[#131622]">
        <Link to={`/menu/${item.id}`} className="block h-full w-full">
          {!imgError ? (
            <img
              src={item.image}
              alt={item.name}
              onError={() => setImgError(true)}
              loading="lazy"
              className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 ${
                !item.available ? 'grayscale opacity-50' : ''
              }`}
            />
          ) : (
            <div
              className="h-full w-full flex flex-col items-center justify-center p-4 text-center"
              style={{
                background: `radial-gradient(circle at 30% 20%, ${item.accentColor}45, #10121B 75%)`,
              }}
            >
              <span className="font-display text-xl font-bold text-white/90">{item.name}</span>
              <span className="text-xs text-slate-400 mt-1">{item.category}</span>
            </div>
          )}
        </Link>

        {/* Subtle gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090F]/90 via-transparent to-[#08090F]/30" />

        {/* Veg/Non-veg + Category badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            title={item.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
            className={`w-5 h-5 rounded-md flex items-center justify-center bg-black/70 backdrop-blur border ${
              item.isVeg ? 'border-emerald-400' : 'border-rose-400'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                item.isVeg ? 'bg-emerald-400' : 'bg-rose-500'
              }`}
            />
          </span>
          {item.featured && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-accent font-medium bg-[#FF7138] text-white">
              Popular
            </span>
          )}
        </div>

        {/* Favourite button */}
        <button
          onClick={() => toggleFavourite(item.id)}
          aria-label={isFav ? 'Remove from favourites' : 'Add to favourites'}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
            isFav
              ? 'bg-rose-500/25 border-rose-400/60 text-rose-400'
              : 'bg-black/50 border-white/15 text-slate-200 hover:text-rose-400'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom overlay meta */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur text-amber-300 font-medium">
            <Star className={`w-3.5 h-3.5 ${item.reviewCount > 0 ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
            {item.reviewCount > 0 ? item.rating.toFixed(1) : 'New'}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur text-slate-200">
            <Clock className="w-3 h-3 text-[#35D8FF]" />
            {item.prepTime} min
          </span>
        </div>

        {!item.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="px-3.5 py-1 rounded-full bg-rose-500/90 text-white text-xs font-accent font-semibold tracking-wide">
              SOLD OUT
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <Link
            to={`/menu/${item.id}`}
            className="font-display text-lg font-semibold text-white group-hover:text-[#FF7138] transition-colors line-clamp-1"
          >
            {item.name}
          </Link>
        </div>

        <p className="text-xs text-slate-400 line-clamp-2 mb-3 flex-1">{item.description}</p>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/5 mt-auto">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">
              {item.category}
            </span>
            <span className="font-display text-xl font-bold text-white">₹{item.price}</span>
          </div>

          {!item.available ? (
            <button
              disabled
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/5 text-slate-500 cursor-not-allowed"
            >
              Unavailable
            </button>
          ) : cartEntry ? (
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#FF7138]/15 border border-[#FF7138]/40 px-1.5 py-1">
              <button
                onClick={() => updateCartQuantity(item.id, cartEntry.quantity - 1)}
                aria-label="Decrease quantity"
                className="w-7 h-7 rounded-lg bg-white/5 hover:bg-[#FF7138] text-white flex items-center justify-center transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-accent font-bold text-sm text-white min-w-[18px] text-center">
                {cartEntry.quantity}
              </span>
              <button
                onClick={() => updateCartQuantity(item.id, cartEntry.quantity + 1)}
                aria-label="Increase quantity"
                className="w-7 h-7 rounded-lg bg-[#FF7138] hover:bg-[#ff854f] text-white flex items-center justify-center transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => addToCart(item.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-accent font-semibold bg-[#FF7138] text-white hover:bg-[#ff814d] active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          )}
        </div>
      </div>
    </GlassCard>
  );
};
