import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  Info, 
  Sparkles, 
  Receipt, 
  Wallet, 
  Smartphone, 
  CreditCard, 
  ChevronLeft, 
  ChevronRight, 
  Printer, 
  User, 
  MapPin,
  TrendingUp,
  Star,
  Share2,
  Mail,
  Phone
} from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';

export default function Booking() {
  const [searchParams] = useSearchParams();
  const serviceParam = searchParams.get('service') || 'doctor-priya';

  // Navigation Steps: 1 = Setup, 2 = Payment, 3 = Confirmation
  const [currentStep, setCurrentStep] = useState(1);

  // Form selections
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(serviceParam);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0] // Today YYYY-MM-DD
  );
  const [selectedSlot, setSelectedSlot] = useState('');

  // Payment method selection
  const [paymentMethod, setPaymentMethod] = useState('WALLET');
  
  // Custom Payment Form Fields
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paymentErrors, setPaymentErrors] = useState({});
  const [showShareToast, setShowShareToast] = useState(false);

  // Coupon state variables
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Pricing calculations
  const [pricing, setPricing] = useState(null);
  const [priceLoading, setPriceLoading] = useState(false);

  // User wallet escrow credits
  const [walletBalance, setWalletBalance] = useState(0);

  // Action status
  const [successBooking, setSuccessBooking] = useState(null); // stores booking receipt
  const [errorMsg, setErrorMsg] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  // User bookings list (to dynamically block occupied slots)
  const [myBookings, setMyBookings] = useState([]);

  // Fetch initial dataset
  useEffect(() => {
    const initData = async () => {
      try {
        const servicesRes = await api.getServices();
        if (servicesRes.success) {
          setServices(servicesRes.data);
          
          // Find if the query parameter service exists in services list
          const found = servicesRes.data.find(s => s.id === serviceParam);
          const initialService = found ? found.id : servicesRes.data[0].id;
          setSelectedService(initialService);
          
          // Set initial slot
          const initialSlot = found ? found.slots[0] : servicesRes.data[0].slots[0];
          setSelectedSlot(initialSlot);
        }

        const walletRes = await api.getWallet();
        if (walletRes.success) setWalletBalance(walletRes.data.balance);

        const bookingsRes = await api.getBookings();
        if (bookingsRes.success) setMyBookings(bookingsRes.data);
      } catch (err) {
        console.error('Error loading initial details', err);
      }
    };
    initData();
  }, [serviceParam]);

  // Recalculate dynamic pricing when parameters change
  useEffect(() => {
    const getPrice = async () => {
      if (!selectedService || !selectedDate || !selectedSlot) return;
      setPriceLoading(true);
      try {
        const res = await api.getDynamicPrice(selectedService, selectedDate, selectedSlot);
        if (res.success) {
          setPricing(res.data);
          // Reset coupon states when selection details change
          setCouponInput('');
          setAppliedCoupon('');
          setCouponError('');
          setCouponSuccess('');
        }
      } catch (err) {
        console.error('Error calculating price', err);
      } finally {
        setPriceLoading(false);
      }
    };
    getPrice();
  }, [selectedService, selectedDate, selectedSlot]);

  // Handle service drop down switch
  const handleServiceChange = (e) => {
    const serviceId = e.target.value;
    setSelectedService(serviceId);
    const found = services.find(s => s.id === serviceId);
    if (found && found.slots.length > 0) {
      setSelectedSlot(found.slots[0]);
    }
  };

  // Get active service configuration object
  const activeServiceObj = services.find(s => s.id === selectedService) || null;

  // Calculate pricing with optional coupon discount
  const getCalculatedPrices = () => {
    if (!pricing) return { dynamicBasePrice: 0, discount: 0, discountedBasePrice: 0, serviceFee: 30, gst: 0, finalPrice: 0 };
    const dynamicBasePrice = pricing.dynamicBasePrice;
    let discount = 0;
    if (appliedCoupon === 'STELLAR20') {
      discount = Math.round(dynamicBasePrice * 0.20);
    } else if (appliedCoupon === 'WELCOME50') {
      discount = Math.round(dynamicBasePrice * 0.50);
    }
    const discountedBasePrice = Math.max(0, dynamicBasePrice - discount);
    const serviceFee = pricing.serviceFee;
    const gst = Math.round(discountedBasePrice * 0.18);
    const finalPrice = discountedBasePrice + serviceFee + gst;
    return {
      dynamicBasePrice,
      discount,
      discountedBasePrice,
      serviceFee,
      gst,
      finalPrice
    };
  };

  const calculated = getCalculatedPrices();

  const handleApplyCoupon = () => {
    setCouponError('');
    setCouponSuccess('');
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    if (code === 'STELLAR20') {
      setAppliedCoupon('STELLAR20');
      setCouponSuccess('Coupon applied: 20% discount on dynamic base price.');
    } else if (code === 'WELCOME50') {
      setAppliedCoupon('WELCOME50');
      setCouponSuccess('Coupon applied: 50% discount on dynamic base price.');
    } else {
      setCouponError('Invalid coupon code.');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon('');
    setCouponInput('');
    setCouponError('');
    setCouponSuccess('');
  };

  // Determine Slot Status dynamically
  const getSlotStatus = (slot) => {
    if (!activeServiceObj) return 'Available';
    
    // Check if user has already booked this exact date, service and slot combination
    const isBooked = myBookings.some(
      b => b.service.toLowerCase().includes(activeServiceObj.name.toLowerCase()) && 
           b.bookingDate === selectedDate && 
           b.slot === slot
    );
    if (isBooked) return 'Sold Out';

    // Otherwise generate stable simulated tags based on date + slot length hashes
    const hash = (selectedDate + slot).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const mod = hash % 4;
    
    if (mod === 0) return 'Filling Fast';
    if (mod === 1) return 'Sold Out';
    return 'Available';
  };

  const handleShare = () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href);
      } else {
        console.warn('Clipboard API not available');
      }
    } catch (err) {
      console.error('Failed to copy link: ', err);
    }
    setShowShareToast(true);
    setTimeout(() => {
      setShowShareToast(false);
    }, 2000);
  };


  // Validate fields for Card or UPI payment simulation
  const validatePaymentForm = () => {
    const errs = {};
    if (paymentMethod === 'UPI') {
      if (!upiId) {
        errs.upiId = 'UPI ID is required.';
      } else if (!/\S+@\S+/.test(upiId)) {
        errs.upiId = 'Invalid UPI ID format (e.g., username@okaxis).';
      }
    } else if (paymentMethod === 'CARD') {
      const cleanCard = cardNumber.replace(/\s+/g, '');
      if (!cardNumber) {
        errs.cardNumber = 'Card number is required.';
      } else if (!/^\d{16}$/.test(cleanCard)) {
        errs.cardNumber = 'Card number must be 16 digits.';
      }
      
      if (!cardExpiry) {
        errs.cardExpiry = 'Expiry is required.';
      } else if (!/^(0[1-9]|1[0-2])\/[0-9]{2}$/.test(cardExpiry)) {
        errs.cardExpiry = 'Format must be MM/YY.';
      }

      if (!cardCvv) {
        errs.cardCvv = 'CVV is required.';
      } else if (!/^\d{3}$/.test(cardCvv)) {
        errs.cardCvv = 'CVV must be 3 digits.';
      }
    }
    setPaymentErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Process the reservation submission
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!pricing) {
      setErrorMsg('Pricing calculation is loading. Please wait.');
      return;
    }

    // Validate inputs
    if (!validatePaymentForm()) return;

    if (paymentMethod === 'WALLET' && walletBalance < calculated.finalPrice) {
      setErrorMsg(`Insufficient wallet credits! Ticket costs ₹${calculated.finalPrice}, but your current wallet balance is ₹${walletBalance}.`);
      return;
    }

    setBookingLoading(true);
    try {
      const extraDetails = {
        paymentMethod,
        category: activeServiceObj?.category,
        doctorName: activeServiceObj?.doctorName,
        specialty: activeServiceObj?.specialty,
        trainerName: activeServiceObj?.trainerName,
        stylistName: activeServiceObj?.stylistName,
        stylists: activeServiceObj?.stylistName || activeServiceObj?.availableStylists,
        instructor: activeServiceObj?.instructor,
        venue: activeServiceObj?.venue,
        eventDate: activeServiceObj?.eventDate,
        specialistName: activeServiceObj?.doctorName || activeServiceObj?.trainerName || activeServiceObj?.stylistName || activeServiceObj?.instructor || activeServiceObj?.venue || 'Staff'
      };

      const res = await api.bookSlot(
        selectedService,
        activeServiceObj?.name || selectedService,
        selectedDate,
        selectedSlot,
        calculated.finalPrice,
        paymentMethod,
        extraDetails,
        appliedCoupon
      );

      if (res.success && res.data?.booking) {
        setSuccessBooking(res.data.booking);
        setWalletBalance(res.data.walletBalance);
        
        // Refresh local bookings list
        const updatedBookings = await api.getBookings();
        if (updatedBookings.success) setMyBookings(updatedBookings.data);
        
        setCurrentStep(3); // Goto confirmation receipt screen
      } else {
        setErrorMsg(res.message || 'Booking failed.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Error processing payment checkout.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    setCurrentStep(1);
    setSuccessBooking(null);
    setUpiId('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setPaymentErrors({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Step Indicators Header */}
      <div className="flex items-center justify-center gap-4 md:gap-8 max-w-lg mx-auto mb-12 border-b border-white/5 pb-6">
        <div className="flex items-center gap-2">
          <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
            currentStep === 1 
              ? 'bg-cyber-blue text-black font-extrabold ring-4 ring-cyber-blue/20' 
              : currentStep > 1 
              ? 'bg-cyber-green text-black' 
              : 'bg-slate-800 text-slate-500 border border-slate-700'
          }`}>
            1
          </span>
          <span className={`text-xs font-bold uppercase tracking-wider hidden sm:inline ${
            currentStep === 1 ? 'text-cyber-blue' : 'text-slate-500'
          }`}>
            Slot Setup
          </span>
        </div>
        <div className="w-10 h-0.5 bg-slate-800" />
        <div className="flex items-center gap-2">
          <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
            currentStep === 2 
              ? 'bg-cyber-blue text-black font-extrabold ring-4 ring-cyber-blue/20' 
              : currentStep > 2 
              ? 'bg-cyber-green text-black' 
              : 'bg-slate-800 text-slate-500 border border-slate-700'
          }`}>
            2
          </span>
          <span className={`text-xs font-bold uppercase tracking-wider hidden sm:inline ${
            currentStep === 2 ? 'text-cyber-blue' : 'text-slate-500'
          }`}>
            Checkout & Pay
          </span>
        </div>
        <div className="w-10 h-0.5 bg-slate-800" />
        <div className="flex items-center gap-2">
          <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
            currentStep === 3 
              ? 'bg-cyber-green text-black font-extrabold ring-4 ring-cyber-green/20' 
              : 'bg-slate-800 text-slate-500 border border-slate-700'
          }`}>
            3
          </span>
          <span className={`text-xs font-bold uppercase tracking-wider hidden sm:inline ${
            currentStep === 3 ? 'text-cyber-green' : 'text-slate-500'
          }`}>
            Ticket Receipt
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* WIZARD SCREEN 1: SLOT CONFIGURATION */}
        {currentStep === 1 && (
          <motion.div
            key="setup-step"
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Form configuration card */}
            <div className="lg:col-span-8 space-y-6">
              <GlassCard className="p-6 md:p-8" hoverGlow={false}>
                <h3 className="text-xl font-bold text-white mb-6 border-b border-white/5 pb-3">Configure Slot details</h3>
                
                <div className="space-y-6">
                  {/* Select Service Dropdown */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Appointment Service
                    </label>
                    <select
                      value={selectedService}
                      onChange={handleServiceChange}
                      className="w-full px-4 py-3 rounded-lg bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          [{s.category.toUpperCase()}] {s.name} (Base: ₹{s.basePrice})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Select Date */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Booking Date
                    </label>
                    <div className="relative">
                      <Calendar size={16} className="absolute left-3 top-3.5 text-slate-500" />
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full pl-10 pr-4 py-3 rounded-lg bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300"
                      />
                    </div>
                  </div>

                  {/* Time slots selection buttons */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                      Select Available Time Slot
                    </label>
                    
                    {activeServiceObj ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {activeServiceObj.slots.map((slot) => {
                          const status = getSlotStatus(slot);
                          const isSoldOut = status === 'Sold Out';
                          const isSelected = selectedSlot === slot;
                          
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isSoldOut}
                              onClick={() => setSelectedSlot(slot)}
                              className={`p-3.5 rounded-xl border text-center transition-all duration-300 flex flex-col items-center justify-center gap-1.5 ${
                                isSelected
                                  ? 'bg-cyber-blue/15 border-cyber-blue text-cyber-blue shadow-neon-blue'
                                  : isSoldOut
                                  ? 'bg-red-500/5 border-red-500/10 text-slate-600 cursor-not-allowed opacity-40'
                                  : 'bg-slate-900/60 border-white/10 hover:border-white/20 text-white'
                              }`}
                            >
                              <span className="text-xs font-bold">{slot}</span>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold uppercase tracking-wide ${
                                isSoldOut
                                  ? 'bg-red-500/15 text-red-500'
                                  : status === 'Filling Fast'
                                  ? 'bg-amber-500/15 text-amber-500 animate-pulse'
                                  : 'bg-cyber-green/15 text-cyber-green'
                              }`}>
                                {status}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-6 bg-slate-900/30 rounded border border-white/5 animate-pulse text-xs text-slate-500">
                        Retrieving schedule slots...
                      </div>
                    )}
                  </div>
                </div>

                {/* Wizard Navigation */}
                <div className="flex justify-end pt-8 border-t border-white/5 mt-8">
                  <button
                    onClick={() => setCurrentStep(2)}
                    disabled={!selectedSlot || priceLoading}
                    className="flex items-center gap-1.5 px-6 py-3 rounded-xl bg-cyber-blue text-black font-bold text-sm hover:shadow-neon-blue transition-all duration-300 disabled:opacity-50 transform hover:-translate-y-0.5"
                  >
                    Proceed to Payment <ChevronRight size={16} />
                  </button>
                </div>
              </GlassCard>
            </div>

            {/* Sidebar details card */}
            <div className="lg:col-span-4 space-y-6">
              {activeServiceObj && (
                <GlassCard className="p-6 border-cyber-blue/10 relative overflow-hidden" hoverGlow={false}>
                  {/* Share Toast Notification */}
                  <AnimatePresence>
                    {showShareToast && (
                      <motion.div
                        key="share-toast"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-4 left-4 right-4 z-30 p-2.5 rounded bg-cyber-blue text-black font-bold text-center text-xs shadow-lg"
                      >
                        Link copied to clipboard!
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex items-center gap-2 mb-4 text-cyber-blue text-xs font-bold uppercase tracking-widest">
                    <Info size={14} /> Information Card
                  </div>
                  
                  {/* Image Avatar */}
                  <div className="flex items-center gap-4 mb-5 pb-4 border-b border-white/5">
                    {activeServiceObj.photoUrl ? (
                      <img src={activeServiceObj.photoUrl} alt="Avatar" className="w-14 h-14 rounded-full border border-cyber-blue bg-slate-800 p-1 flex-shrink-0" />
                    ) : (
                      <div className="p-3 rounded-full bg-white/5 border border-white/10 text-cyber-blue flex-shrink-0">
                        <User size={24} />
                      </div>
                    )}
                    <div>
                      <h3 className="text-base font-bold text-white leading-snug">{activeServiceObj.doctorName || activeServiceObj.trainerName || activeServiceObj.instructor || activeServiceObj.eventName}</h3>
                      <p className="text-xs text-cyber-purple font-semibold mt-0.5">{activeServiceObj.specialty || activeServiceObj.gymName || activeServiceObj.salonName || activeServiceObj.subject || activeServiceObj.venue}</p>
                    </div>
                  </div>

                  {/* Stars Rating */}
                  <div className="mb-5 flex items-center gap-2">
                    <div className="flex text-amber-400 gap-0.5">
                      {[...Array(5)].map((_, index) => {
                        const starVal = index + 1;
                        const rating = activeServiceObj.rating || 4.7;
                        return (
                          <Star 
                            key={index} 
                            size={14} 
                            fill={starVal <= Math.round(rating) ? 'currentColor' : 'none'} 
                            className="text-amber-400" 
                          />
                        );
                      })}
                    </div>
                    <span className="text-xs text-white font-bold">{activeServiceObj.rating || '4.7'}</span>
                    <span className="text-[11px] text-slate-500 font-light">({activeServiceObj.experience || 'Verified'})</span>
                  </div>

                  {/* Business Detail Fields */}
                  <div className="space-y-4 text-xs text-slate-300 mb-6">
                    {/* Location Field */}
                    <div className="flex items-start gap-2.5">
                      <MapPin size={16} className="text-slate-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Location / Address</p>
                        <p className="font-light text-slate-200 mt-0.5 leading-relaxed">
                          {(activeServiceObj.hospitalName || activeServiceObj.gymName || activeServiceObj.salonName) && (
                            <span className="font-bold text-white block mb-0.5">
                              {activeServiceObj.hospitalName || activeServiceObj.gymName || activeServiceObj.salonName}
                            </span>
                          )}
                          {activeServiceObj.hospitalAddress || activeServiceObj.gymAddress || activeServiceObj.salonAddress || activeServiceObj.venue || 'Online Portal'}
                          {(activeServiceObj.city) ? `, ${activeServiceObj.city}` : ''}
                        </p>
                      </div>
                    </div>

                    {/* Contact Field */}
                    <div className="flex items-start gap-2.5">
                      <Phone size={16} className="text-slate-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Contact Support</p>
                        <p className="font-mono text-slate-200 mt-0.5">{activeServiceObj.contactNumber || '+91 98765 43210'}</p>
                        {activeServiceObj.emergencyContact && (
                          <p className="text-[10px] text-red-400 font-semibold mt-0.5">Emergency: {activeServiceObj.emergencyContact}</p>
                        )}
                      </div>
                    </div>

                    {/* Email Field */}
                    <div className="flex items-start gap-2.5">
                      <Mail size={16} className="text-slate-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Email Link</p>
                        <p className="font-light text-slate-200 mt-0.5">{activeServiceObj.email || activeServiceObj.contactEmail || 'support@booko.com'}</p>
                      </div>
                    </div>

                    {/* Availability / Format */}
                    <div className="flex items-start gap-2.5">
                      <Clock size={16} className="text-slate-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Availability Format</p>
                        <p className="font-light text-slate-200 mt-0.5">
                          {activeServiceObj.category === 'Doctor' && `${activeServiceObj.consultationType} consultations`}
                          {activeServiceObj.category === 'Gym' && `${activeServiceObj.capacityRemaining} remaining spots`}
                          {activeServiceObj.category === 'Salon' && `Stylists: ${activeServiceObj.stylistName}`}
                          {activeServiceObj.category === 'Classes' && `Online ${activeServiceObj.meetingPlatform}`}
                          {activeServiceObj.category === 'Event' && `Tickets left: ${activeServiceObj.availableSeats}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Interactive Buttons Grid */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {/* Map Button */}
                    <button
                      onClick={() => activeServiceObj.googleMapsUrl && window.open(activeServiceObj.googleMapsUrl, '_blank')}
                      disabled={!activeServiceObj.googleMapsUrl}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-white/10 hover:border-cyber-blue/40 text-xs font-bold transition-all bg-white/5 disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <MapPin size={13} className="text-cyber-blue" /> Maps
                    </button>

                    {/* Phone Button */}
                    <a
                      href={`tel:${activeServiceObj.contactNumber || '+919876543210'}`}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-white/10 hover:border-cyber-blue/40 text-xs font-bold transition-all bg-white/5"
                    >
                      <Phone size={13} className="text-cyber-blue" /> Call Now
                    </a>

                    {/* Email Button */}
                    <a
                      href={`mailto:${activeServiceObj.email || activeServiceObj.contactEmail || 'support@booko.com'}`}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-white/10 hover:border-cyber-blue/40 text-xs font-bold transition-all bg-white/5"
                    >
                      <Mail size={13} className="text-cyber-blue" /> Email Now
                    </a>

                    {/* Share Button */}
                    <button
                      onClick={handleShare}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-white/10 hover:border-cyber-blue/40 text-xs font-bold transition-all bg-white/5"
                    >
                      <Share2 size={13} className="text-cyber-blue" /> Share Slot
                    </button>
                  </div>

                  {/* Base Consultation Info */}
                  <div className="border-t border-white/5 pt-4 flex justify-between items-center text-slate-400 font-bold text-xs">
                    <span>Base Booking Fee:</span>
                    <span className="text-white text-sm">₹{activeServiceObj.basePrice}</span>
                  </div>
                </GlassCard>
              )}
            </div>
          </motion.div>
        )}

        {/* WIZARD SCREEN 2: PAYMENT & PRICE CALCULATOR */}
        {currentStep === 2 && (
          <motion.div
            key="payment-step"
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left: Dynamic receipt pricing calculator */}
            <div className="lg:col-span-5 space-y-6">
              <GlassCard className="p-6 border-cyber-purple/20" hoverGlow={false}>
                <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Receipt size={18} className="text-cyber-purple" />
                    Receipt Pricing
                  </h3>
                  <span className="text-xs px-2 py-0.5 rounded bg-cyber-purple/10 text-cyber-purple border border-cyber-purple/20 font-bold uppercase tracking-widest">
                    Dynamic
                  </span>
                </div>

                {priceLoading ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-2">
                    <div className="w-8 h-8 border-2 border-cyber-purple/30 border-t-cyber-purple rounded-full animate-spin" />
                    <span className="text-xs text-slate-500">Recalculating surge multipliers...</span>
                  </div>
                ) : pricing ? (
                  <div className="space-y-5">
                    {/* Surge demand multiplier */}
                    <div className={`p-4 rounded-lg flex items-center justify-between ${
                      pricing.demandLevel === 'Low' 
                        ? 'bg-cyber-blue/5 border border-cyber-blue/15 text-cyber-blue' 
                        : pricing.demandLevel === 'Normal'
                        ? 'bg-slate-800/20 border border-white/10 text-slate-300'
                        : 'bg-cyber-purple/5 border border-cyber-purple/15 text-cyber-purple animate-pulse'
                    }`}>
                      <div className="flex items-center gap-2.5">
                        <TrendingUp size={16} />
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider">Surge demand</p>
                          <p className="text-[10px] text-slate-400 font-light mt-0.5">Occupancy dynamic algorithm.</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black">{pricing.demandLevel}</p>
                        <p className="text-[10px] text-slate-400 font-light">{pricing.demandFactor.toFixed(2)}x surge</p>
                      </div>
                    </div>

                    {/* Receipt components */}
                    <div className="space-y-3.5 text-xs text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Service Base Fee</span>
                        <span>₹{pricing.basePrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 flex items-center gap-1">
                          Demand surge adjustments
                          <span className="group relative cursor-pointer text-slate-600">
                            <Info size={11} />
                            <span className="absolute left-1/2 -translate-x-1/2 bottom-5 w-48 p-2 rounded bg-black border border-white/15 text-[10px] text-slate-300 leading-normal opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                              Fluctuates automatically based on current booking reservations for this hour.
                            </span>
                          </span>
                        </span>
                        <span className={pricing.demandFactor >= 1.0 ? 'text-white' : 'text-cyber-blue'}>
                          {pricing.demandFactor >= 1.0 ? '+' : '-'}
                          ₹{Math.abs(Math.round(pricing.basePrice * (pricing.demandFactor - 1.0))).toFixed(2)}
                        </span>
                      </div>
                      {calculated.discount > 0 && (
                        <div className="flex justify-between text-cyber-green font-bold">
                          <span>Coupon Discount ({appliedCoupon})</span>
                          <span>-₹{calculated.discount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-slate-500">Standard Service Tax</span>
                        <span>₹{calculated.serviceFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">GST (18%)</span>
                        <span>₹{calculated.gst.toFixed(2)}</span>
                      </div>
                      
                      <div className="border-t border-white/5 my-3 pt-3 flex justify-between items-end">
                        <span className="text-sm font-bold text-white">Total Amount Due</span>
                        <span className="text-xl font-black text-white text-glow-blue tracking-tight">
                          ₹{calculated.finalPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Coupon Input Box */}
                    <div className="border-t border-white/5 pt-4 mt-4">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                        Promo Coupon Code
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. STELLAR20"
                          value={couponInput}
                          onChange={(e) => {
                            setCouponInput(e.target.value.toUpperCase());
                            setCouponError('');
                            setCouponSuccess('');
                          }}
                          disabled={!!appliedCoupon}
                          className="flex-grow px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-cyber-purple/60 transition-all duration-300 placeholder:text-slate-600 font-mono uppercase"
                        />
                        {appliedCoupon ? (
                          <button
                            type="button"
                            onClick={handleRemoveCoupon}
                            className="px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-all duration-200"
                          >
                            Remove
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleApplyCoupon}
                            className="px-4 py-2 rounded-lg bg-cyber-purple text-black font-extrabold text-xs hover:shadow-neon-purple transition-all duration-200"
                          >
                            Apply
                          </button>
                        )}
                      </div>
                      {couponError && (
                        <p className="text-[10px] text-red-400 mt-1.5 flex items-center gap-1">
                          <AlertCircle size={10} className="flex-shrink-0" /> {couponError}
                        </p>
                      )}
                      {couponSuccess && (
                        <p className="text-[10px] text-cyber-green mt-1.5 flex items-center gap-1">
                          <CheckCircle size={10} className="flex-shrink-0" /> {couponSuccess}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-center py-6 text-xs text-slate-500">
                    Failed to calculate price receipt.
                  </p>
                )}
              </GlassCard>

              <GlassCard className="p-4 bg-cyber-blue/5 border-cyber-blue/10 flex items-start gap-3 text-xs text-cyber-blue" hoverGlow={false}>
                <Info size={16} className="flex-shrink-0 mt-0.5" />
                <p className="font-light leading-relaxed">
                  Taxes, service fee and surcharges apply dynamically to ensure 100% attendance payouts. Confirm slot details before completing checkout.
                </p>
              </GlassCard>
            </div>

            {/* Right: Payment details selection and forms */}
            <div className="lg:col-span-7">
              <GlassCard className="p-6 md:p-8" hoverGlow={false}>
                <h3 className="text-xl font-bold text-white mb-6 border-b border-white/5 pb-3">Complete Checkout</h3>
                
                <form onSubmit={handleBookingSubmit} className="space-y-6">
                  {/* Payment option tabs */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                      Select Payment Option
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {/* Wallet Option */}
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('WALLET')}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-300 ${
                          paymentMethod === 'WALLET'
                            ? 'bg-cyber-blue/15 border-cyber-blue text-cyber-blue'
                            : 'bg-slate-900/60 border-white/10 hover:border-white/20 text-slate-300'
                        }`}
                      >
                        <Wallet size={18} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Escrow Wallet</span>
                      </button>

                      {/* UPI Option */}
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('UPI')}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-300 ${
                          paymentMethod === 'UPI'
                            ? 'bg-cyber-blue/15 border-cyber-blue text-cyber-blue'
                            : 'bg-slate-900/60 border-white/10 hover:border-white/20 text-slate-300'
                        }`}
                      >
                        <Smartphone size={18} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">UPI App</span>
                      </button>

                      {/* Card Option */}
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('CARD')}
                        className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all duration-300 ${
                          paymentMethod === 'CARD'
                            ? 'bg-cyber-blue/15 border-cyber-blue text-cyber-blue'
                            : 'bg-slate-900/60 border-white/10 hover:border-white/20 text-slate-300'
                        }`}
                      >
                        <CreditCard size={18} />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Debit/Credit Card</span>
                      </button>
                    </div>
                  </div>

                  {/* Payment Forms */}
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-white/5">
                    {/* Wallet Details */}
                    {paymentMethod === 'WALLET' && (
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">Available Wallet Balance:</span>
                          <span className="text-white font-bold text-sm">₹{walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-white/5">
                          <span className="text-slate-400">Deduction amount:</span>
                          <span className="text-cyber-purple font-bold">₹{calculated.finalPrice.toFixed(2)}</span>
                        </div>
                        {walletBalance < calculated.finalPrice && (
                          <div className="mt-3 p-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded text-[11px]">
                            Warning: Wallet balance insufficient. Please load funds or select another payment option.
                          </div>
                        )}
                      </div>
                    )}

                    {/* UPI Details */}
                    {paymentMethod === 'UPI' && (
                      <div className="space-y-3">
                        <p className="text-[11px] text-slate-400 font-light">Enter your UPI ID to request payment from your BHIM/PhonePe/GPay app.</p>
                        <div>
                          <input
                            type="text"
                            placeholder="e.g. priya@okaxis"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300"
                          />
                          {paymentErrors.upiId && <p className="text-[10px] text-red-400 mt-1">{paymentErrors.upiId}</p>}
                        </div>
                      </div>
                    )}

                    {/* Credit/Debit Card Details */}
                    {paymentMethod === 'CARD' && (
                      <div className="space-y-3">
                        <p className="text-[11px] text-slate-400 font-light">Enter standard debit or credit card credentials below.</p>
                        <div>
                          <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Card Number</label>
                          <input
                            type="text"
                            placeholder="0000 0000 0000 0000"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').slice(0, 19))}
                            className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300"
                          />
                          {paymentErrors.cardNumber && <p className="text-[10px] text-red-400 mt-1">{paymentErrors.cardNumber}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Expiry Date</label>
                            <input
                              type="text"
                              placeholder="MM/YY"
                              value={cardExpiry}
                              onChange={(e) => {
                                let v = e.target.value.replace(/\D/g, '').slice(0, 4);
                                if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
                                setCardExpiry(v);
                              }}
                              className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300"
                            />
                            {paymentErrors.cardExpiry && <p className="text-[10px] text-red-400 mt-1">{paymentErrors.cardExpiry}</p>}
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">CVV</label>
                            <input
                              type="password"
                              placeholder="•••"
                              value={cardCvv}
                              onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                              className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300"
                            />
                            {paymentErrors.cardCvv && <p className="text-[10px] text-red-400 mt-1">{paymentErrors.cardCvv}</p>}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Feedback warnings */}
                  {errorMsg && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded text-xs flex items-center gap-2">
                      <AlertCircle size={15} />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Wizard buttons */}
                  <div className="flex items-center justify-between border-t border-white/5 pt-6 mt-6">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/5 text-xs text-slate-300 font-bold hover:bg-white/10 hover:text-white transition-all duration-200"
                    >
                      <ChevronLeft size={14} /> Back
                    </button>
                    
                    <button
                      type="submit"
                      disabled={bookingLoading}
                      className="flex items-center gap-1.5 px-6 py-3 rounded-xl bg-gradient-to-r from-cyber-blue to-cyber-purple text-black font-bold text-sm hover:shadow-neon-hover transition-all duration-300 disabled:opacity-50"
                    >
                      {bookingLoading ? 'Processing transaction...' : 'Confirm & Book Slot'}
                    </button>
                  </div>
                </form>
              </GlassCard>
            </div>
          </motion.div>
        )}

        {/* WIZARD SCREEN 3: CONFIRMATION RECEIPT */}
        {currentStep === 3 && successBooking && (
          <motion.div
            key="success-step"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="max-w-2xl mx-auto"
          >
            <GlassCard className="p-6 md:p-10 border-cyber-green/20 relative overflow-hidden" hoverGlow={false}>
              {/* Top ambient radial neon green */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-cyber-green/5 rounded-full filter blur-3xl pointer-events-none" />

              {/* Status Header */}
              <div className="text-center mb-8">
                <div className="inline-flex p-3 rounded-full bg-cyber-green/10 border border-cyber-green/30 text-cyber-green mb-4 animate-bounce">
                  <CheckCircle size={36} />
                </div>
                <h2 className="text-2xl font-black text-white">Booking Confirmed!</h2>
                <p className="text-xs text-slate-400 font-light mt-1">Your appointment has been registered on the server core.</p>
              </div>

              {/* Ticket Receipt Visual */}
              <div className="p-6 rounded-xl bg-slate-900 border border-white/10 relative overflow-hidden font-mono text-xs">
                {/* Decorative side ticket notches */}
                <div className="absolute top-1/2 -left-3 -translate-y-1/2 w-6 h-6 bg-cyber-dark border border-white/10 rounded-full" />
                <div className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 bg-cyber-dark border border-white/10 rounded-full" />

                <div className="flex justify-between border-b border-dashed border-white/10 pb-4 mb-4">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest">Receipt Invoice</p>
                    <h4 className="text-sm font-bold text-white tracking-wider">BOOKO STELLAR</h4>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest">Booking ID</p>
                    <p className="text-sm font-black text-cyber-blue tracking-widest">{successBooking.bookingId || 'BK-XXXXX'}</p>
                  </div>
                </div>

                <div className="space-y-3 text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Service:</span>
                    <span className="font-bold text-white">{successBooking.service}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Specialist:</span>
                    <span className="font-bold text-cyber-purple">{successBooking.extraDetails?.specialistName || 'Staff'}</span>
                  </div>
                  {successBooking.extraDetails?.venue && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Venue:</span>
                      <span className="font-bold text-white truncate max-w-[200px]" title={successBooking.extraDetails.venue}>{successBooking.extraDetails.venue}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date:</span>
                    <span className="font-bold text-white">{successBooking.bookingDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Time Block:</span>
                    <span className="font-bold text-white">{successBooking.slot}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment Mode:</span>
                    <span className="font-bold text-white uppercase">{successBooking.paymentMethod}</span>
                  </div>
                  {successBooking.extraDetails?.couponCode && (
                    <div className="flex justify-between text-cyber-purple">
                      <span className="text-slate-500">Coupon Code:</span>
                      <span className="font-bold uppercase tracking-wider">{successBooking.extraDetails.couponCode}</span>
                    </div>
                  )}

                  <div className="border-t border-dashed border-white/10 pt-4 mt-4 flex justify-between items-end text-sm">
                    <span className="text-slate-400 font-bold">Paid Credits:</span>
                    <span className="text-lg font-black text-cyber-green">₹{successBooking.price.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mt-8 border-t border-white/5 pt-6">
                <button
                  onClick={handlePrint}
                  className="flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 font-bold hover:bg-white/10 hover:text-white transition-all duration-200"
                >
                  <Printer size={15} /> Print Ticket
                </button>
                
                <button
                  onClick={handleReset}
                  className="flex-grow flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl bg-cyber-blue text-black font-bold text-xs hover:shadow-neon-blue transition-all duration-300"
                >
                  Book Another Appointment
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmed list dashboard at bottom (Only shown in Setup Step) */}
      {currentStep === 1 && (
        <div className="mt-16">
          <h2 className="text-2xl font-extrabold mb-6 tracking-tight flex items-center gap-2">
            Your Booked Appointments
          </h2>
          
          {myBookings.length === 0 ? (
            <GlassCard className="p-10 text-center text-slate-500 text-sm font-light" hoverGlow={false}>
              No confirmed appointments registered yet. Select a service slot above to book one.
            </GlassCard>
          ) : (
            <div className="glass-panel rounded-2xl overflow-hidden border border-white/10 shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5 text-slate-400 text-xs font-bold uppercase tracking-wider">
                      <th className="p-4">Appointment ID</th>
                      <th className="p-4">Service</th>
                      <th className="p-4">Date</th>
                      <th className="p-4">Time Slot</th>
                      <th className="p-4">Payment Method</th>
                      <th className="p-4">Charged Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {myBookings.map((b) => (
                      <tr key={b._id} className="hover:bg-white/5 transition-colors">
                        <td className="p-4 font-mono text-cyber-blue text-xs tracking-wider">{b.bookingId || 'BK-MOCK'}</td>
                        <td className="p-4">
                          <div>
                            <span className="font-bold text-white">{b.service}</span>
                            {b.extraDetails?.specialistName && (
                              <span className="block text-[10px] text-slate-400 font-light mt-0.5">Specialist: {b.extraDetails.specialistName}</span>
                            )}
                          </div>
                        </td>
                        <td className="p-4 text-slate-300">{b.bookingDate}</td>
                        <td className="p-4 text-slate-300">{b.slot}</td>
                        <td className="p-4 text-slate-400 uppercase text-xs">{b.paymentMethod || 'WALLET'}</td>
                        <td className="p-4 font-bold text-cyber-green">₹{b.price.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
