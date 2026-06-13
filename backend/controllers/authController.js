import crypto from 'crypto';
import { getUserByEmail, createUser, verifyPassword } from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'stellar-super-secret-key-1357';

// Custom JWT sign helper
export const generateToken = (payload) => {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${data}`)
    .digest('base64url');
  return `${header}.${data}.${signature}`;
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'All fields (name, email, password) are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'A user with this email already exists.' });
    }

    // Create user with starting balance 0.00
    const user = await createUser({ name, email, password, walletBalance: 0.00 });
    
    // Sign token
    const token = generateToken({ userId: user._id, email: user.email });

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully!',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          walletBalance: user.walletBalance
        }
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid credentials.' });
    }

    const passwordMatch = verifyPassword(password, user.password);
    if (!passwordMatch) {
      return res.status(400).json({ success: false, message: 'Invalid credentials.' });
    }

    // Sign token
    const token = generateToken({ userId: user._id, email: user.email });

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully!',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          walletBalance: user.walletBalance
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  // Discard token on client side. Simple success confirmation here.
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully!'
  });
};
