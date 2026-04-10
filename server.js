const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const medicineRoutes = require('./routes/medicines');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection with fallback
let useInMemoryDB = false;
const inMemoryDB = {
  users: [],
  medicines: []
};

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pharmaflow', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected successfully'))
.catch(err => {
  console.error('❌ MongoDB connection failed:', err.message);
  console.log('🔄 Falling back to in-memory database for demo purposes');
  useInMemoryDB = true;
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'PharmaFlow API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});