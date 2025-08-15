const express = require('express');
const Hotel = require('../models/Hotel');
const RoomType = require('../models/RoomType');
const Booking = require('../models/Booking');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Apply authentication and admin middleware to all routes
router.use(authenticateToken);
router.use(requireAdmin);

// Hotels CRUD
router.post('/hotels', async (req, res) => {
  try {
    const hotelId = await Hotel.create(req.body);
    const hotel = await Hotel.findById(hotelId);
    res.status(201).json(hotel);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/hotels', async (req, res) => {
  try {
    const hotels = await Hotel.findAll(req.query);
    res.json(hotels);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/hotels/:id', async (req, res) => {
  try {
    const updated = await Hotel.update(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    const hotel = await Hotel.findById(req.params.id);
    res.json(hotel);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/hotels/:id', async (req, res) => {
  try {
    const deleted = await Hotel.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Room Types CRUD
router.post('/room-types', async (req, res) => {
  try {
    const roomTypeId = await RoomType.create(req.body);
    const roomType = await RoomType.findById(roomTypeId);
    res.status(201).json(roomType);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/room-types/:id', async (req, res) => {
  try {
    const updated = await RoomType.update(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Room type not found' });
    }
    const roomType = await RoomType.findById(req.params.id);
    res.json(roomType);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/room-types/:id', async (req, res) => {
  try {
    const deleted = await RoomType.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Room type not found' });
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bookings CRUD
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.findAll(req.query);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/bookings/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Booking.updateStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    const booking = await Booking.findById(req.params.id);
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Monthly booking report
router.get('/reports/monthly/:hotelId', async (req, res) => {
  try {
    const { hotelId } = req.params;
    const { year, month } = req.query;
    
    const startDate = `${year}-${month.padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];
    
    const bookings = await Booking.findAll({
      hotel_id: hotelId,
      start_date: startDate,
      end_date: endDate
    });
    
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((sum, booking) => sum + parseFloat(booking.total_amount), 0);
    
    res.json({
      hotel_id: hotelId,
      period: `${year}-${month}`,
      total_bookings: totalBookings,
      total_revenue: totalRevenue,
      bookings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;