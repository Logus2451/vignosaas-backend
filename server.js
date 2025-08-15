const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const { testConnection, initializeDatabase } = require('./config/database');
const authRoutes = require('./routes/auth');
const hotelRoutes = require('./routes/hotels');
const bookingRoutes = require('./routes/bookings');
const adminRoutes = require('./routes/admin');
const tenantRoutes = require('./routes/tenant');
const onboardingRoutes = require('./routes/onboarding');
const platformRoutes = require('./routes/platform');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ credentials: true }));
app.use(express.json());
app.use(cookieParser());

// CSRF Protection (disabled for development)
if (process.env.NODE_ENV === 'production') {
  const { csrfProtection, setCSRFToken } = require('./middleware/csrf');
  app.use(setCSRFToken);
  app.use('/api', csrfProtection);
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/platform', platformRoutes);

// Multi-tenant routes (VignoSaaS structure)
app.use('/', tenantRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Hotel Booking API is running' });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const startServer = async () => {
  try {
    await testConnection();
    await initializeDatabase();
    
    // Seed sample data in development
    if (process.env.NODE_ENV !== 'production') {
      const { seedSampleData } = require('./seeders/sampleData');
      await seedSampleData();
    }
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 API Health: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();