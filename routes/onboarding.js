const express = require('express');
const Hotel = require('../models/Hotel');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create new hotel (onboarding)
router.post('/create-hotel', authenticateToken, async (req, res) => {
  try {
    const { name, slug, description, address, city, country } = req.body;
    
    // Check if slug is available
    const existingHotel = await Hotel.findBySlug(slug);
    if (existingHotel) {
      return res.status(400).json({ error: 'Hotel slug already taken' });
    }
    
    const hotelData = {
      slug,
      name,
      description,
      address,
      city,
      country,
      rating: 0,
      image_url: '',
      amenities: [],
      owner_user_id: req.user.id
    };
    
    const hotelId = await Hotel.create(hotelData);
    
    // Update user to admin
    const { pool } = require('../config/database');
    await pool.execute(
      'UPDATE users SET is_admin = TRUE WHERE id = ?',
      [req.user.id]
    );
    
    const hotel = await Hotel.findById(hotelId);
    res.status(201).json({ hotel, message: 'Hotel created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;