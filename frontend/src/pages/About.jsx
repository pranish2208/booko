import React from 'react';
import { motion } from 'framer-motion';
import { Award, Zap, TrendingUp, DollarSign, Activity } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function About() {
  const problems = [
    { title: 'Empty Time Slots', desc: 'Unused slots represent lost capacity that can never be recovered or resold.' },
    { title: 'Static Pricing', desc: 'Fixed rates fail to capture peak-time consumer willingness or off-peak incentives.' },
    { title: 'Poor Booking Systems', desc: 'Traditional schedulers lack real-time reactivity and validation check guards.' }
  ];

  const multipliers = [
    { level: 'Low', count: '0 bookings', factor: '0.85x base', color: 'text-cyber-blue' },
    { level: 'Normal', count: '1 booking', factor: '1.00x base', color: 'text-slate-300' },
    { level: 'Moderate', count: '2 bookings', factor: '1.25x base', color: 'text-cyber-violet' },
    { level: 'High', count: '3 bookings', factor: '1.50x base', color: 'text-cyber-purple' },
    { level: 'Peak', count: '4+ bookings', factor: '1.80x base', color: 'text-cyber-pink' }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Intro */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
          About Booko System
        </h1>
        <p className="text-slate-400 text-sm md:text-base font-light max-w-xl mx-auto">
          An automated capacity-balancing scheduling platform built to redefine slot bookings and optimize service revenue.
        </p>
      </div>

      {/* Problem & Solution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <TrendingUp size={20} className="text-cyber-purple" />
            The Business Problem
          </h2>
          <p className="text-slate-400 text-sm font-light leading-relaxed">
            Service providers suffer from inconsistent demand. Peak times are over-crowded, leading to user friction, while off-peak hours remain empty, resulting in wasted operational overheads.
          </p>
          <div className="space-y-3">
            {problems.map((p, i) => (
              <div key={i} className="flex gap-3 items-start">
                <span className="w-1.5 h-1.5 rounded-full bg-cyber-purple mt-2 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-semibold text-white">{p.title}</h4>
                  <p className="text-xs text-slate-500 font-light mt-0.5">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <GlassCard className="p-8 border-cyber-blue/15" hoverGlow={false}>
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Zap size={20} className="text-cyber-blue" />
            The Solution
          </h2>
          <p className="text-slate-300 text-sm font-light leading-relaxed mb-6">
            Booko integrates a **Dynamic Pricing Engine** that evaluates slot occupancy counts live. As demand drops, rates drop to attract bookings. When slots fill, rates scale dynamically to protect margins.
          </p>
          <div className="p-4 rounded-lg bg-cyber-blue/5 border border-cyber-blue/10 flex items-center gap-3">
            <Activity className="text-cyber-blue" size={20} />
            <p className="text-[11px] text-cyber-blue font-semibold">
              Prices calculate dynamically based on bookings occupancy index + insurance + maintenance.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Pricing Details Breakdown */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2">
            <DollarSign size={20} className="text-cyber-blue" />
            Dynamic Surge Curve
          </h2>
          <p className="text-xs text-slate-500 font-light mt-1">
            Pricing is calculated programmatically at slot selection checkout using the formula:
          </p>
          <div className="my-4 inline-block px-4 py-2 rounded-lg bg-white/5 border border-white/10 font-mono text-xs md:text-sm text-cyber-blue font-bold">
            Final Price = (Base Price * Demand Factor) + Insurance + Maintenance Fee
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {multipliers.map((m, i) => (
            <GlassCard key={i} delay={i * 0.08} className="p-4 text-center flex flex-col justify-between" hoverGlow={true}>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Surge Level</span>
                <h4 className={`text-base font-black ${m.color} my-1`}>{m.level}</h4>
              </div>
              <div className="border-t border-white/5 pt-3 mt-3">
                <p className="text-xs text-slate-300 font-medium">{m.count}</p>
                <p className="text-[11px] text-slate-500 font-light mt-0.5">{m.factor}</p>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}
