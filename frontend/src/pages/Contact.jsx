import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MapPin, Mail, Phone, CheckCircle, AlertCircle } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function Contact() {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Name is required.';
    if (!formData.email.trim()) {
      errs.email = 'Email is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!formData.subject.trim()) errs.subject = 'Subject is required.';
    if (!formData.message.trim()) errs.message = 'Message is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess(false);
    
    if (!validate()) return;
    
    setLoading(true);
    // Simulate submission delay
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
        <h1 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
          Contact Terminal
        </h1>
        <p className="text-slate-400 text-sm md:text-base font-light">
          Reach out to our operations team. We respond within a single gravity cycle.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Contact Info */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <GlassCard className="p-8 h-full flex flex-col justify-between border-cyber-blue/15" hoverGlow={false}>
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-white mb-2">Booko Command Base</h3>
              <p className="text-slate-400 text-xs font-light leading-relaxed">
                Connect directly with our network engineers for enterprise level booking APIs and pricing integration nodes.
              </p>

              <div className="space-y-6">
                <div className="flex gap-4 items-center">
                  <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-cyber-blue">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-semibold">Location</p>
                    <p className="text-sm font-semibold text-white">Saravanampetti, Coimbatore, India</p>
                  </div>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-cyber-purple">
                    <Mail size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-semibold">Email Link</p>
                    <p className="text-sm font-semibold text-white hover:text-cyber-purple transition-colors cursor-pointer">booko.support@gmail.com</p>
                  </div>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-cyber-blue">
                    <Phone size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-semibold">Hotline</p>
                    <p className="text-sm font-semibold text-white">+91 98765 43210</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/5 pt-6 mt-8">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest block mb-1">Operational status</span>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyber-green animate-ping" />
                <span className="text-xs text-cyber-green font-bold uppercase tracking-wider">All Systems Operational</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right: Contact Form */}
        <div className="lg:col-span-7">
          <GlassCard className="p-6 md:p-8 h-full" hoverGlow={false}>
            <form onSubmit={handleSubmit} className="space-y-5 flex flex-col h-full justify-between">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Your Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={`w-full px-4 py-2.5 rounded-lg bg-slate-900 border text-sm text-white focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 ${
                        errors.name ? 'border-red-500' : 'border-white/10'
                      }`}
                    />
                    {errors.name && <p className="text-[11px] text-red-400 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Your Email</label>
                    <input
                      type="text"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`w-full px-4 py-2.5 rounded-lg bg-slate-900 border text-sm text-white focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 ${
                        errors.email ? 'border-red-500' : 'border-white/10'
                      }`}
                    />
                    {errors.email && <p className="text-[11px] text-red-400 mt-1">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Subject</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-lg bg-slate-900 border text-sm text-white focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 ${
                      errors.subject ? 'border-red-500' : 'border-white/10'
                    }`}
                  />
                  {errors.subject && <p className="text-[11px] text-red-400 mt-1">{errors.subject}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Message Content</label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-lg bg-slate-900 border text-sm text-white focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 resize-none ${
                      errors.message ? 'border-red-500' : 'border-white/10'
                    }`}
                  />
                  {errors.message && <p className="text-[11px] text-red-400 mt-1">{errors.message}</p>}
                </div>
              </div>

              <div className="pt-4 space-y-4">
                <AnimatePresence>
                  {success && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -5 }}
                      className="p-3.5 rounded bg-cyber-green/10 border border-cyber-green/20 text-cyber-green text-xs flex items-center gap-2.5"
                    >
                      <CheckCircle size={14} className="flex-shrink-0" />
                      <span>Transmission successful! We have received your query.</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyber-blue to-cyber-purple text-black font-bold text-center text-xs hover:shadow-neon-hover transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
                >
                  {loading ? 'Transmitting Signal...' : 'Transmit Message'} <Send size={14} />
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
