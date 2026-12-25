import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Shield, Sparkles, UserCheck, Users } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GlassCard } from '../components/ui/GlassCard';
import { MagneticButton } from '../components/ui/MagneticButton';
import { Role } from '../types';

export const AuthPage: React.FC = () => {
  const { loginDemo, registerDemo } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('aarav.sharma@campus.edu');
  const [password, setPassword] = useState('demo1234');
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'forgot') {
      setResetSent(true);
      return;
    }
    if (mode === 'register') {
      registerDemo({ name, email, studentId, department });
      navigate('/dashboard');
      return;
    }
    loginDemo(email);
    navigate('/dashboard');
  };

  const quickLogin = (role: Role, demoEmail: string, target: string) => {
    loginDemo(demoEmail, role);
    navigate(target);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      {/* Left Intro */}
      <div className="lg:col-span-5 space-y-5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
          <AlertCircle className="w-3.5 h-3.5" />
          Demo Mode
        </div>
        <h1 className="font-display font-bold text-4xl text-white leading-tight">
          Access Your <span className="text-gradient">Canteen Queue</span> Workspace
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          No backend auth server is connected in this local environment. Use any quick role login
          below to explore the full Student, Staff, or Admin experience immediately.
        </p>

        <div className="space-y-2.5 pt-2">
          <button
            onClick={() => quickLogin('student', 'aarav.sharma@campus.edu', '/dashboard')}
            className="w-full glass rounded-xl p-3.5 border border-white/10 hover:border-[#FF7138]/60 flex items-center justify-between text-left transition-all"
          >
            <div className="flex items-center gap-3">
              <UserCheck className="w-5 h-5 text-[#FF7138]" />
              <div>
                <div className="text-sm font-semibold text-white">Continue as Demo Student</div>
                <div className="text-[11px] text-slate-400">Aarav Sharma • CS2024-084</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => quickLogin('staff', 'priya.staff@queuebit.edu', '/staff')}
            className="w-full glass rounded-xl p-3.5 border border-white/10 hover:border-[#9166FF]/60 flex items-center justify-between text-left transition-all"
          >
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-[#9166FF]" />
              <div>
                <div className="text-sm font-semibold text-white">Continue as Demo Staff</div>
                <div className="text-[11px] text-slate-400">Priya Nair • Counter Lead</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            onClick={() => quickLogin('admin', 'admin@queuebit.edu', '/admin')}
            className="w-full glass rounded-xl p-3.5 border border-white/10 hover:border-[#35D8FF]/60 flex items-center justify-between text-left transition-all"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-[#35D8FF]" />
              <div>
                <div className="text-sm font-semibold text-white">Continue as Demo Admin</div>
                <div className="text-[11px] text-slate-400">Dr. Vikram Mehta • Analytics</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Right Form */}
      <div className="lg:col-span-7">
        <GlassCard neon className="p-6 sm:p-8">
          <div className="flex gap-2 mb-6 p-1 rounded-xl bg-white/[0.04] border border-white/10">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Register' },
              { id: 'forgot', label: 'Reset Password' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setMode(t.id as typeof mode);
                  setResetSent(false);
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-accent font-semibold transition-all ${
                  mode === t.id ? 'bg-[#FF7138] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {mode === 'forgot' && resetSent ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <h2 className="font-display font-bold text-xl text-white">Demo Reset Link Sent</h2>
              <p className="text-xs text-slate-400">
                In a live deployment, a password reset link would be emailed to {email}.
              </p>
              <button
                onClick={() => setMode('login')}
                className="text-xs text-[#35D8FF] hover:underline"
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rohan Deshmukh"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1.5">Student ID</label>
                      <input
                        type="text"
                        required
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="CS2025-042"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1.5">Department</label>
                      <input
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="text-xs text-slate-400 block mb-1.5">Campus Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                />
              </div>

              {mode !== 'forgot' && (
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5">Password (Demo)</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-sm text-white focus:outline-none focus:border-[#FF7138]/60"
                  />
                </div>
              )}

              <MagneticButton type="submit" size="lg" className="w-full mt-2">
                <Sparkles className="w-4 h-4" />
                {mode === 'login'
                  ? 'Sign In (Demo)'
                  : mode === 'register'
                  ? 'Create Student Account'
                  : 'Send Reset Link'}
              </MagneticButton>
            </form>
          )}
        </GlassCard>
      </div>
    </div>
  );
};
