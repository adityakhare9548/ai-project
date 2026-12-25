import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Copy, Sparkles, Tag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MagneticButton } from './MagneticButton';

const BANNER_KEY = 'canteen_queue_banner_dismissed_v1';
const POPUP_KEY = 'canteen_queue_offer_popup_seen_v1';

export const DealsAnnouncement: React.FC = () => {
  const { showToast, applyPromoCode } = useStore();
  const navigate = useNavigate();

  const [showBanner, setShowBanner] = useState(() => {
    try {
      return localStorage.getItem(BANNER_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [showPopup, setShowPopup] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(POPUP_KEY) === '1') return;
    } catch {
      // ignore storage errors
    }
    const timer = window.setTimeout(() => {
      setShowPopup(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showPopup) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissPopup();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showPopup]);

  const dismissBanner = () => {
    setShowBanner(false);
    try {
      localStorage.setItem(BANNER_KEY, '1');
    } catch {
      // ignore
    }
  };

  const dismissPopup = () => {
    setShowPopup(false);
    try {
      localStorage.setItem(POPUP_KEY, '1');
    } catch {
      // ignore
    }
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // fallback silently
    }
    const result = applyPromoCode(code);
    if (!result.ok) {
      showToast(`Code ${code} copied — ${result.message}`, 'info');
    }
  };

  return (
    <>
      {/* Slim Dismissible Top Deals Banner */}
      <AnimatePresence>
        {showBanner && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="relative z-[55] border-b border-[#FF7138]/30 bg-gradient-to-r from-[#FF7138]/20 via-[#10121B] to-[#9166FF]/20"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5 font-accent font-semibold text-[#FF7138]">
                <Tag className="w-3.5 h-3.5" />
                FEST DEAL
              </span>
              <span className="text-slate-200">
                Get <strong className="text-white">20% OFF</strong> orders above ₹120 during the
                Winter Food Carnival with code{' '}
                <button
                  type="button"
                  onClick={() => copyCode('CAMPUS20')}
                  className="inline-flex items-center gap-1 font-mono font-bold text-[#FF7138] hover:underline"
                >
                  CAMPUS20
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </span>
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="text-[#35D8FF] font-semibold hover:underline"
              >
                Order now →
              </button>
              <button
                type="button"
                onClick={dismissBanner}
                aria-label="Dismiss deal banner"
                className="ml-1 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* One-Time Opening Offer Popup */}
      <AnimatePresence>
        {showPopup && (
          <div
            className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
            onClick={dismissPopup}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl border border-[#FF7138]/40 bg-[#10121B] p-6 sm:p-7 shadow-2xl overflow-hidden"
            >
              <div className="pointer-events-none absolute -top-20 -right-20 w-48 h-48 rounded-full bg-[#FF7138]/20 blur-3xl" />

              <button
                type="button"
                onClick={dismissPopup}
                aria-label="Close offer popup"
                className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative space-y-4">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FF7138]/15 border border-[#FF7138]/35 text-[11px] font-accent font-semibold text-[#FF7138]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Today’s Special Deal
                </div>

                <div>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-white leading-tight">
                    20% Off + Express Pickup
                  </h2>
                  <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                    Celebrate the <strong className="text-white">Winter Food Carnival</strong> with
                    today’s chef specials. Apply this code on your next tray over ₹120.
                  </p>
                </div>

                <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.04] border border-dashed border-[#FF7138]/50">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-slate-400">
                      Promo Code
                    </div>
                    <div className="font-mono font-bold text-lg text-[#FF7138]">CAMPUS20</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode('CAMPUS20')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF7138]/15 text-xs font-accent font-semibold text-[#FF7138] hover:bg-[#FF7138] hover:text-white transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <MagneticButton
                    className="flex-1"
                    onClick={() => {
                      dismissPopup();
                      navigate('/menu');
                    }}
                  >
                    View Today’s Specials
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                  <MagneticButton variant="outline" onClick={dismissPopup}>
                    Maybe Later
                  </MagneticButton>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
