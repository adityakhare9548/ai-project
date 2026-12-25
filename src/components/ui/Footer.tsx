import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Phone, UtensilsCrossed } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="relative border-t border-white/10 bg-[#06070C] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF7138] via-[#9166FF] to-[#35D8FF] p-[1.5px]">
                <div className="w-full h-full rounded-[10px] bg-[#08090F] flex items-center justify-center">
                  <UtensilsCrossed className="w-4 h-4 text-[#FF7138]" />
                </div>
              </div>
              <div>
                <div className="font-display font-bold text-lg text-white leading-none">
                  CANTEEN <span className="text-[#FF7138]">QUEUE</span>
                </div>
                <div className="text-[9px] uppercase tracking-[0.22em] text-slate-400">
                  Smart Campus Canteen
                </div>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Zero waiting lines. Smart digital tokens. Real-time campus kitchen synchronization
              designed for the next generation of students.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-slate-300">
              <span className="w-2 h-2 rounded-full bg-[#35D8FF] animate-pulse" />
              Demo Mode • Local Persistent Data
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-accent font-semibold text-white text-sm mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {[
                { label: 'Food Menu', to: '/menu' },
                { label: 'Fests & Carnivals', to: '/fests' },
                { label: 'Live Queue Tracker', to: '/queue' },
                { label: 'Student Dashboard', to: '/dashboard' },
                { label: 'Reviews & Suggestions', to: '/reviews' },
                { label: 'Campus Rewards', to: '/rewards' },
                { label: 'Cart & Checkout', to: '/cart' },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="hover:text-[#FF7138] transition-colors inline-flex items-center gap-1"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Operations */}
          <div>
            <h4 className="font-accent font-semibold text-white text-sm mb-4">Operations</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {[
                { label: 'Staff Control Panel', to: '/staff' },
                { label: 'Admin Analytics', to: '/admin' },
                { label: 'Profile & Orders', to: '/profile' },
                { label: 'Demo Sign In', to: '/auth' },
              ].map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="hover:text-[#9166FF] transition-colors inline-flex items-center gap-1"
                  >
                    {l.label}
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Campus Hub */}
          <div>
            <h4 className="font-accent font-semibold text-white text-sm mb-4">Campus Hub</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF7138] shrink-0 mt-0.5" />
                <Link to="/reviews" className="hover:text-white transition-colors">
                  Central Food Court, Block B, Ground Floor
                </Link>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#35D8FF] shrink-0" />
                <a href="tel:+912055508192" className="hover:text-white transition-colors">
                  +91 20 5550 8192
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#9166FF] shrink-0" />
                <a
                  href="mailto:hello@queuebit.campus.edu"
                  className="hover:text-white transition-colors"
                >
                  hello@queuebit.campus.edu
                </a>
              </li>
            </ul>
            <p className="text-xs text-slate-500 mt-4">Open Daily: 7:30 AM – 8:30 PM</p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>© 2026 Canteen Queue. All rights reserved.</span>
          <span>Payments & authentication run in labelled local demo mode.</span>
        </div>
      </div>
    </footer>
  );
};
