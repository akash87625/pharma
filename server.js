const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const authRoutes = require('./routes/auth');
const medicineRoutes = require('./routes/medicines');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmaflow';
const DEMO_IN_MEMORY = process.env.DEMO_IN_MEMORY === 'true';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

async function connectDatabase() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('✅ MongoDB connected successfully');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    if (DEMO_IN_MEMORY) {
      console.log('🔄 DEMO_IN_MEMORY=true, continuing with in-memory fallback');
      return;
    }
    console.error('🛑 MongoDB is required. Start MongoDB (or set MONGODB_URI) and restart.');
    process.exit(1);
  }
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'PharmaFlow API is running' });
});

// Convenience route so direct /babysit hits don't return 404.
app.get('/babysit', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Babysit is an agent workflow, not an API endpoint.',
    endpoints: ['/api/health', '/api/auth', '/api/medicines']
  });
});

// Allow deep links in browser-based usage while keeping /api untouched.
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, 'index.html'));
});

connectDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});