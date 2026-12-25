import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Sparkles, UtensilsCrossed, X } from 'lucide-react';
import { CATEGORIES } from '../data/seed';
import { useStore } from '../context/StoreContext';
import { FoodCard } from '../components/ui/FoodCard';
import { GlassCard } from '../components/ui/GlassCard';
import { FoodRecommender } from '../components/ui/FoodRecommender';
import { FoodCategory } from '../types';

type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'rating' | 'prep';

export const MenuPage: React.FC = () => {
  const { menu } = useStore();
  const todaysSpecials = useMemo(
    () =>
      ['m1', 'm23', 'm35', 'm49', 'm15', 'm32']
        .map((id) => menu.find((m) => m.id === id))
        .filter((m): m is NonNullable<typeof m> => Boolean(m && m.available)),
    [menu]
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('category') as FoodCategory | 'All') || 'All';

  const [category, setCategory] = useState<string>(initialCat);
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [nonVegOnly, setNonVegOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(250);
  const [sortBy, setSortBy] = useState<SortOption>('popular');

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    if (cat === 'All') searchParams.delete('category');
    else searchParams.set('category', cat);
    setSearchParams(searchParams, { replace: true });
  };

  const filtered = useMemo(() => {
    return menu
      .filter((item) => {
        if (category !== 'All' && item.category !== category) return false;
        if (vegOnly && !item.isVeg) return false;
        if (nonVegOnly && item.isVeg) return false;
        if (availableOnly && !item.available) return false;
        if (item.price > maxPrice) return false;
        if (search.trim()) {
          const q = search.toLowerCase();
          return (
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            item.tags.some((t) => t.toLowerCase().includes(q))
          );
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'price-asc':
            return a.price - b.price;
          case 'price-desc':
            return b.price - a.price;
          case 'rating':
            return b.rating - a.rating || b.reviewCount - a.reviewCount;
          case 'prep':
            return a.prepTime - b.prepTime;
          default:
            return (b.popular ? 1 : 0) - (a.popular ? 1 : 0) || b.rating - a.rating;
        }
      });
  }, [menu, category, vegOnly, nonVegOnly, availableOnly, maxPrice, search, sortBy]);

  const resetFilters = () => {
    setCategory('All');
    setSearch('');
    setVegOnly(false);
    setNonVegOnly(false);
    setAvailableOnly(false);
    setMaxPrice(250);
    setSortBy('popular');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <span className="text-xs font-accent uppercase tracking-[0.2em] text-[#FF7138]">
          Smart Campus Kitchen
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-white mt-1">
          Explore the Menu
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
          Fresh Indian college favourites prepared to order. Filter by category, price, diet, or
          fastest prep time.
        </p>
      </div>

      {/* Today's Special Dishes */}
      {todaysSpecials.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-accent uppercase tracking-[0.18em] text-[#FF7138]">
                <Sparkles className="w-3.5 h-3.5" />
                Chef’s Daily Pick
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white mt-0.5">
                Today’s Specials
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FF7138]/15 border border-[#FF7138]/35 text-[11px] font-accent font-semibold text-[#FF7138]">
              Fresh Today
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {todaysSpecials.slice(0, 3).map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
        {['All', ...CATEGORIES].map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs font-accent font-semibold transition-all border ${
                active
                  ? 'bg-gradient-to-r from-[#FF7138] to-[#FF8A4C] text-white border-transparent shadow-glow-orange'
                  : 'glass text-slate-300 border-white/10 hover:border-white/25 hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Search & Controls */}
      <div className="mb-8">
        <FoodRecommender />
      </div>

      <GlassCard className="p-4 sm:p-5 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Search Input */}
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dosa, chai, burger, biryani..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF7138]/60"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Toggles */}
          <div className="lg:col-span-3 flex items-center gap-2 flex-wrap">
            <button
              onClick={() => {
                setVegOnly((v) => !v);
                setNonVegOnly(false);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                vegOnly
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-white/[0.03] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              ● Veg
            </button>
            <button
              onClick={() => {
                setNonVegOnly((v) => !v);
                setVegOnly(false);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                nonVegOnly
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                  : 'bg-white/[0.03] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              ● Non-Veg
            </button>
            <button
              onClick={() => setAvailableOnly((v) => !v)}
              className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
                availableOnly
                  ? 'bg-[#35D8FF]/20 border-[#35D8FF]/50 text-[#35D8FF]'
                  : 'bg-white/[0.03] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              In Stock
            </button>
          </div>

          {/* Max Price */}
          <div className="lg:col-span-2 flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <div className="w-full">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Max</span>
                <span className="text-white font-semibold">₹{maxPrice}</span>
              </div>
              <input
                type="range"
                min={30}
                max={250}
                step={10}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#FF7138]"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full px-3 py-2.5 rounded-xl bg-[#111420] border border-white/10 text-xs text-white focus:outline-none focus:border-[#9166FF]/60"
            >
              <option value="popular">Sort: Featured</option>
              <option value="rating">Highest Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="prep">Fastest Prep</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-5 text-xs text-slate-400">
        <span>
          Showing <span className="text-white font-semibold">{filtered.length}</span> dishes
        </span>
        {(category !== 'All' || search || vegOnly || nonVegOnly || availableOnly || maxPrice < 250) && (
          <button onClick={resetFilters} className="text-[#35D8FF] hover:underline">
            Reset all filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <UtensilsCrossed className="w-8 h-8 text-slate-500 mx-auto mb-3" />
          <h3 className="font-display font-semibold text-xl text-white">No dishes match</h3>
          <p className="text-sm text-slate-400 mt-1 mb-5">
            Try clearing a filter or searching for something else.
          </p>
          <button
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-xl bg-[#FF7138] text-white text-sm font-semibold"
          >
            Reset Filters
          </button>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};
