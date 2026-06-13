import { updateUserBalance } from '../models/User.js';
import { getBookings, getSlotBookingCount, createNewBooking, getBooking } from '../models/Booking.js';
import { createTransaction } from '../models/Transaction.js';
import { SERVICES } from './serviceController.js';

export const getMyBookings = async (req, res) => {
  try {
    const user = req.user;
    const bookings = await getBookings(user._id);
    return res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const bookSlot = async (req, res) => {
  try {
    const { serviceId, bookingDate, slot, paymentMethod = 'WALLET', extraDetails = {}, couponCode = '' } = req.body;

    if (!serviceId || !bookingDate || !slot) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing booking details: serviceId, bookingDate, and slot are required.' 
      });
    }

    const service = SERVICES.find(s => s.id === serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Selected service not found.' });
    }

    // Get live demand and calculate final price
    const bookingCount = await getSlotBookingCount(serviceId, bookingDate, slot);
    
    let demandFactor = 1.0;
    if (bookingCount === 0) {
      demandFactor = 0.85;
    } else if (bookingCount === 1) {
      demandFactor = 1.00;
    } else if (bookingCount === 2) {
      demandFactor = 1.25;
    } else if (bookingCount === 3) {
      demandFactor = 1.50;
    } else {
      demandFactor = 1.80;
    }

    const dynamicBasePrice = Math.round(service.basePrice * demandFactor);
    let discountAmount = 0;
    const cleanCoupon = (couponCode || '').trim().toUpperCase();
    if (cleanCoupon === 'STELLAR20') {
      discountAmount = Math.round(dynamicBasePrice * 0.20);
    } else if (cleanCoupon === 'WELCOME50') {
      discountAmount = Math.round(dynamicBasePrice * 0.50);
    }
    
    const discountedBasePrice = Math.max(0, dynamicBasePrice - discountAmount);
    const serviceFee = 30;
    const gst = Math.round(discountedBasePrice * 0.18);
    const finalPrice = discountedBasePrice + serviceFee + gst;

    const user = req.user;
    let updatedUser = user;

    if (paymentMethod === 'WALLET') {
      // Check user wallet
      if (user.walletBalance < finalPrice) {
        return res.status(400).json({ 
          success: false, 
          message: `Insufficient wallet balance. Slot costs ₹${finalPrice}, but your balance is ₹${user.walletBalance}. Please top up.` 
        });
      }
      // Process payment (deduct balance)
      updatedUser = await updateUserBalance(user.email, -finalPrice);
    }

    // Generate simulated Booking ID
    const bookingId = 'BK-' + Math.random().toString(36).substr(2, 6).toUpperCase();

    // Save booking with all metadata
    const booking = await createNewBooking({
      service: service.name,
      slot,
      price: finalPrice,
      bookingDate,
      userId: user._id,
      bookingId,
      paymentMethod,
      extraDetails: {
        ...extraDetails,
        couponCode: cleanCoupon || undefined,
        discountAmount: discountAmount || undefined,
        specialistName: service.doctorName || service.trainerName || service.stylistName || service.availableStylists || service.instructor || service.venue || 'Staff'
      }
    });

    // Create wallet transaction record for the ledger
    await createTransaction({
      userId: user._id,
      type: 'PAYMENT',
      amount: finalPrice,
      description: `Booked ${service.name} (${slot} on ${bookingDate}) via ${paymentMethod}`
    });

    return res.status(200).json({
      success: true,
      message: 'Booking confirmed successfully!',
      data: {
        booking,
        walletBalance: updatedUser.walletBalance
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const booking = await getBooking(id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Authorization check
    if (booking.userId !== user._id && booking.userId !== 'default_user') {
      return res.status(403).json({ success: false, message: 'Unauthorized access to this booking.' });
    }

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
