import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Search, 
  Tag, 
  User, 
  MapPin, 
  Clock, 
  CreditCard, 
  CheckCircle, 
  Printer, 
  X, 
  Inbox,
  AlertCircle,
  Receipt
} from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Filtering states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');

  // Selected booking for receipt modal
  const [activeReceipt, setActiveReceipt] = useState(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.getBookings();
        if (res.success) {
          setBookings(res.data);
        } else {
          setErrorMsg(res.message || 'Failed to load bookings.');
        }
      } catch (err) {
        console.error('Error fetching bookings', err);
        setErrorMsg('Failed to establish contact with scheduling core.');
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  // Filter Bookings
  const filteredBookings = bookings.filter(b => {
    const query = searchQuery.toLowerCase();
    
    const matchesSearch = 
      b.bookingId?.toLowerCase().includes(query) ||
      b.service?.toLowerCase().includes(query) ||
      b.extraDetails?.specialistName?.toLowerCase().includes(query) ||
      b.extraDetails?.venue?.toLowerCase().includes(query);

    // Categories are: Doctor, Gym, Salon, Classes, Event
    const matchesCategory = 
      selectedCategory === 'All' || 
      b.extraDetails?.category === selectedCategory ||
      (b.service && b.service.toLowerCase().includes(selectedCategory.toLowerCase()));

    const matchesDate = !selectedDate || b.bookingDate === selectedDate;

    return matchesSearch && matchesCategory && matchesDate;
  });

  const categories = ['All', 'Doctor', 'Gym', 'Salon', 'Classes', 'Event'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-4">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent uppercase">
          Scheduler Registry
        </h1>
        <p className="text-slate-400 text-sm md:text-base font-light">
          Your chronological database of booked quantum slots, payments, and receipt logs.
        </p>
      </div>

      {/* Filters Control Panel */}
      <div className="mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search bar */}
          <div className="md:col-span-7 relative">
            <Search size={18} className="absolute left-3.5 top-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search by Booking ID, service, specialist name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900/60 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 placeholder:text-slate-500"
            />
          </div>

          {/* Date Picker Filter */}
          <div className="md:col-span-5 relative">
            <Calendar size={18} className="absolute left-3.5 top-3.5 text-slate-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900/60 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300"
            />
          </div>
        </div>

        {/* Category Filter tabs */}
        <div className="flex flex-wrap gap-2.5 pb-2 border-b border-white/5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 border ${
                selectedCategory === cat
                  ? 'bg-cyber-blue text-black border-cyber-blue hover:shadow-neon-blue'
                  : 'bg-white/5 text-slate-400 border-white/5 hover:text-white hover:bg-white/10'
              }`}
            >
              {cat}s
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="relative w-12 h-12 border-2 border-cyber-blue/30 border-t-cyber-blue rounded-full animate-spin" />
        </div>
      ) : errorMsg ? (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      ) : filteredBookings.length === 0 ? (
        <GlassCard className="p-16 text-center text-slate-500 text-sm font-light" hoverGlow={false}>
          <Inbox size={32} className="mx-auto text-slate-600 mb-3" />
          No booking entries found matching the specified parameters.
        </GlassCard>
      ) : (
        /* History Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBookings.map((b, i) => (
            <GlassCard 
              key={b._id}
              delay={i * 0.05}
              className="border-white/5 hover:border-cyber-blue/30 flex flex-col justify-between"
            >
              <div>
                {/* Top header: ID & Status */}
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-white/5">
                  <span className="font-mono text-cyber-blue text-xs font-bold tracking-widest">{b.bookingId || 'BK-MOCK'}</span>
                  <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded bg-cyber-green/10 text-cyber-green border border-cyber-green/20">
                    {b.status || 'Confirmed'}
                  </span>
                </div>

                {/* Service Title */}
                <h3 className="text-base font-bold text-white mb-3 leading-snug">{b.service}</h3>

                {/* Details */}
                <div className="space-y-2 text-xs text-slate-400 mb-5">
                  <div className="flex items-center gap-2">
                    <User size={13} className="text-slate-500" />
                    <span>Specialist: <strong className="text-slate-200">{b.extraDetails?.specialistName || 'Staff'}</strong></span>
                  </div>
                  {b.extraDetails?.venue && (
                    <div className="flex items-center gap-2">
                      <MapPin size={13} className="text-slate-500" />
                      <span className="truncate" title={b.extraDetails.venue}>Venue: <strong className="text-slate-200">{b.extraDetails.venue}</strong></span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar size={13} className="text-slate-500" />
                    <span>Date: <strong className="text-slate-200">{b.bookingDate}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={13} className="text-slate-500" />
                    <span>Slot Time: <strong className="text-slate-200">{b.slot}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCard size={13} className="text-slate-500" />
                    <span>Paid via: <strong className="text-slate-200 uppercase">{b.paymentMethod || 'WALLET'}</strong></span>
                  </div>
                </div>
              </div>

              {/* Action: View Receipt */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-between mt-auto">
                <span className="text-sm font-black text-cyber-green">₹{b.price.toFixed(2)}</span>
                <button
                  onClick={() => setActiveReceipt(b)}
                  className="flex items-center gap-1 px-3.5 py-1.5 rounded bg-white/5 border border-white/5 text-slate-300 font-bold text-xs hover:bg-white/10 hover:text-white transition-all"
                >
                  <Receipt size={12} /> View Receipt
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Invoice Modal Overlay */}
      <AnimatePresence>
        {activeReceipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg relative"
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveReceipt(null)}
                className="absolute -top-12 right-0 p-2 rounded-full bg-white/5 text-slate-400 hover:text-white border border-white/10 transition-all"
              >
                <X size={18} />
              </button>

              <GlassCard className="p-6 md:p-8 border-cyber-green/20 overflow-hidden" hoverGlow={false}>
                <div className="text-center mb-6">
                  <div className="inline-flex p-3 rounded-full bg-cyber-green/10 border border-cyber-green/20 text-cyber-green mb-3">
                    <CheckCircle size={28} />
                  </div>
                  <h3 className="text-lg font-bold text-white uppercase">Receipt Confirmed</h3>
                  <p className="text-[10px] text-slate-500 font-light mt-0.5">Database status sync: CONFIRMED</p>
                </div>

                {/* Printable receipt ticket visual */}
                <div className="p-5 rounded-lg bg-slate-950 border border-white/15 relative overflow-hidden font-mono text-xs mb-6">
                  {/* side ticket notches */}
                  <div className="absolute top-1/2 -left-3 -translate-y-1/2 w-6 h-6 bg-slate-900 border border-white/15 rounded-full" />
                  <div className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 bg-slate-900 border border-white/15 rounded-full" />

                  <div className="flex justify-between border-b border-dashed border-white/20 pb-3 mb-3">
                    <div>
                      <p className="text-[9px] text-slate-600 uppercase tracking-wider">Invoice Receipt</p>
                      <h4 className="text-xs font-bold text-white tracking-widest">BOOKO STELLAR</h4>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-slate-600 uppercase tracking-wider">Booking ID</p>
                      <p className="text-xs font-bold text-cyber-blue tracking-widest">{activeReceipt.bookingId || 'BK-XXXXXX'}</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-slate-300">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Service:</span>
                      <span className="font-bold text-white text-right max-w-[200px] truncate">{activeReceipt.service}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Specialist:</span>
                      <span className="font-bold text-cyber-purple">{activeReceipt.extraDetails?.specialistName || 'Staff'}</span>
                    </div>
                    {activeReceipt.extraDetails?.venue && (
                      <div className="flex justify-between">
                        <span className="text-slate-600">Venue:</span>
                        <span className="font-bold text-white text-right max-w-[200px] truncate">{activeReceipt.extraDetails.venue}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-slate-600">Date:</span>
                      <span className="font-bold text-white">{activeReceipt.bookingDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Time Block:</span>
                      <span className="font-bold text-white">{activeReceipt.slot}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Payment:</span>
                      <span className="font-bold text-white uppercase">{activeReceipt.paymentMethod || 'WALLET'}</span>
                    </div>

                    <div className="border-t border-dashed border-white/20 pt-3 mt-3 flex justify-between items-end">
                      <span className="text-slate-500 font-bold">Total Charged:</span>
                      <span className="text-base font-black text-cyber-green">₹{activeReceipt.price.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Print button */}
                <button
                  onClick={handlePrint}
                  className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-300 font-bold hover:bg-white/10 hover:text-white transition-all text-xs"
                >
                  <Printer size={15} /> Print Ticket Invoice
                </button>
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
