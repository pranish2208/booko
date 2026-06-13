import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, User, ChevronRight, AlertCircle, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';

export default function Register({ onAuthSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name || !email || !password) {
      setErrorMsg('All fields are required.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password key must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.register(name, email, password);
      if (res.success && res.data?.user) {
        if (onAuthSuccess) {
          onAuthSuccess(res.data.user);
        }
        navigate('/services');
      } else {
        setErrorMsg(res.message || 'Registration failed. Try a different email.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'System connectivity issue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4">
      <GlassCard className="p-8 border-cyber-purple/10 relative overflow-hidden" glowColor="purple" hoverGlow={false}>
        {/* Ambient background accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyber-purple/5 rounded-full filter blur-2xl pointer-events-none" />

        {/* Title */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-xl bg-cyber-purple/10 border border-cyber-purple/20 text-cyber-purple mb-4">
            <Sparkles size={24} />
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-wider">Initialize User</h2>
          <p className="text-xs text-slate-400 font-light mt-1">Register credentials to initialize your account. Starting wallet balance will be ₹0.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name input */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User size={16} className="absolute left-3.5 top-3 text-slate-500" />
              <input
                type="text"
                required
                placeholder="e.g. Cosmo Navigator"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-purple/60 transition-all duration-300 placeholder:text-slate-600"
              />
            </div>
          </div>

          {/* Email input */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3 text-slate-500" />
              <input
                type="email"
                required
                placeholder="e.g. cosmo@stellar.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-purple/60 transition-all duration-300 placeholder:text-slate-600"
              />
            </div>
          </div>

          {/* Password input */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
              Security Key (Min 6 chars)
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3 text-slate-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-purple/60 transition-all duration-300 placeholder:text-slate-600"
              />
            </div>
          </div>

          {/* Confirm Password input */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
              Confirm Security Key
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3 text-slate-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-purple/60 transition-all duration-300 placeholder:text-slate-600"
              />
            </div>
          </div>

          {/* Error notifications */}
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs flex items-start gap-2"
            >
              <AlertCircle size={15} className="flex-shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-cyber-purple text-black font-extrabold text-sm hover:shadow-neon-purple transition-all duration-300 disabled:opacity-50 mt-6"
          >
            {loading ? 'Initializing Core...' : 'Provision Account'} <ChevronRight size={16} />
          </button>
        </form>

        {/* Footer links */}
        <div className="text-center mt-6 pt-6 border-t border-white/5 text-xs text-slate-400 font-light">
          <span>Already registered? </span>
          <Link to="/login" className="text-cyber-blue font-bold hover:underline transition-all">
            Access Login
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
