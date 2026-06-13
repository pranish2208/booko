import mongoose from 'mongoose';
import { getDbMode, getMemoryDb, firestoreRequest, toFirestoreJSON, fromFirestoreJSON } from '../config/db.js';

const TransactionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  type: { type: String, enum: ['TOPUP', 'PAYMENT'], required: true },
  amount: { type: Number, required: true },
  description: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

const TransactionModel = mongoose.models.Transaction || mongoose.model('Transaction', TransactionSchema);

export const getTransactions = async (userId = 'default_user') => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    try {
      const res = await firestoreRequest('/transactions', 'GET');
      if (!res.documents) return [];
      
      return res.documents
        .map(doc => fromFirestoreJSON(doc))
        .filter(t => t && t.userId === userId)
        .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
    } catch (error) {
      console.error('Error fetching transactions from Firestore:', error.message);
      return [];
    }
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    return db.transactions
      .filter(t => t.userId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  return await TransactionModel.find({ userId }).sort({ timestamp: -1 });
};

export const createTransaction = async (transactionData) => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    const firestoreData = {
      ...transactionData,
      timestamp: new Date().toISOString()
    };
    
    const doc = await firestoreRequest('/transactions', 'POST', toFirestoreJSON(firestoreData));
    return fromFirestoreJSON(doc);
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    const newTransaction = {
      _id: 't_' + Math.random().toString(36).substr(2, 9),
      ...transactionData,
      timestamp: new Date()
    };
    db.transactions.push(newTransaction);
    return newTransaction;
  }

  return await TransactionModel.create(transactionData);
};

export default TransactionModel;
