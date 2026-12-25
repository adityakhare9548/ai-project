import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  Activity,
  ArrowRight,
  Bell,
  CakeSlice,
  Calendar,
  Clock,
  Coffee,
  Cookie,
  Flame,
  MapPin,
  Sandwich,
  ShieldCheck,
  Smartphone,
  Soup,
  Star,
  Ticket,
  Timer,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { HeroScene } from '../components/three/HeroScene';
import ParticleRays from '../components/three/ParticleRays';
import { Queue3DScene } from '../components/three/Queue3DScene';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { FoodCard } from '../components/ui/FoodCard';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';
import { CATEGORIES } from '../data/seed';
import { FEST_EVENTS } from '../data/fests';
import { useStore } from '../context/StoreContext';
import { useViewportQuality } from '../hooks/useViewportQuality';

const CATEGORY_META: Record<
  string,
  { icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; accent: string; desc: string }
> = {
  Breakfast: { icon: Coffee, accent: '#35D8FF', desc: 'Idli, Sandwiches & Morning Fuel' },
  Snacks: { icon: Cookie, accent: '#FF7138', desc: 'Samosa, Vada Pav & Maggi' },
  'South Indian': { icon: UtensilsCrossed, accent: '#FF7138', desc: 'Crisp Dosas & Hot Sambar' },
  'North Indian': { icon: Soup, accent: '#9166FF', desc: 'Pav Bhaji & Royal Biryani' },
  'Fast Food': { icon: Sandwich, accent: '#FF7138', desc: 'Burgers, Pizza & Fries' },
  Chinese: { icon: Flame, accent: '#9166FF', desc: 'Wok Noodles & Chilli Paneer' },
  Beverages: { icon: Coffee, accent: '#35D8FF', desc: 'Chai, Cold Coffee & Juices' },
  Desserts: { icon: CakeSlice, accent: '#9166FF', desc: 'Molten Brownies & Treats' },
};

