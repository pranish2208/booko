import express from 'express';
import { getServices, calculateDynamicPrice } from '../controllers/serviceController.js';
import { getWallet, addMoney } from '../controllers/walletController.js';
import { getMyBookings, bookSlot, getBookingById } from '../controllers/bookingController.js';
import { register, login, logout } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { updateUserBalance } from '../models/User.js';
import { createTransaction } from '../models/Transaction.js';

const router = express.Router();

// Services routes
router.get('/services', getServices);
router.get('/services/price', calculateDynamicPrice);

// Auth routes
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/logout', logout);

// Wallet routes (Protected)
router.get('/wallet', requireAuth, getWallet);
router.post('/wallet/add', requireAuth, addMoney);

// Post /wallet/pay: custom/manual payment deduction API if needed (Protected)
router.post('/wallet/pay', requireAuth, async (req, res) => {
  try {
    const { amount, description } = req.body;
    const deductAmount = Number(amount);
    if (isNaN(deductAmount) || deductAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid payment amount.' });
    }

    const user = req.user;
    if (user.walletBalance < deductAmount) {
      return res.status(400).json({ success: false, message: 'Insufficient balance.' });
    }

    const updatedUser = await updateUserBalance(user.email, -deductAmount);
    await createTransaction({
      userId: user._id,
      type: 'PAYMENT',
      amount: deductAmount,
      description: description || 'Custom Wallet Deduction'
    });

    return res.status(200).json({
      success: true,
      message: `Deducted ₹${deductAmount} from wallet.`,
      balance: updatedUser.walletBalance
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Bookings routes (Protected)
router.get('/bookings', requireAuth, getMyBookings);
router.get('/bookings/:id', requireAuth, getBookingById);
router.post('/booking', requireAuth, bookSlot);

export default router;
