import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, RotateCcw, Save } from 'lucide-react';
import { getAvatarGradient, getInitials, useStore } from '../context/StoreContext';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';
import { FoodCard } from '../components/ui/FoodCard';

export const ProfilePage: React.FC = () => {
  const { user, orders, menu, favourites, updateProfile, reorder, logout } = useStore();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [phone, setPhone] = useState(user?.phone || '');

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <GlassCard className="p-10">
          <h1 className="font-display font-bold text-2xl text-white">You are signed out</h1>
          <p className="text-sm text-slate-400 mt-2 mb-6">
            Sign in with a demo account to manage your profile and order history.
          </p>
          <Link to="/auth">
            <MagneticButton>Go to Sign In</MagneticButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const favDishes = menu.filter((m) => favourites.includes(m.id));
  const myOrders = orders.filter((o) => o.userId === user.id || orders.indexOf(o) < 4);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, department, phone });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            key={user.id + user.name}
            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${getAvatarGradient(
              user.email + user.name
            )} flex items-center justify-center font-display font-bold text-2xl text-white shadow-lg transition-all`}
          >
            {getInitials(user.name)}
          </div>
          <div>
            <h1 className="font-display font-bold text-3xl text-white">{user.name}</h1>
            <p className="text-sm text-slate-400">
              {user.email} • <span className="capitalize text-[#35D8FF]">{user.role}</span>
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs font-semibold text-rose-300 hover:bg-rose-500 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Edit Profile */}
        <GlassCard neon className="lg:col-span-5 p-6">
          <h2 className="font-display font-bold text-lg text-white mb-4">Profile Settings</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 block mb-1.5">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1.5">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1.5">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white"
              />
            </div>
            <MagneticButton type="submit" size="sm">
              <Save className="w-3.5 h-3.5" /> Save Changes
            </MagneticButton>
          </form>

          {/* Notification Prefs */}
          <div className="mt-6 pt-5 border-t border-white/10 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Bell className="w-4 h-4 text-[#35D8FF]" /> Notification Preferences
            </div>
            {[
              { key: 'orderUpdates', label: 'Order status updates' },
              { key: 'queueReminders', label: 'Queue position reminders' },
              { key: 'promoAlerts', label: 'Campus discount alerts' },
            ].map((pref) => {
              const checked = user.prefs[pref.key as keyof typeof user.prefs];
              return (
                <label
                  key={pref.key}
                  className="flex items-center justify-between text-xs text-slate-300 cursor-pointer"
                >
                  <span>{pref.label}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      updateProfile({
                        prefs: { ...user.prefs, [pref.key]: e.target.checked },
                      })
                    }
                    className="accent-[#FF7138] w-4 h-4"
                  />
                </label>
              );
            })}
          </div>
        </GlassCard>

        {/* Order History */}
        <GlassCard className="lg:col-span-7 p-6">
          <h2 className="font-display font-bold text-lg text-white mb-4">Order History</h2>
          <div className="space-y-3">
            {myOrders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white/[0.03] border border-white/5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-white">{ord.tokenNumber}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#35D8FF]/15 text-[#35D8FF]">
                      {ord.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-sm text-white">₹{ord.total.toFixed(2)}</span>
                  <button
                    onClick={() => reorder(ord.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FF7138]/15 border border-[#FF7138]/40 text-xs font-semibold text-[#FF7138] hover:bg-[#FF7138] hover:text-white transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" /> Reorder
                  </button>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Saved Favourites */}
      {favDishes.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-2xl text-white mb-4">Saved Favourites</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {favDishes.map((item) => (
              <FoodCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
