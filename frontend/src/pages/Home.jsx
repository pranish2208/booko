import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 15 }
    }
  };

  const stats = [
    { value: '+42%', label: 'Revenue Growth', desc: 'Observed through real-time dynamic rates surge.' },
    { value: '98%', label: 'Slot Utilization', desc: 'Off-peak discounts fill empty appointment times.' },
    { value: '< 2.4s', label: 'Surge Response', desc: 'Pricing adjusts immediately when a booking arrives.' }
  ];

  const plans = [
    {
      name: 'Basic',
      tagline: 'Get Started',
      price: '₹0',
      period: '/ month',
      borderClass: 'border-cyber-blue/20',
      glowClass: 'hover:shadow-neon-blue',
      badgeClass: 'bg-cyber-blue/10 border-cyber-blue/20 text-cyber-blue',
      btnClass: 'bg-white/5 border border-white/10 text-white hover:bg-white/10',
      popular: false,
      features: [
        '5 bookings per month',
        'Standard time slots',
        'Wallet top-up support',
        'Basic booking history',
        'Email confirmations',
      ],
      locked: [
        'Priority surge access',
        'Coupon codes',
        'Advanced analytics',
      ]
    },
    {
      name: 'Mind',
      tagline: 'Most Popular',
      price: '₹499',
      period: '/ month',
      borderClass: 'border-cyber-purple/40',
      glowClass: 'shadow-neon-purple',
      badgeClass: 'bg-cyber-purple/15 border-cyber-purple/30 text-cyber-purple',
      btnClass: 'bg-cyber-purple text-black font-extrabold hover:shadow-neon-purple',
      popular: true,
      features: [
        '25 bookings per month',
        'Priority time slots',
        'Wallet + UPI payments',
        'Full booking history',
        'Coupon codes (STELLAR20)',
        'Demand surge alerts',
        'Cancel & reschedule',
      ],
      locked: [
        'Dedicated account manager',
      ]
    },
    {
      name: 'Premium',
      tagline: 'Enterprise Grade',
      price: '₹1,299',
      period: '/ month',
      borderClass: 'border-pink-500/30',
      glowClass: 'hover:shadow-[0_0_30px_rgba(255,0,128,0.25)]',
      badgeClass: 'bg-pink-500/10 border-pink-500/20 text-pink-400',
      btnClass: 'bg-gradient-to-r from-cyber-purple to-pink-500 text-black font-extrabold hover:shadow-neon-hover',
      popular: false,
      features: [
        'Unlimited bookings',
        'VIP first-access slots',
        'All payment methods',
        'Advanced analytics dashboard',
        'All coupon codes (WELCOME50)',
        'Peak-demand priority queue',
        'Dedicated account manager',
        'Custom booking reminders',
        '24/7 priority support',
      ],
      locked: []
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col items-center">
      {/* Hero Section */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full text-center space-y-8 py-16 md:py-24"
      >
        <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue text-xs font-semibold uppercase tracking-wider">
          <Zap size={12} /> Live Dynamic Surge Algorithm v2.4 Active
        </motion.div>

        <motion.h1 
          variants={itemVariants} 
          className="text-4xl md:text-7xl font-extrabold tracking-tight"
        >
          Maximize Revenue.<br />
          <span className="bg-gradient-to-r from-cyber-blue via-cyber-purple to-pink-500 bg-clip-text text-transparent text-glow-blue">
            Defy Gravity Pricing.
          </span>
        </motion.h1>

        <motion.p 
          variants={itemVariants} 
          className="max-w-2xl mx-auto text-base md:text-lg text-slate-400 font-light leading-relaxed"
        >
          Booko is a futuristic booking system that automatically balances pricing based on time, slot demand, and occupancy. Zero static slots, maximum business profit.
        </motion.p>

        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link 
            to="/services" 
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyber-blue to-cyber-purple text-black font-bold text-center flex items-center justify-center gap-2 hover:shadow-neon-hover transition-all duration-300 transform hover:-translate-y-0.5"
          >
            Launch Scheduler <ArrowRight size={18} />
          </Link>
          <Link 
            to="/wallet" 
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-white/10 bg-white/5 text-white font-semibold text-center hover:bg-white/10 transition-all duration-300"
          >
            Access Wallet
          </Link>
        </motion.div>
      </motion.div>



      {/* Stats Counter Section */}
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 my-16">
        {stats.map((stat, i) => (
          <GlassCard key={i} glowColor={i % 2 === 0 ? 'blue' : 'purple'} delay={i * 0.1}>
            <div className="text-center md:text-left space-y-2">
              <h2 className="text-4xl md:text-5xl font-black text-white bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                {stat.value}
              </h2>
              <h4 className="text-sm font-bold tracking-wider text-cyber-blue uppercase">
                {stat.label}
              </h4>
              <p className="text-xs text-slate-400 font-light">
                {stat.desc}
              </p>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Pricing Plans Section */}
      <div className="w-full my-16">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyber-purple/10 border border-cyber-purple/20 text-cyber-purple text-xs font-semibold uppercase tracking-wider mb-5">
            <Zap size={12} /> Subscription Tiers
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent mb-4">
            Choose Your Plan
          </h2>
          <p className="text-slate-400 text-sm md:text-base font-light max-w-xl mx-auto">
            Unlock the full power of Booko Stellar's dynamic booking engine. Scale from free access to enterprise-grade priority queuing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch pb-4">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15, type: 'spring', stiffness: 100 }}
              className={`relative glass-panel rounded-2xl border ${plan.borderClass} p-8 flex flex-col transition-all duration-300 ${plan.glowClass} ${plan.popular ? 'ring-1 ring-cyber-purple/40 scale-[1.03] z-10' : ''}`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full bg-gradient-to-r from-cyber-purple to-pink-500 text-black font-extrabold text-[11px] uppercase tracking-widest shadow-neon-purple whitespace-nowrap">
                  ⭐ Most Popular
                </div>
              )}

              {/* Plan Header */}
              <div className="mb-6">
                <div className={`inline-flex px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-widest mb-3 ${plan.badgeClass}`}>
                  {plan.tagline}
                </div>
                <h3 className="text-2xl font-black text-white mb-1">{plan.name}</h3>
                <div className="flex items-end gap-1 mt-2">
                  <span className="text-4xl font-black text-white">{plan.price}</span>
                  <span className="text-slate-500 text-sm pb-1 ml-1">{plan.period}</span>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-white/5 mb-6" />

              {/* Features List */}
              <ul className="space-y-2.5 flex-grow mb-8">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-start gap-2.5 text-sm text-slate-200">
                    <span className="mt-0.5 flex-shrink-0 w-4 h-4 rounded-full bg-cyber-green/15 border border-cyber-green/30 flex items-center justify-center">
                      <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                        <path d="M1 4L3 6L7 2" stroke="#00ff9f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    <span className="font-light leading-tight">{feature}</span>
                  </li>
                ))}
                {plan.locked.map((feature, j) => (
                  <li key={`locked-${j}`} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <span className="mt-0.5 flex-shrink-0 w-4 h-4 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                      <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                        <path d="M1 3H7" stroke="#444" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                    </span>
                    <span className="font-light leading-tight line-through">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Link
                to="/register"
                className={`w-full py-3 rounded-xl text-sm text-center font-bold transition-all duration-300 block ${plan.btnClass}`}
              >
                {plan.name === 'Basic' ? 'Start for Free' : plan.name === 'Mind' ? 'Upgrade to Mind' : 'Go Premium'}
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Coupon hint */}
        <div className="mt-10 text-center p-4 rounded-xl bg-white/3 border border-white/5">
          <p className="text-xs text-slate-500 font-light">
            🎟️ Use coupon <span className="font-bold text-cyber-blue">STELLAR20</span> on Mind or{' '}
            <span className="font-bold text-cyber-purple">WELCOME50</span> on Premium at checkout for exclusive discounts.
          </p>
        </div>
      </div>
    </div>
  );
}
