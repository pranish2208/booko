import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet as WalletIcon, CreditCard, RefreshCw, CheckCircle, AlertCircle, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';

export default function Wallet() {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [amount, setAmount] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cvv, setCvv] = useState('');
  const [expiry, setExpiry] = useState('');

  // Local inline validation error states
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchWallet = async () => {
    setLoading(true);
    try {
      const res = await api.getWallet();
      if (res.success && res.data) {
        setBalance(res.data.balance);
        setTransactions(res.data.transactions);
      }
    } catch (err) {
      console.error('Error fetching wallet status', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  // Format card number with spaces (XXXX XXXX XXXX XXXX)
  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
  };

  // Format Expiry as MM/YY
  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setExpiry(value);
  };

  // Format CVV (max 3 digits)
  const handleCvvChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 3);
    setCvv(value);
  };

  const validateForm = () => {
    const formErrors = {};
    
    // Amount checks
    const numAmount = Number(amount);
    if (!amount) {
      formErrors.amount = 'Top-up amount is required.';
    } else if (isNaN(numAmount)) {
      formErrors.amount = 'Please enter a valid number.';
    } else if (numAmount < 100) {
      formErrors.amount = 'Minimum top-up is ₹100.';
    } else if (numAmount > 10000) {
      formErrors.amount = 'Maximum top-up is ₹10,000.';
    }

    // Card Number checks
    const rawCard = cardNumber.replace(/\s+/g, '');
    if (!rawCard) {
      formErrors.cardNumber = 'Card number is required.';
    } else if (!/^\d{16}$/.test(rawCard)) {
      formErrors.cardNumber = 'Card number must be exactly 16 digits.';
    }

    // Expiry checks
    if (!expiry) {
      formErrors.expiry = 'Expiry date is required.';
    } else if (!/^(0[1-9]|1[0-2])\/[0-9]{2}$/.test(expiry)) {
      formErrors.expiry = 'Must be in MM/YY format.';
    } else {
      const [month, year] = expiry.split('/').map(v => parseInt(v, 10));
      const currentYearShort = parseInt(new Date().getFullYear().toString().slice(-2), 10);
      const currentMonth = new Date().getMonth() + 1;
      if (year < currentYearShort || (year === currentYearShort && month < currentMonth)) {
        formErrors.expiry = 'This card is expired.';
      }
    }

    // CVV checks
    if (!cvv) {
      formErrors.cvv = 'CVV is required.';
    } else if (!/^\d{3}$/.test(cvv)) {
      formErrors.cvv = 'CVV must be exactly 3 digits.';
    }

    setErrors(formErrors);
    return Object.keys(formErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const rawCard = cardNumber.replace(/\s/g, '');
      const res = await api.addMoney(amount, rawCard, cvv, expiry);
      
      if (res.success) {
        setSuccessMessage(res.message || 'Balance topped up successfully!');
        setAmount('');
        setCardNumber('');
        setCvv('');
        setExpiry('');
        
        // Refresh local data
        setBalance(res.data.balance);
        setTransactions(res.data.transactions);
      } else {
        setServerError(res.message || 'Error processing transaction.');
      }
    } catch (err) {
      setServerError(err.message || 'Connection failed during payment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
          Stellar Wallet
        </h1>
        <p className="text-slate-400 text-sm md:text-base font-light">
          Manage your balance credits. Deductions occur securely upon booking confirmations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Balance Info & Card Form */}
        <div className="lg:col-span-5 space-y-6">
          {/* Balance Display */}
          <GlassCard className="p-8 border-cyber-blue/20 relative overflow-hidden" hoverGlow={false}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-cyber-blue/10 to-transparent rounded-bl-full pointer-events-none" />
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-lg bg-cyber-blue/15 text-cyber-blue">
                <WalletIcon size={24} />
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Available Credits</span>
                <span className="text-xs text-cyber-blue font-bold">Secure Escrow Linked</span>
              </div>
            </div>

            {loading ? (
              <div className="h-10 w-24 bg-slate-800 animate-pulse rounded" />
            ) : (
              <h2 className="text-4xl md:text-5xl font-black text-white text-glow-blue tracking-tight">
                ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </h2>
            )}
          </GlassCard>

          {/* Top-up Form */}
          <GlassCard className="p-6 md:p-8" hoverGlow={false}>
            <div className="flex items-center gap-2.5 mb-6 border-b border-white/5 pb-4">
              <CreditCard className="text-cyber-purple" size={20} />
              <h3 className="text-lg font-bold text-white">Add Funds</h3>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Amount */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Amount (₹100 - ₹10,000)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-500 font-bold text-sm">₹</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    className={`w-full pl-7 pr-4 py-2.5 rounded-lg bg-slate-900 border text-sm text-white focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 ${
                      errors.amount ? 'border-red-500' : 'border-white/10'
                    }`}
                  />
                </div>
                {errors.amount && <p className="text-[11px] text-red-400 mt-1">{errors.amount}</p>}
              </div>

              {/* Card Number */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="0000 0000 0000 0000"
                  className={`w-full px-4 py-2.5 rounded-lg bg-slate-900 border text-sm text-white focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 ${
                    errors.cardNumber ? 'border-red-500' : 'border-white/10'
                  }`}
                />
                {errors.cardNumber && <p className="text-[11px] text-red-400 mt-1">{errors.cardNumber}</p>}
              </div>

              {/* Expiry & CVV */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Expiry Date
                  </label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={handleExpiryChange}
                    placeholder="MM/YY"
                    className={`w-full px-4 py-2.5 rounded-lg bg-slate-900 border text-sm text-white focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 ${
                      errors.expiry ? 'border-red-500' : 'border-white/10'
                    }`}
                  />
                  {errors.expiry && <p className="text-[11px] text-red-400 mt-1">{errors.expiry}</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    CVV
                  </label>
                  <input
                    type="password"
                    value={cvv}
                    onChange={handleCvvChange}
                    placeholder="•••"
                    className={`w-full px-4 py-2.5 rounded-lg bg-slate-900 border text-sm text-white focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 ${
                      errors.cvv ? 'border-red-500' : 'border-white/10'
                    }`}
                  />
                  {errors.cvv && <p className="text-[11px] text-red-400 mt-1">{errors.cvv}</p>}
                </div>
              </div>

              {/* Feedback Alerts */}
              <AnimatePresence mode="wait">
                {serverError && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="p-3.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-start gap-2.5"
                  >
                    <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <span>{serverError}</span>
                  </motion.div>
                )}

                {successMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="p-3.5 rounded bg-cyber-green/10 border border-cyber-green/20 text-cyber-green text-xs flex items-start gap-2.5"
                  >
                    <CheckCircle size={14} className="flex-shrink-0 mt-0.5" />
                    <span>{successMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Top-up Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyber-blue to-cyber-purple text-black font-bold text-center text-xs hover:shadow-neon-hover transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {submitting ? 'Verifying Card...' : 'Confirm Load'}
              </button>
            </form>
          </GlassCard>
        </div>

        {/* Right Side: Transaction History */}
        <div className="lg:col-span-7">
          <GlassCard className="p-6 md:p-8 min-h-[460px] flex flex-col" hoverGlow={false}>
            <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
              <h3 className="text-lg font-bold text-white">Transaction Logs</h3>
              <button
                onClick={fetchWallet}
                className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                title="Refresh Ledger"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>

            {loading && transactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center my-auto py-12 space-y-2">
                <div className="w-8 h-8 border-2 border-cyber-blue/30 border-t-cyber-blue rounded-full animate-spin" />
                <span className="text-xs text-slate-500">Retrieving secure logs...</span>
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center text-slate-500 text-sm font-light my-auto py-12">
                Wallet transaction ledger is empty. Topped up amounts and bookings deductions appear here.
              </div>
            ) : (
              <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
                {transactions.map((t) => {
                  const isTopup = t.type === 'TOPUP';
                  return (
                    <div
                      key={t._id}
                      className="p-3.5 rounded-xl border border-white/5 bg-slate-900/50 hover:bg-slate-900 flex items-center justify-between transition-colors duration-200"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          isTopup ? 'bg-cyber-green/10 text-cyber-green' : 'bg-cyber-purple/10 text-cyber-purple'
                        }`}>
                          {isTopup ? <ArrowUpRight size={16} /> : <ArrowDownLeft size={16} />}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white leading-normal">{t.description}</p>
                          <p className="text-[10px] text-slate-500 font-light mt-0.5">
                            {new Date(t.timestamp).toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className={`text-right font-black tracking-tight text-sm ${
                        isTopup ? 'text-cyber-green text-glow-green' : 'text-cyber-purple'
                      }`}>
                        {isTopup ? '+' : '-'}₹{t.amount.toFixed(2)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
