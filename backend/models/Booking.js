import mongoose from 'mongoose';
import { getDbMode, getMemoryDb, firestoreRequest, toFirestoreJSON, fromFirestoreJSON } from '../config/db.js';

const BookingSchema = new mongoose.Schema({
  service: { type: String, required: true },
  slot: { type: String, required: true },
  price: { type: Number, required: true },
  bookingDate: { type: String, required: true },
  userId: { type: String, required: true },
  status: { type: String, default: 'Confirmed' },
  bookingId: { type: String },
  paymentMethod: { type: String, default: 'WALLET' },
  extraDetails: { type: Object }
}, { timestamps: true });

const BookingModel = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);

export const getBookings = async (userId = 'default_user') => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    try {
      const res = await firestoreRequest('/bookings', 'GET');
      if (!res.documents) return [];
      
      return res.documents
        .map(doc => fromFirestoreJSON(doc))
        .filter(b => b && b.userId === userId)
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } catch (error) {
      console.error('Error fetching bookings from Firestore:', error.message);
      return [];
    }
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    return db.bookings.filter(b => b.userId === userId);
  }

  return await BookingModel.find({ userId }).sort({ createdAt: -1 });
};

export const getSlotBookingCount = async (service, bookingDate, slot) => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    try {
      const res = await firestoreRequest('/bookings', 'GET');
      if (!res.documents) return 0;

      return res.documents
        .map(doc => fromFirestoreJSON(doc))
        .filter(b => 
          b && 
          b.service && 
          b.service.toLowerCase().includes(service.toLowerCase()) && 
          b.bookingDate === bookingDate && 
          b.slot === slot
        ).length;
    } catch (error) {
      console.error('Error counting bookings from Firestore:', error.message);
      return 0;
    }
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    return db.bookings.filter(
      b => b.service.toLowerCase() === service.toLowerCase() && 
           b.bookingDate === bookingDate && 
           b.slot === slot
    ).length;
  }

  return await BookingModel.countDocuments({ service, bookingDate, slot });
};

export const createNewBooking = async (bookingData) => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    const firestoreData = {
      ...bookingData,
      createdAt: new Date().toISOString(),
      status: 'Confirmed'
    };
    
    const doc = await firestoreRequest('/bookings', 'POST', toFirestoreJSON(firestoreData));
    return fromFirestoreJSON(doc);
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    const newBooking = {
      _id: 'booking_' + Math.random().toString(36).substr(2, 9),
      ...bookingData,
      createdAt: new Date(),
      status: 'Confirmed'
    };
    db.bookings.push(newBooking);
    return newBooking;
  }

  return await BookingModel.create(bookingData);
};

export const getBooking = async (id) => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    try {
      const doc = await firestoreRequest(`/bookings/${id}`, 'GET');
      return fromFirestoreJSON(doc);
    } catch (error) {
      return null;
    }
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    return db.bookings.find(b => b._id === id || b.bookingId === id) || null;
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return await BookingModel.findOne({ bookingId: id });
  }
  return await BookingModel.findOne({ $or: [{ _id: id }, { bookingId: id }] });
};

export default BookingModel;