export const LandingPage: React.FC = () => {
  const { menu, counters, orders, reviews, suggestions, getQueueMetrics, showToast } = useStore();
  const { isMobile } = useViewportQuality();
  const navigate = useNavigate();
  const heroTitleRef = useRef<HTMLDivElement>(null);

  const metrics = getQueueMetrics();
  const featured = menu.filter((m) => m.featured).slice(0, 6);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroTitleRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
      });
    }, heroTitleRef);
    return () => ctx.revert();
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Brand-Matched ParticleRays Background (Page 1) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[820px] z-0 overflow-hidden opacity-50">
        <ParticleRays
          color="#C2410C"
          particleColor="#FF7138"
          intensity={0.45}
          angle={0}
          spread={1.05}
          particleCount={isMobile ? 2200 : 7500}
          sparkle={isMobile ? 0.4 : 0.85}
          rippleStrength={isMobile ? 0.5 : 0.85}
          intro={true}
        />
      </div>

      {/* Restrained Atmospheric Background */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] -z-10 overflow-hidden">
        <div className="absolute -top-40 left-[8%] w-[520px] h-[520px] rounded-full bg-[#FF7138]/[0.07] blur-[140px]" />
        <div className="absolute top-12 right-[6%] w-[440px] h-[440px] rounded-full bg-[#9166FF]/[0.06] blur-[140px]" />
      </div>

      {/* HERO SECTION */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 lg:pt-14 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div ref={heroTitleRef} className="lg:col-span-6 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/[0.04] border border-white/10 text-xs font-accent font-medium text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Campus Canteen • Live Token Queue</span>
            </div>

            <h1 className="hero-stagger font-display font-bold text-5xl sm:text-6xl xl:text-[66px] leading-[1.04] tracking-[-0.03em] text-white">
              Skip The Queue.{' '}
              <span className="text-gradient block mt-1">Enjoy Your Food.</span>
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              Order fresh campus favourites from your lecture hall, receive a smart digital token,
              and track your live kitchen queue in real time. Zero crowding, zero wasted lunch
              breaks.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
              <MagneticButton size="lg" onClick={() => navigate('/dashboard')}>
                Get Started
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
              <MagneticButton variant="outline" size="lg" onClick={() => navigate('/menu')}>
                Explore Menu
              </MagneticButton>
            </div>

            {/* Live Hero Stats Row */}
            <div className="hero-stagger grid grid-cols-3 gap-3 pt-6 max-w-lg">
              <GlassCard className="p-3.5 border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Now Serving
                </div>
                <div className="font-display font-bold text-xl sm:text-2xl text-[#35D8FF] mt-0.5">
                  {metrics.currentServingToken}
                </div>
              </GlassCard>
              <GlassCard className="p-3.5 border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Avg Wait</div>
                <div className="font-display font-bold text-xl sm:text-2xl text-[#FF7138] mt-0.5">
                  <AnimatedCounter value={metrics.avgCampusWait} suffix="m" />
                </div>
              </GlassCard>
              <GlassCard className="p-3.5 border border-white/10">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">In Queue</div>
                <div className="font-display font-bold text-xl sm:text-2xl text-[#9166FF] mt-0.5">
                  <AnimatedCounter value={metrics.totalPending} />
                </div>
              </GlassCard>
            </div>
          </div>

          {/* Right 3D Canvas */}
          <div className="lg:col-span-6 relative h-[380px] sm:h-[460px] lg:h-[540px]">
            <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-[#FF7138]/20 via-[#9166FF]/20 to-[#35D8FF]/20 blur-3xl pointer-events-none" />
            <HeroScene />

            {/* Floating Live Badge */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="hidden sm:flex items-center gap-3 glass-strong neon-border rounded-2xl px-4 py-3 absolute bottom-4 left-2 shadow-2xl"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                <Zap className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <div className="text-xs font-accent font-semibold text-white">
                  Live Wait Estimate
                </div>
                <div className="text-[11px] text-slate-400">
                  3 active counters • real-time queue
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* LIVE METRICS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <GlassCard neon className="p-6 sm:p-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {[
              { label: 'Daily Campus Orders', value: 1240, suffix: '+', color: 'text-[#FF7138]' },
              { label: 'Minutes Saved / Student', value: 18, suffix: ' min', color: 'text-[#35D8FF]' },
              { label: 'Live Serving Counters', value: counters.length, suffix: '', color: 'text-[#9166FF]' },
              {
                label: 'Real Student Reviews',
                value: reviews.length,
                suffix: '',
                color: 'text-amber-400',
              },
            ].map((stat, i) => (
              <div key={i} className="space-y-1">
                <div className={`font-display font-bold text-3xl sm:text-4xl ${stat.color}`}>
                  <AnimatedCounter
                    value={stat.value}
                    suffix={stat.suffix}
                  />
                </div>
                <div className="text-xs sm:text-sm text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-accent uppercase tracking-[0.18em] text-[#35D8FF]">
            How It Works
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-white mt-2">
            Order in Minutes, Pick Up Warm
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Browse & Customize',
              desc: 'Explore 8 categories of fresh Indian campus food with real-time availability.',
              icon: Smartphone,
              color: '#FF7138',
            },
            {
              step: '02',
              title: 'Instant Checkout',
              desc: 'Apply student promo codes, pick your counter, and confirm in demo mode.',
              icon: ShieldCheck,
              color: '#9166FF',
            },
            {
              step: '03',
              title: 'Track Digital Token',
              desc: 'Watch live kitchen status and dynamic ETA update without refreshing.',
              icon: Activity,
              color: '#35D8FF',
            },
            {
              step: '04',
              title: 'Scan & Enjoy',
              desc: 'Walk straight up when your token turns green. Zero waiting line.',
              icon: Flame,
              color: '#22C55E',
            },
          ].map((item) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <GlassCard tilt className="p-6 h-full relative overflow-hidden">
                <span
                  className="font-display font-bold text-5xl absolute -top-2 right-4 opacity-10"
                  style={{ color: item.color }}
                >
                  {item.step}
                </span>
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${item.color}22`, border: `1px solid ${item.color}55` }}
                >
                  <item.icon className="w-5 h-5" style={{ color: item.color }} />
                </div>
                <h3 className="font-display font-semibold text-lg text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-accent uppercase tracking-[0.18em] text-[#FF7138]">
              Categories
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-white mt-2">
              Browse by Craving
            </h2>
          </div>
          <Link
            to="/menu"
            className="text-sm font-accent font-medium text-[#35D8FF] hover:underline inline-flex items-center gap-1"
          >
            View full menu <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const Icon = meta.icon;
            const count = menu.filter((m) => m.category === cat).length;
            return (
              <Link key={cat} to={`/menu?category=${encodeURIComponent(cat)}`}>
                <GlassCard
                  tilt
                  className="p-5 h-full group border border-white/[0.08] hover:border-white/20 hover:bg-white/[0.04] transition-all"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center mb-3.5 transition-transform group-hover:scale-105"
                    style={{ background: `${meta.accent}18`, border: `1px solid ${meta.accent}35` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: meta.accent }} />
                  </div>
                  <div className="font-display font-semibold text-base text-white group-hover:text-[#FF7138] transition-colors">
                    {cat}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{meta.desc}</div>
                  <div
                    className="text-[11px] font-accent font-medium mt-3 text-slate-300 group-hover:text-white transition-colors"
                  >
                    {count} items →
                  </div>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED DISHES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-accent uppercase tracking-[0.2em] text-[#9166FF]">
              Campus Bestsellers
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mt-2">
              Featured Dishes
            </h2>
          </div>
          <MagneticButton variant="outline" size="sm" onClick={() => navigate('/menu')}>
            Explore All {menu.length} Dishes
            <ArrowRight className="w-3.5 h-3.5" />
          </MagneticButton>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* LIVE QUEUE 3D PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <GlassCard neon className="p-6 sm:p-8 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-xs font-accent text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Live Counter Map
              </div>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white leading-tight">
                See Every Counter Before You Walk Over
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Our interactive 3D canteen map mirrors live kitchen load across every pickup lane.
                Each glowing capsule represents a real active token in this demo session.
              </p>

              <div className="space-y-2.5">
                {counters.map((c) => {
                  const waiting = orders.filter(
                    (o) =>
                      o.counterId === c.id && o.status !== 'Completed' && o.status !== 'Rejected'
                  ).length;
                  return (
                    <div
                      key={c.id}
                      className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: c.color }}
                        />
                        <div>
                          <div className="text-sm font-semibold text-white">{c.name}</div>
                          <div className="text-[11px] text-slate-400">{c.specialty}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-display font-bold text-sm text-white">
                          {c.currentServingToken || '—'}
                        </div>
                        <div className="text-[11px] text-slate-400">{waiting} active</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <MagneticButton onClick={() => navigate('/queue')}>
                Open Live Queue Tracker
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </div>

            <div className="lg:col-span-7 h-[360px] sm:h-[420px]">
              <Queue3DScene counters={counters} orders={orders} />
            </div>
          </div>
        </GlassCard>
      </section>

      {/* WHY CHOOSE CANTEEN QUEUE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-accent uppercase tracking-[0.2em] text-[#FF7138]">
            Built For Speed
          </span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-white mt-2">
            Why Students & Staff Love Canteen Queue
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Timer,
              title: 'Predictive Wait Times',
              desc: 'Calculated live from active orders, dish prep complexity, and open counter capacity.',
              accent: '#FF7138',
            },
            {
              icon: Users,
              title: 'Balanced Multi-Counter Load',
              desc: 'Orders route directly to South Indian, Grill & Fusion, or Brew & Chill counters to cut bottlenecks.',
              accent: '#9166FF',
            },
            {
              icon: Clock,
              title: 'One-Tap Quick Reorder',
              desc: 'Reorder your daily chai & samosa combo in 2 seconds from the Student Dashboard.',
              accent: '#35D8FF',
            },
          ].map((f) => (
            <GlassCard key={f.title} tilt className="p-6">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: `${f.accent}20`, border: `1px solid ${f.accent}45` }}
              >
                <f.icon className="w-6 h-6" style={{ color: f.accent }} />
              </div>
              <h3 className="font-display font-semibold text-xl text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* CAMPUS FESTS & CARNIVAL EVENTS */}
      <section id="fests" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-accent uppercase tracking-[0.18em] text-[#FF7138]">
              Fests & Carnivals
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-white mt-2">
              Upcoming Campus Food Events
            </h2>
          </div>
          <MagneticButton variant="outline" size="sm" onClick={() => navigate('/fests')}>
            All Fests & Menus
            <ArrowRight className="w-3.5 h-3.5" />
          </MagneticButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEST_EVENTS.map((ev) => (
            <GlassCard key={ev.id} tilt neon className="overflow-hidden flex flex-col h-full">
              <div
                onClick={() => navigate(`/fests?event=${ev.id}`)}
                className="relative h-40 overflow-hidden cursor-pointer bg-[#0B0D16]"
              >
                <img
                  src={ev.bannerImage}
                  alt={ev.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10121B] via-[#10121B]/30 to-transparent" />
                <span
                  className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-accent font-semibold border backdrop-blur-md"
                  style={{
                    background: '#08090FCC',
                    borderColor: `${ev.accent}55`,
                    color: ev.accent,
                  }}
                >
                  <Ticket className="w-3 h-3" />
                  {ev.perk}
                </span>
                <span className="absolute bottom-2.5 right-3 px-2 py-0.5 rounded-md bg-black/60 text-[10px] font-medium text-slate-200 border border-white/10">
                  {ev.dishes.length} Dishes
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => navigate(`/fests?event=${ev.id}`)}
                    className="text-left font-display font-bold text-xl text-white hover:text-[#FF7138] transition-colors"
                  >
                    {ev.title}
                  </button>
                  <p className="text-sm text-slate-400 leading-relaxed">{ev.tagline}</p>
                  <div className="space-y-1.5 pt-2 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: ev.accent }} />
                      <span>
                        {ev.date} • {ev.hours}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span>{ev.location}</span>
                    </div>
                  </div>
                </div>
                <div className="pt-5 mt-5 border-t border-white/10 flex gap-2.5">
                  <MagneticButton
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate(`/fests?event=${ev.id}`)}
                  >
                    View Fest & Menu
                    <ArrowRight className="w-3.5 h-3.5" />
                  </MagneticButton>
                  <MagneticButton
                    variant="outline"
                    size="sm"
                    aria-label={`Set reminder for ${ev.title}`}
                    onClick={() => showToast(`Reminder set for ${ev.title}!`, 'success')}
                  >
                    <Bell className="w-3.5 h-3.5" />
                  </MagneticButton>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* REAL STUDENT REVIEWS & SUGGESTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-accent uppercase tracking-[0.18em] text-[#35D8FF]">
              Campus Voices
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.02em] text-white mt-2">
              Student Reviews & Suggestions
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              No fake testimonials or pre-filled ratings. Only real submitted feedback.
            </p>
          </div>
          <Link to="/reviews">
            <MagneticButton variant="outline" size="sm">
              Write a Review
              <ArrowRight className="w-3.5 h-3.5" />
            </MagneticButton>
          </Link>
        </div>

        {reviews.length === 0 ? (
          <GlassCard className="p-10 text-center space-y-4">
            <Star className="w-8 h-8 text-slate-600 mx-auto" />
            <div>
              <h3 className="font-display font-semibold text-xl text-white">
                No reviews submitted yet
              </h3>
              <p className="text-sm text-slate-400 mt-1 max-w-lg mx-auto">
                Be the first student to rate a dish or share a canteen suggestion.{' '}
                {suggestions.length > 0 && `${suggestions.length} suggestion(s) already posted.`}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <MagneticButton size="sm" onClick={() => navigate('/reviews')}>
                Leave First Review
              </MagneticButton>
              <MagneticButton variant="outline" size="sm" onClick={() => navigate('/reviews')}>
                Post a Suggestion
              </MagneticButton>
            </div>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((r) => (
              <GlassCard key={r.id} tilt className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                          }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">“{r.comment}”</p>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t border-white/10">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-accent font-bold text-sm text-white bg-[#FF7138]/20 border border-[#FF7138]/40">
                    {r.authorName
                      .split(/\s+/)
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">{r.authorName}</div>
                    <div className="text-xs text-slate-400">
                      {r.itemName || 'General Canteen'}
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </section>

      {/* FINAL CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <GlassCard
          className="p-8 sm:p-12 text-center relative overflow-hidden border border-white/10 bg-[#10121B]"
        >
          <h2 className="font-display font-bold text-3xl sm:text-5xl tracking-[-0.025em] text-white mb-4">
            Skip the Lunch Rush
          </h2>
          <p className="text-slate-300 max-w-xl mx-auto mb-8">
            Place a demo order right now, generate your digital token, and watch it move live across
            the Student, Queue, Staff, and Admin dashboards.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <MagneticButton size="lg" onClick={() => navigate('/menu')}>
              Order Now
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
            <MagneticButton variant="secondary" size="lg" onClick={() => navigate('/staff')}>
              Try Staff Console
            </MagneticButton>
          </div>
        </GlassCard>
      </section>
    </div>
  );
};
