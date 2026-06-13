import mongoose from 'mongoose';
import crypto from 'crypto';
import { getDbMode, getMemoryDb, firestoreRequest, toFirestoreJSON, fromFirestoreJSON } from '../config/db.js';

// Password Utility Functions (using native crypto)
export const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
};

export const verifyPassword = (password, storedPassword) => {
  if (!storedPassword) return false;
  const parts = storedPassword.split(':');
  if (parts.length !== 2) return false;
  const [salt, hash] = parts;
  const verifyHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return hash === verifyHash;
};

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  walletBalance: { type: Number, default: 0 }
}, { timestamps: true });

const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);

// Retrieve default user or fallback
export const getUser = async (email = 'cosmo@stellar.io') => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    try {
      const doc = await firestoreRequest('/users/default_user', 'GET');
      return fromFirestoreJSON(doc);
    } catch (error) {
      console.error('Error getting user from Firestore:', error.message);
      const defaultUser = { name: 'Cosmo Navigator', email, walletBalance: 0.00 };
      const doc = await firestoreRequest('/users/default_user', 'PATCH', toFirestoreJSON(defaultUser));
      return fromFirestoreJSON(doc);
    }
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    let user = db.users.find(u => u.email === email);
    if (!user) {
      user = { _id: 'default_user', name: 'Cosmo Navigator', email, walletBalance: 0.00 };
      db.users.push(user);
    }
    return user;
  }
  
  let user = await UserModel.findOne({ email });
  if (!user) {
    user = await UserModel.create({
      name: 'Cosmo Navigator',
      email,
      walletBalance: 0.00
    });
  }
  return user;
};

// Retrieve any user by email
export const getUserByEmail = async (email) => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    try {
      const docId = email.replace(/[^a-zA-Z0-9]/g, '_');
      const doc = await firestoreRequest(`/users/${docId}`, 'GET');
      return fromFirestoreJSON(doc);
    } catch (error) {
      return null;
    }
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    return db.users.find(u => u.email === email) || null;
  }

  return await UserModel.findOne({ email });
};

// Retrieve user by ID
export const getUserById = async (id) => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    try {
      const doc = await firestoreRequest(`/users/${id}`, 'GET');
      return fromFirestoreJSON(doc);
    } catch (error) {
      return null;
    }
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    return db.users.find(u => u._id === id) || null;
  }

  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return await UserModel.findById(id);
};

// Create a new user with default balance
export const createUser = async ({ name, email, password, walletBalance = 0.00 }) => {
  const mode = getDbMode();
  const encryptedPassword = hashPassword(password);

  if (mode === 'FIRESTORE') {
    const docId = email.replace(/[^a-zA-Z0-9]/g, '_');
    const newUser = {
      name,
      email,
      password: encryptedPassword,
      walletBalance
    };
    const doc = await firestoreRequest(`/users/${docId}`, 'PATCH', toFirestoreJSON(newUser));
    return fromFirestoreJSON(doc);
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    const newUser = {
      _id: 'user_' + Math.random().toString(36).substr(2, 9),
      name,
      email,
      password: encryptedPassword,
      walletBalance
    };
    db.users.push(newUser);
    return newUser;
  }

  return await UserModel.create({
    name,
    email,
    password: encryptedPassword,
    walletBalance
  });
};

export const updateUserBalance = async (email, amount) => {
  const mode = getDbMode();

  if (mode === 'FIRESTORE') {
    const user = await getUserByEmail(email);
    const newBalance = Number((user.walletBalance + amount).toFixed(2));
    const docId = email.replace(/[^a-zA-Z0-9]/g, '_');
    
    const patchBody = {
      fields: {
        walletBalance: { doubleValue: newBalance }
      }
    };
    
    const updatedDoc = await firestoreRequest(
      `/users/${docId}?updateMask.fieldPaths=walletBalance`, 
      'PATCH', 
      patchBody
    );
    
    return fromFirestoreJSON(updatedDoc);
  }

  if (mode === 'MEMORY') {
    const db = getMemoryDb();
    const user = db.users.find(u => u.email === email);
    if (user) {
      user.walletBalance = Number((user.walletBalance + amount).toFixed(2));
      return user;
    }
    throw new Error('User not found in memory database');
  }

  const user = await UserModel.findOne({ email });
  if (user) {
    user.walletBalance = Number((user.walletBalance + amount).toFixed(2));
    await user.save();
    return user;
  }
  throw new Error('User not found');
};

export default UserModel;
