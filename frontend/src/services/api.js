import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const client = axios.create({
  baseURL: API_BASE,
  timeout: 4000
});

// Request interceptor to automatically inject token
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('booko_auth_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Detect if backend is offline and fallback to local client-side state
let backendOffline = false;

// Mock database in localStorage
const initLocalDb = () => {
  if (!localStorage.getItem('booko_wallet_balance')) {
    localStorage.setItem('booko_wallet_balance', '0.00');
  }
  if (!localStorage.getItem('booko_bookings')) {
    localStorage.setItem('booko_bookings', JSON.stringify([]));
  }
  if (!localStorage.getItem('booko_transactions')) {
    localStorage.setItem('booko_transactions', JSON.stringify([
      {
        _id: 't_init',
        userId: 'default_user',
        type: 'TOPUP',
        amount: 0.00,
        description: 'Zero-gravity Wallet Active',
        timestamp: new Date().toISOString()
      }
    ]));
  }
  if (!localStorage.getItem('booko_users')) {
    localStorage.setItem('booko_users', JSON.stringify([
      {
        _id: 'default_user',
        name: 'Cosmo Navigator',
        email: 'cosmo@stellar.io',
        password: 'default_password',
        walletBalance: 0.00
      }
    ]));
  }
  if (!localStorage.getItem('booko_current_user')) {
    localStorage.setItem('booko_current_user', JSON.stringify({
      _id: 'default_user',
      name: 'Cosmo Navigator',
      email: 'cosmo@stellar.io',
      walletBalance: 0.00
    }));
  }
};

const getLocalDb = () => {
  initLocalDb();
  const currentUser = JSON.parse(localStorage.getItem('booko_current_user')) || {
    _id: 'default_user',
    name: 'Cosmo Navigator',
    email: 'cosmo@stellar.io',
    walletBalance: 0.00
  };
  const allBookings = JSON.parse(localStorage.getItem('booko_bookings')) || [];
  const allTransactions = JSON.parse(localStorage.getItem('booko_transactions')) || [];
  const users = JSON.parse(localStorage.getItem('booko_users')) || [];

  return {
    currentUser,
    users,
    balance: currentUser.walletBalance,
    bookings: allBookings.filter(b => b.userId === currentUser._id),
    transactions: allTransactions.filter(t => t.userId === currentUser._id)
  };
};

const saveLocalDb = (data) => {
  initLocalDb();
  const currentUser = JSON.parse(localStorage.getItem('booko_current_user'));
  if (!currentUser) return;

  if (data.balance !== undefined) {
    currentUser.walletBalance = Number(data.balance.toFixed(2));
    localStorage.setItem('booko_current_user', JSON.stringify(currentUser));
    
    // Also update in users list
    const users = JSON.parse(localStorage.getItem('booko_users')) || [];
    const idx = users.findIndex(u => u._id === currentUser._id);
    if (idx !== -1) {
      users[idx].walletBalance = currentUser.walletBalance;
      localStorage.setItem('booko_users', JSON.stringify(users));
    }
  }

  if (data.bookings !== undefined) {
    const allBookings = JSON.parse(localStorage.getItem('booko_bookings')) || [];
    const otherBookings = allBookings.filter(b => b.userId !== currentUser._id);
    const updatedBookings = [...data.bookings, ...otherBookings];
    localStorage.setItem('booko_bookings', JSON.stringify(updatedBookings));
  }

  if (data.transactions !== undefined) {
    const allTransactions = JSON.parse(localStorage.getItem('booko_transactions')) || [];
    const otherTransactions = allTransactions.filter(t => t.userId !== currentUser._id);
    const updatedTransactions = [...data.transactions, ...otherTransactions];
    localStorage.setItem('booko_transactions', JSON.stringify(updatedTransactions));
  }
};

export const api = {
  isOffline: () => backendOffline,

  getServices: async () => {
    try {
      const response = await client.get('/services');
      return response.data;
    } catch (err) {
      console.warn('Backend server unreachable. Using Client-Side Mock Database.', err.message);
      backendOffline = true;
      return {
        success: true,
        data: [
          { 
            id: 'doctor-priya', 
            name: 'Doctor Appointment - Dr. Priya Sharma', 
            category: 'Doctor', 
            doctorName: 'Dr. Priya Sharma', 
            specialty: 'Cardiologist', 
            rating: 4.8, 
            experience: '12 Years', 
            slots: ['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM'], 
            basePrice: 500, 
            icon: 'Stethoscope', 
            popularity: 95, 
            description: 'Consult with India\'s top cardiologist in zero-gravity heart-wellness.',
            hospitalName: 'Apollo Hospital',
            hospitalAddress: '123 Wellness Road, Gandhipuram',
            city: 'Coimbatore',
            contactNumber: '+91 9876543210',
            email: 'doctor@apollo.com',
            googleMapsUrl: 'https://maps.google.com/?q=Apollo+Hospital+Coimbatore',
            consultationType: 'Online / Offline',
            emergencyContact: '+91 9999911111',
            photoUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Priya'
          },
          { 
            id: 'doctor-arjun', 
            name: 'Doctor Appointment - Dr. Arjun Mehta', 
            category: 'Doctor', 
            doctorName: 'Dr. Arjun Mehta', 
            specialty: 'Zero-G Orthopedic', 
            rating: 4.9, 
            experience: '15 Years', 
            slots: ['10:00 AM', '12:00 PM', '03:00 PM', '05:00 PM'], 
            basePrice: 600, 
            icon: 'Stethoscope', 
            popularity: 98, 
            description: 'Specialist in zero-gravity spine alignment and skeletal health.',
            hospitalName: 'KG Hospital',
            hospitalAddress: '456 Spine Way, Arts College Road',
            city: 'Coimbatore',
            contactNumber: '+91 9876543211',
            email: 'arjun@kghospital.com',
            googleMapsUrl: 'https://maps.google.com/?q=KG+Hospital+Coimbatore',
            consultationType: 'Offline Only',
            emergencyContact: '+91 9999922222',
            photoUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Arjun'
          },
          { 
            id: 'gym-morning', 
            name: 'Gym Booking - Morning Fitness Session', 
            category: 'Gym', 
            trainerName: 'Arun Kumar', 
            gymName: 'Titan Fitness Center',
            gymAddress: '78 Power Arcade, Gandhipuram',
            city: 'Coimbatore',
            contactNumber: '+91 9876543212',
            email: 'contact@titanfitness.com',
            googleMapsUrl: 'https://maps.google.com/?q=Titan+Fitness+Coimbatore',
            membershipFee: '₹2,000 / Month',
            sessionTiming: '60 Mins', 
            slots: ['06:00 AM', '07:30 AM', '09:00 AM', '10:30 AM'], 
            capacityRemaining: 8, 
            basePrice: 200, 
            icon: 'Dumbbell', 
            popularity: 90, 
            description: 'Access premium high-intensity cardio zones and floating weight decks.' 
          },
          { 
            id: 'gym-evening', 
            name: 'Gym Booking - Evening Strength & Spin', 
            category: 'Gym', 
            trainerName: 'Trainer Sameer Sen', 
            gymName: 'Powerhouse Gym',
            gymAddress: '12 Spin Circle, Gandhipuram',
            city: 'Coimbatore',
            contactNumber: '+91 9876543213',
            email: 'info@powerhouse.com',
            googleMapsUrl: 'https://maps.google.com/?q=Powerhouse+Gym+Coimbatore',
            membershipFee: '₹2,500 / Month',
            sessionTiming: '75 Mins', 
            slots: ['05:00 PM', '06:30 PM', '08:00 PM'], 
            capacityRemaining: 5, 
            basePrice: 250, 
            icon: 'Dumbbell', 
            popularity: 92, 
            description: 'Interactive evening spinning sessions under virtual cyber lighting.' 
          },
          { 
            id: 'salon-haircut', 
            name: 'Salon Booking - Haircut & Styling', 
            category: 'Salon', 
            salonName: 'Glow Studio Salon',
            stylistName: 'Rohan & Anita', 
            salonAddress: '102 Cross Cut Road',
            city: 'Coimbatore',
            contactNumber: '+91 9876543214',
            email: 'appointment@glowstudio.com',
            googleMapsUrl: 'https://maps.google.com/?q=Glow+Studio+Coimbatore',
            servicesAvailable: ['Haircut', 'Facial', 'Hair Spa', 'Beard Styling'],
            priceRange: '₹300 - ₹1,500',
            serviceType: 'Haircut & Styling', 
            duration: '45 Mins', 
            slots: ['10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '06:00 PM'], 
            basePrice: 300, 
            icon: 'Scissors', 
            rating: 4.7, 
            popularity: 88, 
            description: 'Futuristic styling, sonic wash, and laser hair rejuvenation.' 
          },
          { 
            id: 'salon-spa', 
            name: 'Salon Booking - Anti-Stress Facial & Spa', 
            category: 'Salon', 
            salonName: 'Glow Studio Salon',
            stylistName: 'Nisha & Clara', 
            salonAddress: '102 Cross Cut Road',
            city: 'Coimbatore',
            contactNumber: '+91 9876543214',
            email: 'appointment@glowstudio.com',
            googleMapsUrl: 'https://maps.google.com/?q=Glow+Studio+Coimbatore',
            servicesAvailable: ['Haircut', 'Facial', 'Hair Spa', 'Beard Styling'],
            priceRange: '₹300 - ₹1,500',
            serviceType: 'Anti-Stress Facial & Spa', 
            duration: '60 Mins', 
            slots: ['09:00 AM', '11:00 AM', '01:30 PM', '03:30 PM', '05:30 PM'], 
            basePrice: 450, 
            icon: 'Scissors', 
            rating: 4.6, 
            popularity: 85, 
            description: 'Levitating massage beds and micro-gravity nutrient facials.' 
          },
          { 
            id: 'class-yoga', 
            name: 'Online Classes - Holographic Yoga & Pilates', 
            category: 'Classes', 
            instructor: 'Prof. Alok Shastri', 
            subject: 'Ancient Yoga & Breathing',
            duration: '60 Mins',
            seatsAvailable: 15, 
            meetingPlatform: 'Zoom Link',
            contactEmail: 'alok@yogacore.com',
            slots: ['07:00 AM', '09:00 AM', '11:30 AM', '04:30 PM'], 
            basePrice: 150, 
            icon: 'Laptop', 
            rating: 4.8, 
            popularity: 89, 
            description: 'Immersive live-hologram yoga classes focusing on breathing and core strength.' 
          },
          { 
            id: 'class-coding', 
            name: 'Online Classes - AI Development Bootcamp', 
            category: 'Classes', 
            instructor: 'Dr. Sarah Jenkins', 
            subject: 'Advanced Deep Learning',
            duration: '90 Mins',
            seatsAvailable: 30, 
            meetingPlatform: 'Teams Hologram Link',
            contactEmail: 'sarah@aistellar.com',
            slots: ['10:00 AM', '02:00 PM', '06:00 PM'], 
            basePrice: 180, 
            icon: 'Laptop', 
            rating: 4.9, 
            popularity: 94, 
            description: 'Interactive seminars on agentic neural network architectures.' 
          },
          { 
            id: 'event-concert', 
            name: 'Event Booking - VIP Levitating Concert', 
            category: 'Event', 
            eventName: 'VIP Levitating Concert',
            venue: 'Levitating Concert Dome C', 
            organizerName: 'Space-Time Events',
            eventDate: '2026-06-25', 
            contactNumber: '+91 9876543217',
            googleMapsUrl: 'https://maps.google.com/?q=Concert+Dome+Coimbatore',
            availableSeats: 45, 
            slots: ['06:00 PM', '08:30 PM'], 
            basePrice: 1000, 
            icon: 'Sparkles', 
            rating: 4.9, 
            popularity: 99, 
            description: 'Experience standard gravity-defying acoustics and stellar visual projection.' 
          },
          { 
            id: 'event-comedy', 
            name: 'Event Booking - Zero-G Comedy Night', 
            category: 'Event', 
            eventName: 'Zero-G Comedy Night',
            venue: 'The Starlight Comedy Club', 
            organizerName: 'Floating Chuckles Inc',
            eventDate: '2026-06-28', 
            contactNumber: '+91 9876543218',
            googleMapsUrl: 'https://maps.google.com/?q=Starlight+Comedy+Club+Coimbatore',
            availableSeats: 80, 
            slots: ['07:00 PM', '09:30 PM'], 
            basePrice: 400, 
            icon: 'Sparkles', 
            rating: 4.5, 
            popularity: 82, 
            description: 'Laugh out loud as stand-up comics floating mid-air perform their best routines.' 
          }
        ]
      };
    }
  },

  getDynamicPrice: async (serviceId, bookingDate, slot) => {
    try {
      const response = await client.get(`/services/price?serviceId=${serviceId}&bookingDate=${bookingDate}&slot=${slot}`);
      return response.data;
    } catch (err) {
      backendOffline = true;
      const db = getLocalDb();
      
      // Calculate demand based on local bookings
      const matches = db.bookings.filter(
        b => b.service.toLowerCase().includes(serviceId.toLowerCase()) && 
             b.bookingDate === bookingDate && 
             b.slot === slot
      ).length;

      let demandFactor = 1.0;
      let demandLevel = 'Normal';

      if (matches === 0) {
        demandFactor = 0.85;
        demandLevel = 'Low';
      } else if (matches === 1) {
        demandFactor = 1.0;
        demandLevel = 'Normal';
      } else if (matches === 2) {
        demandFactor = 1.25;
        demandLevel = 'Moderate';
      } else if (matches === 3) {
        demandFactor = 1.5;
        demandLevel = 'High';
      } else {
        demandFactor = 1.8;
        demandLevel = 'Peak';
      }

      // Find mock service price
      const servicesList = [
        { id: 'doctor-priya', basePrice: 500 },
        { id: 'doctor-arjun', basePrice: 600 },
        { id: 'gym-morning', basePrice: 200 },
        { id: 'gym-evening', basePrice: 250 },
        { id: 'salon-haircut', basePrice: 300 },
        { id: 'salon-spa', basePrice: 450 },
        { id: 'class-yoga', basePrice: 150 },
        { id: 'class-coding', basePrice: 180 },
        { id: 'event-concert', basePrice: 1000 },
        { id: 'event-comedy', basePrice: 400 }
      ];
      
      const s = servicesList.find(item => item.id === serviceId) || { basePrice: 200 };
      const dynamicBasePrice = Math.round(s.basePrice * demandFactor);
      const serviceFee = 30;
      const gst = Math.round(dynamicBasePrice * 0.18);
      const finalPrice = dynamicBasePrice + serviceFee + gst;

      return {
        success: true,
        data: {
          serviceId,
          bookingDate,
          slot,
          bookingCount: matches,
          basePrice: s.basePrice,
          demandFactor,
          demandLevel,
          dynamicBasePrice,
          serviceFee,
          gst,
          finalPrice
        }
      };
    }
  },

  getWallet: async () => {
    try {
      const response = await client.get('/wallet');
      return response.data;
    } catch (err) {
      backendOffline = true;
      const db = getLocalDb();
      return {
        success: true,
        data: {
          balance: db.balance,
          transactions: db.transactions
        }
      };
    }
  },

  addMoney: async (amount, cardNumber, cvv, expiry) => {
    try {
      const response = await client.post('/wallet/add', { amount, cardNumber, cvv, expiry });
      return response.data;
    } catch (err) {
      backendOffline = true;
      if (err.response && err.response.data) {
        return err.response.data; // Return server validation error if it reached server but failed
      }

      // Check validations client-side
      const topupAmount = Number(amount);
      if (isNaN(topupAmount)) {
        return { success: false, message: 'Invalid top-up amount.' };
      }
      if (topupAmount < 100) {
        return { success: false, message: 'Minimum top-up amount is ₹100.' };
      }
      if (topupAmount > 10000) {
        return { success: false, message: 'Maximum top-up amount is ₹10,000.' };
      }

      const cleanCard = (cardNumber || '').replace(/\s+/g, '');
      if (!/^\d{16}$/.test(cleanCard)) {
        return { success: false, message: 'Invalid Card Number. Must be exactly 16 digits.' };
      }

      const cleanCvv = (cvv || '').trim();
      if (!/^\d{3}$/.test(cleanCvv)) {
        return { success: false, message: 'Invalid CVV. Must be exactly 3 digits.' };
      }

      const cleanExpiry = (expiry || '').trim();
      if (!/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(cleanExpiry)) {
        return { success: false, message: 'Invalid Expiry Date. Must be in MM/YY format.' };
      }

      // Process top-up locally
      const db = getLocalDb();
      db.balance = Number((db.balance + topupAmount).toFixed(2));
      db.transactions.unshift({
        _id: 't_' + Math.random().toString(36).substr(2, 9),
        type: 'TOPUP',
        amount: topupAmount,
        description: `Fund Top-up via Card Ending *${cleanCard.slice(-4)}`,
        timestamp: new Date().toISOString()
      });
      saveLocalDb(db);

      return {
        success: true,
        message: `Successfully loaded ₹${topupAmount} to wallet.`,
        data: {
          balance: db.balance,
          transactions: db.transactions
        }
      };
    }
  },

  getBookings: async () => {
    try {
      const response = await client.get('/bookings');
      return response.data;
    } catch (err) {
      backendOffline = true;
      const db = getLocalDb();
      return {
        success: true,
        data: db.bookings
      };
    }
  },

  bookSlot: async (serviceId, serviceName, bookingDate, slot, finalPrice, paymentMethod = 'WALLET', extraDetails = {}, couponCode = '') => {
    try {
      const response = await client.post('/booking', { serviceId, bookingDate, slot, paymentMethod, extraDetails, couponCode });
      return response.data;
    } catch (err) {
      backendOffline = true;
      if (err.response && err.response.data) {
        return err.response.data;
      }

      const db = getLocalDb();
      if (paymentMethod === 'WALLET') {
        if (db.balance < finalPrice) {
          return {
            success: false,
            message: `Insufficient wallet balance. Slot costs ₹${finalPrice}, but your balance is ₹${db.balance}. Please top up.`
          };
        }
        // Deduct balance
        db.balance = Number((db.balance - finalPrice).toFixed(2));
      }

      // Generate mock booking details
      const bookingId = 'BK-' + Math.random().toString(36).substr(2, 6).toUpperCase();
      
      // Save booking
      const newBooking = {
        _id: 'booking_' + Math.random().toString(36).substr(2, 9),
        service: serviceName,
        slot,
        price: finalPrice,
        bookingDate,
        createdAt: new Date().toISOString(),
        status: 'Confirmed',
        bookingId,
        paymentMethod,
        extraDetails: {
          ...extraDetails,
          couponCode
        },
        userId: db.currentUser._id
      };
      db.bookings.unshift(newBooking);

      // Save transaction
      db.transactions.unshift({
        _id: 't_' + Math.random().toString(36).substr(2, 9),
        userId: db.currentUser._id,
        type: 'PAYMENT',
        amount: finalPrice,
        description: `Booked ${serviceName} (${slot} on ${bookingDate}) via ${paymentMethod}`,
        timestamp: new Date().toISOString()
      });

      saveLocalDb(db);

      return {
        success: true,
        message: 'Booking confirmed successfully!',
        data: {
          booking: newBooking,
          walletBalance: db.balance
        }
      };
    }
  },

  register: async (name, email, password) => {
    try {
      const response = await client.post('/auth/register', { name, email, password });
      if (response.data.success && response.data.data?.token) {
        localStorage.setItem('booko_auth_token', response.data.data.token);
        localStorage.setItem('booko_current_user', JSON.stringify(response.data.data.user));
      }
      return response.data;
    } catch (err) {
      if (err.response && err.response.data) {
        return err.response.data;
      }
      backendOffline = true;
      initLocalDb();
      const users = JSON.parse(localStorage.getItem('booko_users')) || [];
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, message: 'A user with this email already exists locally.' };
      }
      const newUser = {
        _id: 'user_' + Math.random().toString(36).substr(2, 9),
        name,
        email,
        password,
        walletBalance: 0.00
      };
      users.push(newUser);
      localStorage.setItem('booko_users', JSON.stringify(users));
      localStorage.setItem('booko_current_user', JSON.stringify(newUser));
      localStorage.setItem('booko_auth_token', 'offline_token_' + newUser._id);
      return {
        success: true,
        message: 'Account registered locally (Offline Fallback)!',
        data: {
          token: 'offline_token_' + newUser._id,
          user: newUser
        }
      };
    }
  },

  login: async (email, password) => {
    try {
      const response = await client.post('/auth/login', { email, password });
      if (response.data.success && response.data.data?.token) {
        localStorage.setItem('booko_auth_token', response.data.data.token);
        localStorage.setItem('booko_current_user', JSON.stringify(response.data.data.user));
      }
      return response.data;
    } catch (err) {
      if (err.response && err.response.data) {
        return err.response.data;
      }
      backendOffline = true;
      initLocalDb();
      const users = JSON.parse(localStorage.getItem('booko_users')) || [];
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if (!user) {
        return { success: false, message: 'Invalid local credentials.' };
      }
      localStorage.setItem('booko_current_user', JSON.stringify(user));
      localStorage.setItem('booko_auth_token', 'offline_token_' + user._id);
      return {
        success: true,
        message: 'Logged in locally (Offline Fallback)!',
        data: {
          token: 'offline_token_' + user._id,
          user
        }
      };
    }
  },

  logout: async () => {
    try {
      await client.post('/auth/logout');
    } catch (err) {
      console.warn('Backend logout call failed, clearing local session.', err.message);
    } finally {
      localStorage.removeItem('booko_auth_token');
      localStorage.removeItem('booko_current_user');
    }
    return { success: true, message: 'Logged out successfully!' };
  },

  getCurrentUser: () => {
    try {
      const userStr = localStorage.getItem('booko_current_user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }
};
