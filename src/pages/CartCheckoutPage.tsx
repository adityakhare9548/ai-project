import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Wallet,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PROMO_CODES } from '../data/seed';
import { Order, PaymentMethod } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';

export const CartCheckoutPage: React.FC = () => {
  const {
    user,
    cart,
    menu,
    counters,
    cartSummary,
    updateCartQuantity,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
    placeOrder,
  } = useStore();
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [studentName, setStudentName] = useState(user?.name || '');
  const [studentId, setStudentId] = useState(user?.studentId || '');
  const [counterId, setCounterId] = useState(counters[0]?.id || 'c1');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI (Demo)');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const handleApplyPromo = (code?: string) => {
    const res = applyPromoCode(code ?? promoInput);
    setPromoMsg({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!studentName.trim() || !studentId.trim()) {
      setError('Please enter both your name and student ID to generate your token.');
      return;
    }
    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    const order = placeOrder({
      studentName,
      studentId,
      counterId,
      paymentMethod,
      notes,
    });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    const counter = counters.find((c) => c.id === confirmedOrder.counterId);
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <GlassCard neon className="p-8 sm:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
          </div>
          <span className="text-xs font-accent uppercase tracking-[0.2em] text-emerald-400">
            Demo Order Confirmed
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-2">
            Your Token is Ready!
          </h1>
          <div className="my-7 p-6 rounded-2xl bg-gradient-to-br from-[#FF7138]/15 via-[#10121B] to-[#9166FF]/15 border border-white/15">
            <div className="text-xs uppercase tracking-widest text-slate-400">Digital Token</div>
            <div className="font-display font-bold text-5xl sm:text-6xl text-gradient mt-1">
              {confirmedOrder.tokenNumber}
            </div>
            <div className="text-xs text-slate-300 mt-3">
              Pickup at <span className="text-white font-semibold">{counter?.name}</span> • Est.
              wait <span className="text-[#35D8FF] font-semibold">~{confirmedOrder.estimatedMinutes} min</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 mb-6">
            Total Paid (Demo): <span className="text-white font-semibold">₹{confirmedOrder.total.toFixed(2)}</span> via {confirmedOrder.paymentMethod}. No real money was charged.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <MagneticButton onClick={() => navigate(`/queue?token=${confirmedOrder.tokenNumber}`)}>
              Track Live Queue
              <ArrowRight className="w-4 h-4" />
            </MagneticButton>
            <MagneticButton variant="outline" onClick={() => navigate('/menu')}>
              Order More
            </MagneticButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-accent uppercase tracking-[0.2em] text-[#FF7138]">
          Fast Checkout
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">
          Tray & Checkout
        </h1>
        <p className="text-xs text-amber-300/90 mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25">
          <AlertCircle className="w-3.5 h-3.5" />
          Demo Mode: No real payment gateway is connected. Checkout generates a real local digital token.
        </p>
      </div>

      {cart.length === 0 ? (
        <GlassCard className="p-14 text-center">
          <ShoppingBag className="w-12 h-12 text-slate-500 mx-auto mb-4" />
          <h2 className="font-display font-semibold text-2xl text-white">Your tray is empty</h2>
          <p className="text-sm text-slate-400 mt-1 mb-6">
            Add delicious campus dishes to generate a queue token.
          </p>
          <Link to="/menu">
            <MagneticButton>
              Explore Menu <ArrowRight className="w-4 h-4" />
            </MagneticButton>
          </Link>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Cart Items + Promo */}
          <div className="lg:col-span-7 space-y-5">
            <GlassCard className="p-5 sm:p-6 space-y-4">
              <h2 className="font-display font-semibold text-lg text-white">
                Order Items ({cartSummary.count})
              </h2>
              {cart.map((entry) => {
                const item = menu.find((m) => m.id === entry.itemId);
                if (!item) return null;
                return (
                  <div
                    key={entry.itemId}
                    className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.03] border border-white/5"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-semibold text-white truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {item.category} • {item.prepTime} min
                      </div>
                      <div className="font-semibold text-sm text-[#FF7138] mt-1">
                        ₹{item.price * entry.quantity}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateCartQuantity(item.id, entry.quantity - 1)}
                        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-white">
                        {entry.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item.id, entry.quantity + 1)}
                        className="w-8 h-8 rounded-lg bg-[#FF7138] hover:brightness-110 flex items-center justify-center text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-slate-500 hover:text-rose-400"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </GlassCard>

            {/* Promo Codes */}
            <GlassCard className="p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-3">
                <Tag className="w-4 h-4 text-[#35D8FF]" />
                <h3 className="font-accent font-semibold text-sm text-white">Apply Promo Code</h3>
              </div>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. CAMPUS20)"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#35D8FF]/60"
                />
                <button
                  type="button"
                  onClick={() => handleApplyPromo()}
                  className="px-4 py-2.5 rounded-xl bg-[#35D8FF]/20 border border-[#35D8FF]/40 text-[#35D8FF] text-xs font-accent font-semibold hover:bg-[#35D8FF]/30"
                >
                  Apply
                </button>
              </div>
              {promoMsg && (
                <p
                  className={`text-xs mb-3 ${
                    promoMsg.ok ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {promoMsg.text}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {PROMO_CODES.map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => handleApplyPromo(p.code)}
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-dashed border-white/20 text-[11px] text-slate-300 hover:border-[#FF7138] hover:text-white transition-colors"
                  >
                    <span className="font-bold text-[#FF7138]">{p.code}</span> • {p.label} (min ₹
                    {p.minOrder})
                  </button>
                ))}
              </div>
              {cartSummary.appliedPromo && (
                <div className="mt-3 flex items-center justify-between text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">
                  <span>Active: {cartSummary.appliedPromo.code}</span>
                  <button onClick={removePromoCode} className="underline">
                    Remove
                  </button>
                </div>
              )}
            </GlassCard>
          </div>

          {/* Right: Checkout Form */}
          <form onSubmit={handleCheckout} className="lg:col-span-5 space-y-5">
            <GlassCard neon className="p-5 sm:p-6 space-y-4">
              <h2 className="font-display font-semibold text-lg text-white">Pickup Details</h2>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Student Name</label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Student / Roll ID</label>
                <input
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. CS2024-084"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Select Pickup Counter</label>
                <div className="space-y-2">
                  {counters.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setCounterId(c.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                        counterId === c.id
                          ? 'bg-[#FF7138]/15 border-[#FF7138]/60 text-white'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold">{c.name}</div>
                        <div className="text-[11px] text-slate-400">{c.specialty}</div>
                      </div>
                      <span className="text-[10px] font-accent font-semibold px-2 py-0.5 rounded-full bg-white/10">
                        {c.status}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Payment Method (Demo)</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['UPI (Demo)', 'Cash at Counter (Demo)'] as PaymentMethod[]).map((method) => {
                    const Icon = method.startsWith('UPI') ? CreditCard : Wallet;
                    return (
                      <button
                        type="button"
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`flex flex-col items-start gap-1.5 p-3 rounded-xl border text-xs font-medium transition-all ${
                          paymentMethod === method
                            ? 'bg-[#9166FF]/20 border-[#9166FF]/60 text-white'
                            : 'bg-white/[0.03] border-white/10 text-slate-300'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-[#9166FF]" />
                        <span>{method}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Order Notes (optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special kitchen instructions?"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                />
              </div>

              {/* Price Breakdown */}
              <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span>
                  <span className="text-white">₹{cartSummary.subtotal.toFixed(2)}</span>
                </div>
                {cartSummary.discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Promo Discount</span>
                    <span>−₹{cartSummary.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400">
                  <span>GST (5%)</span>
                  <span className="text-white">₹{cartSummary.gst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-display font-bold text-white pt-2 border-t border-white/10">
                  <span>Grand Total</span>
                  <span>₹{cartSummary.total.toFixed(2)}</span>
                </div>
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <MagneticButton type="submit" size="lg" className="w-full">
                Confirm Demo Order & Get Token
                <ArrowRight className="w-4 h-4" />
              </MagneticButton>
            </GlassCard>
          </form>
        </div>
      )}
    </div>
  );
};
