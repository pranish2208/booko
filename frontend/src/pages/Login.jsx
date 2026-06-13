import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Mail, ChevronRight, AlertCircle, Terminal } from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';

export default function Login({ onAuthSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.login(email, password);
      if (res.success && res.data?.user) {
        if (onAuthSuccess) {
          onAuthSuccess(res.data.user);
        }
        navigate('/services');
      } else {
        setErrorMsg(res.message || 'Login failed. Please verify credentials.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'System connectivity issue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-16 px-4">
      <GlassCard className="p-8 border-cyber-blue/10 relative overflow-hidden" glowColor="blue" hoverGlow={false}>
        {/* Ambient background accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyber-blue/5 rounded-full filter blur-2xl pointer-events-none" />

        {/* Title / Terminal icon */}
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-xl bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue mb-4">
            <Terminal size={24} />
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-wider">Access Terminal</h2>
          <p className="text-xs text-slate-400 font-light mt-1">Authenticate credentials to access scheduling core.</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email input */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="email"
                required
                placeholder="e.g. cosmo@stellar.io"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 placeholder:text-slate-600"
              />
            </div>
          </div>

          {/* Password input */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
              Security Key
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 placeholder:text-slate-600"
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
            className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-cyber-blue text-black font-extrabold text-sm hover:shadow-neon-blue transition-all duration-300 disabled:opacity-50 mt-6"
          >
            {loading ? 'Authenticating...' : 'Secure Login'} <ChevronRight size={16} />
          </button>
        </form>

        {/* Footer links */}
        <div className="text-center mt-6 pt-6 border-t border-white/5 text-xs text-slate-400 font-light">
          <span>New navigator? </span>
          <Link to="/register" className="text-cyber-purple font-bold hover:underline transition-all">
            Register Account
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
