import mongoose from 'mongoose';

let mode = 'MEMORY'; // 'MEMORY', 'MONGODB', or 'FIRESTORE'
let googleApiKey = '';
let googleProjectId = '';

let memoryDb = {
  users: [
    {
      _id: 'default_user',
      name: 'Cosmo Navigator',
      email: 'cosmo@stellar.io',
      walletBalance: 0.00
    }
  ],
  bookings: [],
  transactions: [
    {
      _id: 't_init',
      userId: 'default_user',
      type: 'TOPUP',
      amount: 0.00,
      description: 'Zero-gravity Wallet Active',
      timestamp: new Date()
    }
  ]
};

// Custom Firestore Serializers
export const toFirestoreJSON = (obj) => {
  const fields = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val === undefined || val === null || key === '_id') continue;
    if (typeof val === 'string') {
      fields[key] = { stringValue: val };
    } else if (typeof val === 'number') {
      fields[key] = { doubleValue: val };
    } else if (typeof val === 'boolean') {
      fields[key] = { booleanValue: val };
    } else if (val instanceof Date) {
      fields[key] = { timestampValue: val.toISOString() };
    } else if (typeof val === 'object') {
      fields[key] = { stringValue: JSON.stringify(val) };
    }
  }
  return { fields };
};

export const fromFirestoreJSON = (doc) => {
  if (!doc || !doc.fields) return null;
  const obj = {};
  if (doc.name) {
    const parts = doc.name.split('/');
    obj._id = parts[parts.length - 1];
  }
  for (const [key, valObj] of Object.entries(doc.fields)) {
    if ('stringValue' in valObj) {
      obj[key] = valObj.stringValue;
    } else if ('doubleValue' in valObj) {
      obj[key] = Number(valObj.doubleValue);
    } else if ('integerValue' in valObj) {
      obj[key] = Number(valObj.integerValue);
    } else if ('booleanValue' in valObj) {
      obj[key] = valObj.booleanValue;
    } else if ('timestampValue' in valObj) {
      obj[key] = valObj.timestampValue;
    }
  }
  return obj;
};

// Firestore REST call helper
export const firestoreRequest = async (path, method = 'GET', body = null) => {
  const url = `https://firestore.googleapis.com/v1/projects/${googleProjectId}/databases/(default)/documents${path}?key=${googleApiKey}`;
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Firestore REST API Error: Status ${response.status} - ${errText}`);
  }
  return await response.json();
};

export const connectDB = async () => {
  googleApiKey = process.env.GOOGLE_API_KEY;
  googleProjectId = process.env.GOOGLE_PROJECT_ID;

  if (googleApiKey && googleProjectId) {
    console.log('🛸 Attempting Google Cloud Platform Firestore Core connection...');
    try {
      // Test firestore endpoint by checking/upserting default user document
      try {
        const testRes = await firestoreRequest('/users/default_user', 'GET');
        console.log('🛸 Connected to Google Cloud Firestore successfully.');
        mode = 'FIRESTORE';
      } catch (err) {
        if (err.message.includes('Status 404')) {
          console.log('🛸 Default user not found in Google Cloud Firestore. Initializing user record...');
          // Initialize default user
          const defaultUser = {
            name: 'Cosmo Navigator',
            email: 'cosmo@stellar.io',
            walletBalance: 0.00
          };
          await firestoreRequest('/users/default_user', 'PATCH', toFirestoreJSON(defaultUser));
          console.log('🛸 Default user document created in Firestore successfully.');
          mode = 'FIRESTORE';
        } else {
          throw err;
        }
      }
      return;
    } catch (error) {
      console.log('⚠️ Google Cloud Firestore connection check failed. Falling back...');
      console.log(`Error detail: ${error.message}`);
    }
  }

  // Fallback to MongoDB
  const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/booko';
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000
    });
    console.log('🛸 Connected to MongoDB database successfully.');
    mode = 'MONGODB';
  } catch (error) {
    console.log('⚠️ MongoDB connection failed. Falling back to Stellar In-Memory Database.');
    mode = 'MEMORY';
  }
};

export const getDbMode = () => mode;
export const getMemoryDb = () => memoryDb;
