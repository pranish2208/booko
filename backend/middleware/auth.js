import crypto from 'crypto';
import { getUserById } from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'stellar-super-secret-key-1357';

// Custom JWT verify helper
export const verifyToken = (token) => {
  try {
    const [header, data, signature] = token.split('.');
    if (!header || !data || !signature) return null;
    
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${data}`)
      .digest('base64url');
      
    if (signature !== expectedSignature) return null;
    
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    return payload;
  } catch (err) {
    console.error('Error verifying custom JWT token:', err.message);
    return null;
  }
};

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authorization token required.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({ success: false, message: 'Authorization token is invalid or expired.' });
    }

    const user = await getUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User associated with this token not found.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Internal server authorization error.' });
  }
};
