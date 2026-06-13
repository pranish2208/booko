import { updateUserBalance } from '../models/User.js';
import { getTransactions, createTransaction } from '../models/Transaction.js';

export const getWallet = async (req, res) => {
  try {
    const user = req.user;
    const transactions = await getTransactions(user._id);

    return res.status(200).json({
      success: true,
      data: {
        balance: user.walletBalance,
        transactions
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addMoney = async (req, res) => {
  try {
    const { amount, cardNumber, cvv, expiry } = req.body;

    // Validate Amount
    const topupAmount = Number(amount);
    if (isNaN(topupAmount)) {
      return res.status(400).json({ success: false, message: 'Invalid top-up amount.' });
    }

    if (topupAmount < 100) {
      return res.status(400).json({ success: false, message: 'Minimum top-up amount is ₹100.' });
    }

    if (topupAmount > 10000) {
      return res.status(400).json({ success: false, message: 'Maximum top-up amount is ₹10,000.' });
    }

    // Card Number Validation (16 digits only)
    const cleanCard = (cardNumber || '').replace(/\s+/g, '');
    if (!/^\d{16}$/.test(cleanCard)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid Card Number. Must be exactly 16 digits.' 
      });
    }

    // CVV Validation (3 digits only)
    const cleanCvv = (cvv || '').trim();
    if (!/^\d{3}$/.test(cleanCvv)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid CVV. Must be exactly 3 digits.' 
      });
    }

    // Expiry Validation (MM/YY format)
    const cleanExpiry = (expiry || '').trim();
    if (!/^(0[1-9]|1[0-2])\/?([0-9]{2})$/.test(cleanExpiry)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid Expiry Date. Must be in MM/YY format.' 
      });
    }

    // Parse MM/YY to make sure it is in the future
    const [month, year] = cleanExpiry.split('/').map(val => parseInt(val, 10));
    const currentYearShort = parseInt(new Date().getFullYear().toString().slice(-2), 10);
    const currentMonth = new Date().getMonth() + 1; // 1-indexed

    if (year < currentYearShort || (year === currentYearShort && month < currentMonth)) {
      return res.status(400).json({ 
        success: false, 
        message: 'This card has already expired.' 
      });
    }

    // Perform Top-Up
    const user = req.user;
    const updatedUser = await updateUserBalance(user.email, topupAmount);
    
    // Log transaction
    await createTransaction({
      userId: user._id,
      type: 'TOPUP',
      amount: topupAmount,
      description: `Fund Top-up via Card Ending *${cleanCard.slice(-4)}`
    });

    const transactions = await getTransactions(user._id);

    return res.status(200).json({
      success: true,
      message: `Successfully loaded ₹${topupAmount} to wallet.`,
      data: {
        balance: updatedUser.walletBalance,
        transactions
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
