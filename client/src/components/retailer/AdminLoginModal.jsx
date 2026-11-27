import React, { useState } from 'react';
import { Lock, ShieldCheck, ArrowRight, X, AlertCircle, Key, UserCheck, Sparkles } from 'lucide-react';
import { api } from '../../api';

export default function AdminLoginModal({
  isOpen,
  onClose,
  onLoginSuccess
}) {
  const [email, setEmail] = useState('admin@omniretail.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleQuickFill = () => {
    setEmail('admin@omniretail.com');
    setPassword('admin123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.login(email, password);
      if (res.success && res.token) {
        localStorage.setItem('omni_admin_token', res.token);
        localStorage.setItem('omni_admin_user', JSON.stringify(res.user));
        onLoginSuccess(res.user);
        onClose();
      } else {
        setError(res.error || 'Authentication rejected. Check credentials.');
      }
    } catch (err) {
      setError('Connection failure communicating with authentication service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200/90 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Background */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 text-indigo-300 flex items-center justify-center mb-3 shadow-inner">
            <Lock className="w-6 h-6" />
          </div>

          <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-500/20 px-2.5 py-0.5 rounded-full border border-indigo-400/30 inline-block mb-1.5">
            Security Checkpoint
          </span>
          <h2 className="text-xl font-black tracking-tight text-white">
            Logistics & Tracking Control
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Access restricted to authorized retail managers and shipment dispatchers.
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Demo Credentials Pill */}
          <div className="bg-amber-50/80 border border-amber-200/80 p-3 rounded-2xl flex items-center justify-between gap-2">
            <div className="text-[11px] text-amber-900">
              <span className="font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Demo Credentials Pre-configured
              </span>
              <span className="text-[10px] text-amber-700 block">
                admin@omniretail.com / admin123
              </span>
            </div>
            <button
              type="button"
              onClick={handleQuickFill}
              className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold rounded-lg cursor-pointer transition-colors shrink-0 shadow-xs"
            >
              Auto Fill
            </button>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Admin Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@omniretail.com"
              className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none font-medium text-slate-900"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Access Passcode</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none font-medium text-slate-900 font-mono"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !email || !password}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md shadow-indigo-600/30 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
            >
              <Key className="w-3.5 h-3.5" />
              <span>{loading ? 'Authenticating...' : 'Authenticate & Enter'}</span>
            </button>
          </div>

          <div className="pt-2 text-center">
            <span className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-500" />
              Role-Based Access Control • 256-Bit Encrypted Session
            </span>
          </div>

        </form>
      </div>
    </div>
  );
}
