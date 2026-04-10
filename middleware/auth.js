const jwt = require('jsonwebtoken');

// In-memory database fallback (shared with auth routes)
let inMemoryUsers = [
  {
    _id: 'user1',
    name: 'Dr. Sarah Johnson',
    email: 'sarah.johnson@cityclinic.com',
    clinic: 'City General Clinic',
    password: '$2a$10$gQ0izpOIuzO2URwKIq0eNeJWsSg4gfqyr3aURVcOwqlLOVoyDPtb6', // 'password123' hashed
    role: 'admin',
    createdAt: new Date()
  },
  {
    _id: 'user2',
    name: 'Dr. Michael Chen',
    email: 'michael.chen@healthcareplus.com',
    clinic: 'Healthcare Plus',
    password: '$2a$10$gQ0izpOIuzO2URwKIq0eNeJWsSg4gfqyr3aURVcOwqlLOVoyDPtb6', // 'password123' hashed
    role: 'user',
    createdAt: new Date()
  }
];

// Check if using in-memory DB
const isInMemory = () => !require('mongoose').connection.readyState;

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');

    if (isInMemory()) {
      // In-memory user lookup
      const user = inMemoryUsers.find(u => u._id === decoded.userId);
      if (!user) {
        return res.status(401).json({ error: 'Invalid token.' });
      }
      req.user = user;
    } else {
      // MongoDB user lookup
      const User = require('../models/User');
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({ error: 'Invalid token.' });
      }
      req.user = user;
    }

    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};

module.exports = { auth, inMemoryUsers };