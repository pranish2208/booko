import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Dumbbell, 
  Stethoscope, 
  Scissors, 
  Sparkles, 
  Laptop, 
  ChevronRight, 
  Search, 
  Star, 
  Clock, 
  User, 
  Calendar, 
  MapPin, 
  SlidersHorizontal 
} from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';

const iconMap = {
  Dumbbell: Dumbbell,
  Stethoscope: Stethoscope,
  Scissors: Scissors,
  Sparkles: Sparkles,
  Laptop: Laptop
};

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popularity'); // 'popularity', 'price-asc', 'price-desc'
  const navigate = useNavigate();

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await api.getServices();
        if (res.success && res.data) {
          setServices(res.data);
        }
      } catch (err) {
        console.error('Error fetching services', err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const handleBook = (id) => {
    navigate(`/booking?service=${id}`);
  };

  // Filter & Sort Logic
  const filteredServices = services
    .filter(s => {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        s.name.toLowerCase().includes(query) ||
        (s.doctorName && s.doctorName.toLowerCase().includes(query)) ||
        (s.specialty && s.specialty.toLowerCase().includes(query)) ||
        (s.trainerName && s.trainerName.toLowerCase().includes(query)) ||
        (s.instructor && s.instructor.toLowerCase().includes(query)) ||
        (s.venue && s.venue.toLowerCase().includes(query)) ||
        (s.description && s.description.toLowerCase().includes(query));

      const matchesCategory = selectedCategory === 'All' || s.category === selectedCategory;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'popularity') {
        return (b.popularity || 0) - (a.popularity || 0);
      } else if (sortBy === 'price-asc') {
        return a.basePrice - b.basePrice;
      } else if (sortBy === 'price-desc') {
        return b.basePrice - a.basePrice;
      }
      return 0;
    });

  const categories = ['All', 'Doctor', 'Gym', 'Salon', 'Classes', 'Event'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-4">
        <h1 className="text-3xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
          Stellar Booking Terminal
        </h1>
        <p className="text-slate-400 text-sm md:text-base font-light">
          Real-time dynamic appointment scheduling. Select a service below to configure slot occupancy, surge adjustments, and checkout options.
        </p>
      </div>

      {/* Control Panel: Search, Category Filters, Sorting */}
      <div className="mb-10 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search Bar */}
          <div className="md:col-span-7 relative">
            <Search size={18} className="absolute left-3.5 top-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search doctors, trainers, stylists, online classes, events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900/60 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300 placeholder:text-slate-500"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-5 relative flex gap-2">
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 flex items-center justify-center">
              <SlidersHorizontal size={16} />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-white/10 text-white text-sm focus:outline-none focus:border-cyber-blue/60 transition-all duration-300"
            >
              <option value="popularity">Sort by Popularity (High to Low)</option>
              <option value="price-asc">Sort by Price: Low to High</option>
              <option value="price-desc">Sort by Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Tabs */}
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

      {/* Services Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="relative w-12 h-12 border-2 border-cyber-blue/30 border-t-cyber-blue rounded-full animate-spin" />
        </div>
      ) : filteredServices.length === 0 ? (
        <GlassCard className="p-12 text-center text-slate-500 text-sm font-light" hoverGlow={false}>
          No services match your search queries or filter categories. Try a different query.
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.map((service, i) => {
            const IconComponent = iconMap[service.icon] || Sparkles;
            
            return (
              <GlassCard 
                key={service.id} 
                delay={i * 0.05}
                className="flex flex-col h-full justify-between border-white/5 hover:border-cyber-blue/30"
              >
                <div>
                  {/* Top category label & icon */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-cyber-blue">
                      <IconComponent size={22} />
                    </div>
                    <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase px-2 py-0.5 rounded bg-white/5 border border-white/5">
                      {service.category}
                    </span>
                  </div>

                  {/* Rating / Metadata info */}
                  <div className="flex items-center gap-1.5 mb-3">
                    <div className="flex items-center gap-1 text-amber-400 text-xs font-bold">
                      <Star size={13} fill="currentColor" />
                      <span>{service.rating || '4.7'}</span>
                    </div>
                    <span className="text-slate-600 text-xs">•</span>
                    <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">
                      {service.popularity}% Popularity
                    </span>
                  </div>

                  {/* Name and Description */}
                  <h3 className="text-lg font-bold text-white mb-2 leading-snug">{service.name}</h3>
                  <p className="text-xs text-slate-400 font-light mb-6 leading-relaxed">
                    {service.description}
                  </p>
                  
                  {/* Category-Specific Detailed Metrics */}
                  <div className="space-y-2 border-t border-b border-white/5 py-4 mb-6 text-xs text-slate-300">
                    {/* Doctor Details */}
                    {service.category === 'Doctor' && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500 flex items-center gap-1"><User size={12} /> Doctor:</span>
                          <span className="font-semibold text-white">{service.doctorName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Specialty & Exp:</span>
                          <span className="font-semibold text-cyber-purple">{service.specialty} ({service.experience})</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Hospital:</span>
                          <span className="font-semibold text-white text-right truncate max-w-[150px]" title={`${service.hospitalName}, ${service.hospitalAddress}`}>{service.hospitalName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Consultation:</span>
                          <span className="font-semibold text-cyber-blue">{service.consultationType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Emergency Contact:</span>
                          <span className="font-mono text-red-400 font-semibold">{service.emergencyContact}</span>
                        </div>
                        <div className="flex justify-between text-[11px] pt-1 text-slate-400 border-t border-white/5">
                          <span>{service.contactNumber}</span>
                          <span>{service.email}</span>
                        </div>
                      </>
                    )}

                    {/* Gym Details */}
                    {service.category === 'Gym' && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500 flex items-center gap-1"><User size={12} /> Trainer:</span>
                          <span className="font-semibold text-white">{service.trainerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Gym Center:</span>
                          <span className="font-semibold text-white truncate max-w-[150px]" title={`${service.gymName}, ${service.gymAddress}`}>{service.gymName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Membership Fee:</span>
                          <span className="font-semibold text-cyber-purple">{service.membershipFee}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Session Duration:</span>
                          <span className="font-semibold text-white">{service.sessionTiming}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-medium text-cyber-green">Capacity:</span>
                          <span className="font-bold text-cyber-green">{service.capacityRemaining} spots left</span>
                        </div>
                        <div className="flex justify-between text-[11px] pt-1 text-slate-400 border-t border-white/5">
                          <span>{service.contactNumber}</span>
                          <span>{service.email}</span>
                        </div>
                      </>
                    )}

                    {/* Salon Details */}
                    {service.category === 'Salon' && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Salon Studio:</span>
                          <span className="font-semibold text-white">{service.salonName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 flex items-center gap-1"><User size={12} /> Stylists:</span>
                          <span className="font-semibold text-white">{service.stylistName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Styling Duration:</span>
                          <span className="font-semibold text-white">{service.duration}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Price Range:</span>
                          <span className="font-semibold text-cyber-purple">{service.priceRange}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Services:</span>
                          <span className="font-semibold text-white truncate max-w-[150px]" title={service.servicesAvailable.join(', ')}>{service.servicesAvailable.slice(0, 3).join(', ')}</span>
                        </div>
                        <div className="flex justify-between text-[11px] pt-1 text-slate-400 border-t border-white/5">
                          <span>{service.contactNumber}</span>
                          <span>{service.email}</span>
                        </div>
                      </>
                    )}

                    {/* Classes Details */}
                    {service.category === 'Classes' && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500 flex items-center gap-1"><User size={12} /> Instructor:</span>
                          <span className="font-semibold text-white">{service.instructor}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Subject Class:</span>
                          <span className="font-semibold text-cyber-purple">{service.subject}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Duration:</span>
                          <span className="font-semibold text-white">{service.duration}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Hologram Platform:</span>
                          <span className="font-semibold text-cyber-blue font-mono">{service.meetingPlatform}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Seats Available:</span>
                          <span className="font-bold text-cyber-green">{service.seatsAvailable} spots</span>
                        </div>
                        <div className="flex justify-between text-[11px] pt-1 text-slate-400 border-t border-white/5">
                          <span>Email:</span>
                          <span className="truncate max-w-[150px]">{service.contactEmail}</span>
                        </div>
                      </>
                    )}

                    {/* Event Details */}
                    {service.category === 'Event' && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Event Name:</span>
                          <span className="font-semibold text-white truncate max-w-[150px]">{service.eventName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 flex items-center gap-1"><Calendar size={12} /> Event Date:</span>
                          <span className="font-semibold text-white">{service.eventDate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500 flex items-center gap-1"><MapPin size={12} /> Venue:</span>
                          <span className="font-semibold text-cyber-purple truncate max-w-[150px]" title={service.venue}>{service.venue}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Organizer:</span>
                          <span className="font-semibold text-white">{service.organizerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Available Tickets:</span>
                          <span className="font-bold text-cyber-green">{service.availableSeats} remaining</span>
                        </div>
                        <div className="flex justify-between text-[11px] pt-1 text-slate-400 border-t border-white/5">
                          <span>Phone Contact:</span>
                          <span>{service.contactNumber}</span>
                        </div>
                      </>
                    )}
                    {/* General Availability Slots Summary */}
                    <div className="flex justify-between pt-1 border-t border-white/5 text-[11px] text-slate-500">
                      <span>Daily Slots:</span>
                      <span className="font-medium text-slate-400">{service.slots.length} timings configured</span>
                    </div>
                  </div>
                </div>

                {/* Bottom section: Pricing and Book button */}
                <div className="pt-4 border-t border-white/5 flex items-center justify-between mt-auto">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Base Pricing</span>
                    <span className="text-lg font-bold text-white tracking-tight">
                      ₹{service.basePrice}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => handleBook(service.id)}
                    className="flex items-center gap-1.5 px-4.5 py-2.5 rounded-lg bg-cyber-blue text-black font-bold text-xs hover:shadow-neon-blue transition-all duration-300 transform hover:-translate-y-0.5"
                  >
                    Book Now <ChevronRight size={14} />
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
