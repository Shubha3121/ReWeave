import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Lock, Mail, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';

export default function LoginPage({ setActivePage }) {
  const { login, quickLogin, demoAccounts } = useAuth();
  const { addToast } = useNotification();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      addToast('Welcome back to ReWeave!', 'success');
      setActivePage('dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (key) => {
    setLoading(true);
    setError('');
    try {
      await quickLogin(key);
      addToast('Signed in via Demo Account!', 'success');
      setActivePage('dashboard');
    } catch (err) {
      setError(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-sage-200">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-charcoal">Sign in to ReWeave</h2>
          <p className="mt-1 text-xs text-sage-700">Access your role-specific dashboard and activities</p>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs md:text-sm shadow-sm transition-all disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* 1-Click Demo Accounts for Evaluation */}
        <div className="mt-8 pt-6 border-t border-sage-100">
          <div className="flex items-center gap-1.5 text-xs font-bold text-forest-900 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Demo 1-Click Evaluation Accounts
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <button
              onClick={() => handleQuickLogin('donor')}
              className="p-3 rounded-xl bg-warmbg hover:bg-forest-50 text-left border border-sage-200 hover:border-forest-400 transition-all group"
            >
              <div className="font-bold text-charcoal group-hover:text-forest-900">Textile Donor</div>
              <div className="text-[10px] text-sage-600 truncate mt-0.5">donor@reweave.org</div>
              <div className="text-[9px] font-semibold text-forest-700 mt-1 uppercase tracking-wider">Sophia Vance</div>
            </button>
            <button
              onClick={() => handleQuickLogin('collector')}
              className="p-3 rounded-xl bg-warmbg hover:bg-forest-50 text-left border border-sage-200 hover:border-forest-400 transition-all group"
            >
              <div className="font-bold text-charcoal group-hover:text-forest-900">Material Collector</div>
              <div className="text-[10px] text-sage-600 truncate mt-0.5">collector@reweave.org</div>
              <div className="text-[9px] font-semibold text-blue-700 mt-1 uppercase tracking-wider">Marcus Sterling</div>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-sage-700">
          Don't have an account yet?{' '}
          <button
            onClick={() => setActivePage('register')}
            className="text-forest-800 font-bold hover:underline"
          >
            Register Here
          </button>
        </div>
      </div>
    </div>
  );
}
