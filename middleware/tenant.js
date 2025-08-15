const Hotel = require('../models/Hotel');

// Extract hotel slug from URL and validate tenant
const extractTenant = async (req, res, next) => {
  try {
    const hotelSlug = req.params.hotelSlug || req.headers['x-hotel-slug'];
    
    if (!hotelSlug) {
      return res.status(400).json({ error: 'Hotel identifier required' });
    }

    const hotel = await Hotel.findBySlug(hotelSlug);
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found' });
    }

    req.hotel = hotel;
    req.hotelId = hotel.id;
    next();
  } catch (error) {
    console.error('Tenant extraction error:', error);
    res.status(500).json({ error: 'Failed to identify hotel' });
  }
};

// Ensure admin user belongs to the hotel
const requireHotelAdmin = (req, res, next) => {
  if (!req.user || !req.user.is_admin) {
    return res.status(403).json({ error: 'Admin access required' });
  }

  if (req.hotel && req.hotel.owner_user_id !== req.user.id) {
    return res.status(403).json({ error: 'Access denied for this hotel' });
  }

  next();
};

module.exports = {
  extractTenant,
  requireHotelAdmin
};