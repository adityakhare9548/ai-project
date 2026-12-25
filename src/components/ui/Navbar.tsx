import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  UtensilsCrossed,
  X,
  Activity,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { getAvatarGradient, getInitials, useStore } from '../../context/StoreContext';
import ElectricBorder from '../three/ElectricBorder';

export const Navbar: React.FC = () => {
  const {
    user,
    cartSummary,
    setCartDrawerOpen,
    notifications,
    markAllNotificationsRead,
    logout,
    getQueueMetrics,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const metrics = getQueueMetrics();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/menu', label: 'Menu' },
    { to: '/queue', label: 'Live Queue' },
    { to: '/fests', label: 'Fests' },
    { to: '/dashboard', label: 'Student' },
    { to: '/staff', label: 'Staff' },
    { to: '/admin', label: 'Admin' },
    { to: '/rewards', label: 'Rewards' },
    { to: '/reviews', label: 'Reviews' },
  ];

  const isLinkActive = (_to: string, routerActive: boolean) => routerActive;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-white/10 bg-[#08090F]/85 backdrop-blur-xl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF7138] via-[#9166FF] to-[#35D8FF] p-[1.5px] shadow-glow-orange">
              <div className="w-full h-full rounded-[10px] bg-[#0B0D16] flex items-center justify-center">
                <UtensilsCrossed className="w-4 h-4 text-[#FF7138] group-hover:rotate-12 transition-transform" />
              </div>
            </div>
            <div>
              <div className="font-display font-bold text-lg tracking-tight leading-none text-white">
                CANTEEN <span className="text-[#FF7138]">QUEUE</span>
              </div>
              <div className="text-[9px] uppercase tracking-[0.22em] text-slate-400 mt-0.5">
                Smart Campus
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5" aria-label="Main navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className="inline-flex shrink-0"
              >
                {({ isActive }) =>
                  isLinkActive(link.to, isActive) ? (
                    <ElectricBorder
                      color="#FF7138"
                      glowColor="#FFB088"
                      speed={1.05}
                      chaos={0.4}
                      spread={0.38}
                      strands={2}
                      thickness={1.1}
                      glow={0.55}
                      intensity={0.85}
                      arcs={0.7}
                      borderRadius={8}
                      cursorRadius={70}
                    >
                      <span className="inline-flex items-center px-2 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium text-white bg-[#FF7138]/15 whitespace-nowrap transition-colors">
                        {link.label}
                      </span>
                    </ElectricBorder>
                  ) : (
                    <span className="inline-flex items-center px-2 xl:px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium text-slate-300 hover:text-white bg-[#0B0D16]/60 border border-[#FF7138]/30 hover:border-[#FF7138]/75 hover:bg-[#FF7138]/10 hover:shadow-[0_0_12px_rgba(255,113,56,0.22)] whitespace-nowrap transition-all">
                      {link.label}
                    </span>
                  )
                }
              </NavLink>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* Live serving pill */}
            <Link
              to="/queue"
              className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-accent font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Serving {metrics.currentServingToken}
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-xl glass flex items-center justify-center text-slate-200 hover:text-white hover:border-white/20 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#FF7138] text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    className="absolute right-0 mt-2 w-80 glass-strong rounded-2xl border border-white/10 shadow-2xl overflow-hidden z-50"
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                      <span className="font-accent font-semibold text-sm text-white">
                        Notifications
                      </span>
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-xs text-[#35D8FF] hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
                      {notifications.slice(0, 6).map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-xs ${n.read ? 'opacity-65' : 'bg-white/[0.03]'}`}
                        >
                          <div className="font-semibold text-white flex items-center justify-between">
                            <span>{n.title}</span>
                            {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-[#FF7138]" />}
                          </div>
                          <p className="text-slate-400 mt-1 leading-relaxed">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Cart Button */}
            <button
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open cart"
              className="relative inline-flex items-center gap-2 px-3 h-9 rounded-xl bg-[#FF7138]/15 border border-[#FF7138]/40 text-white hover:bg-[#FF7138]/25 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-[#FF7138]" />
              <span className="text-xs font-accent font-semibold">{cartSummary.count}</span>
            </button>

            {/* Auth / User Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setProfileOpen((v) => !v);
                    setNotifOpen(false);
                  }}
                  className="inline-flex items-center gap-2 pl-1.5 pr-2.5 h-9 rounded-xl glass hover:border-white/20 transition-colors"
                >
                  <div
                    key={user.id + user.name}
                    className={`w-6 h-6 rounded-lg bg-gradient-to-br ${getAvatarGradient(
                      user.email + user.name
                    )} text-[11px] font-bold text-white flex items-center justify-center transition-all`}
                  >
                    {getInitials(user.name)}
                  </div>
                  <span className="hidden sm:inline text-xs font-medium text-white max-w-[90px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      className="absolute right-0 mt-2 w-56 glass-strong rounded-2xl border border-white/10 shadow-2xl p-2 z-50"
                    >
                      <div className="px-3 py-2 border-b border-white/10 mb-1">
                        <div className="text-sm font-semibold text-white truncate">{user.name}</div>
                        <div className="text-[11px] text-[#35D8FF] capitalize flex items-center gap-1 mt-0.5">
                          <Sparkles className="w-3 h-3" /> {user.role} (Demo)
                        </div>
                      </div>
                      <Link
                        to="/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-white/10"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-[#FF7138]" />
                        Student Dashboard
                      </Link>
                      <Link
                        to="/staff"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-white/10"
                      >
                        <Activity className="w-3.5 h-3.5 text-[#9166FF]" />
                        Staff Panel
                      </Link>
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-white/10"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#35D8FF]" />
                        Admin Analytics
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-200 hover:bg-white/10"
                      >
                        <UserIcon className="w-3.5 h-3.5 text-slate-300" />
                        Profile & Orders
                      </Link>
                      <button
                        onClick={() => {
                          setProfileOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/auth"
                className="px-4 py-2 rounded-xl bg-[#FF7138] text-xs font-accent font-semibold text-white hover:bg-[#ff814d] transition-colors shrink-0"
              >
                Sign In
              </Link>
            )}

            {/* Mobile Toggle */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="lg:hidden w-9 h-9 rounded-xl glass flex items-center justify-center text-white"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-white/10 bg-[#0A0C14]"
          >
            <div className="px-4 py-4 flex flex-col gap-1.5">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-4 py-2.5 rounded-xl text-sm font-medium ${
                      isLinkActive(link.to, isActive)
                        ? 'bg-[#FF7138]/15 text-[#FF7138] border border-[#FF7138]/30'
                        : 'text-slate-300 hover:bg-white/5'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Link
                to="/cart"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-white/5"
              >
                Cart & Checkout ({cartSummary.count})
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
