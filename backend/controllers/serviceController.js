import { getSlotBookingCount } from '../models/Booking.js';

export const SERVICES = [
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
];

export const getServices = async (req, res) => {
  try {
    return res.status(200).json({ success: true, data: SERVICES });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const calculateDynamicPrice = async (req, res) => {
  try {
    const { serviceId, bookingDate, slot } = req.query;
    
    if (!serviceId || !bookingDate || !slot) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing parameters: serviceId, bookingDate, and slot are required.' 
      });
    }

    const service = SERVICES.find(s => s.id === serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    // Calculate booking count for this slot to compute dynamic demand
    const bookingCount = await getSlotBookingCount(serviceId, bookingDate, slot);

    let demandFactor = 1.0;
    let demandLevel = 'Normal';

    if (bookingCount === 0) {
      demandFactor = 0.85; // Low demand discount
      demandLevel = 'Low';
    } else if (bookingCount === 1) {
      demandFactor = 1.00; // Normal demand
      demandLevel = 'Normal';
    } else if (bookingCount === 2) {
      demandFactor = 1.25; // Moderate increase
      demandLevel = 'Moderate';
    } else if (bookingCount === 3) {
      demandFactor = 1.50; // High demand
      demandLevel = 'High';
    } else {
      demandFactor = 1.80; // Peak demand
      demandLevel = 'Peak';
    }

    // Pricing components
    const basePrice = service.basePrice;
    const dynamicBasePrice = Math.round(basePrice * demandFactor);
    const serviceFee = 30;
    const gst = Math.round(dynamicBasePrice * 0.18);
    const finalPrice = dynamicBasePrice + serviceFee + gst;

    return res.status(200).json({
      success: true,
      data: {
        serviceId,
        serviceName: service.name,
        bookingDate,
        slot,
        bookingCount,
        basePrice,
        demandFactor,
        demandLevel,
        dynamicBasePrice,
        serviceFee,
        gst,
        finalPrice
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
