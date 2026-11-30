import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { User, Mail, Lock, Phone, Building2, MapPin, AlertCircle } from 'lucide-react';

export default function RegisterPage({ setActivePage }) {
  const { register } = useAuth();
  const { addToast } = useNotification();
  
  const [role, setRole] = useState('donor'); // 'donor' or 'collector'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  
  // Collector Specific Fields
  const [address, setAddress] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      role,
      name,
      email,
      password,
      phone,
    };

    if (role === 'collector' && address) {
      payload.address = address;
    }

    try {
      await register(payload);
      addToast('Registration successful! Welcome to ReWeave.', 'success');
      setActivePage('dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-sage-200">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-charcoal">Join ReWeave</h2>
          <p className="mt-1 text-xs text-sage-700">Choose your role: donate textile waste or collect &amp; recover materials</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 mt-6 p-1 bg-warmbg rounded-xl border border-sage-200">
          <button
            type="button"
            onClick={() => setRole('donor')}
            className={`py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${
              role === 'donor'
                ? 'bg-forest-800 text-white shadow-sm'
                : 'text-sage-800 hover:text-charcoal'
            }`}
          >
            Textile Donor
          </button>
          <button
            type="button"
            onClick={() => setRole('collector')}
            className={`py-2 text-xs md:text-sm font-bold rounded-lg transition-all ${
              role === 'collector'
                ? 'bg-forest-800 text-white shadow-sm'
                : 'text-sage-800 hover:text-charcoal'
            }`}
          >
            Material Collector
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">
                {role === 'collector' ? 'Collector / Operator Name' : 'Full Name'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maya Lin"
                  className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">Phone Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-sage-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
                />
              </div>
            </div>
          </div>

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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          {/* Collector Optional Fields */}
          {role === 'collector' && (
            <div className="pt-3 border-t border-sage-100 space-y-4">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">Operations Hub / Coverage Area</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-sage-500 absolute left-3 top-3" />
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Depot location or operational collection area"
                    className="w-full pl-9 pr-3 py-2 text-xs md:text-sm rounded-xl border border-sage-300 focus:outline-none focus:ring-2 focus:ring-forest-800"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="p-3 rounded-xl bg-warmbg text-[11px] text-sage-600 leading-snug">
            Streamlined for 2 roles: <strong>Donors</strong> register textile waste and view community outcomes; <strong>Collectors</strong> handle pickup verification, classification, and circular recovery.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs md:text-sm shadow-sm transition-all disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-sage-700">
          Already registered?{' '}
          <button
            onClick={() => setActivePage('login')}
            className="text-forest-800 font-bold hover:underline"
          >
            Sign In Here
          </button>
        </div>
      </div>
    </div>
  );
}
