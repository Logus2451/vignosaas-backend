const express = require('express');
const Hotel = require('../models/Hotel');
const RoomType = require('../models/RoomType');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const { authenticateToken } = require('../middleware/auth');
const { extractTenant, requireHotelAdmin } = require('../middleware/tenant');

const router = express.Router();

// Public booking page routes - /:hotelSlug
router.get('/:hotelSlug', extractTenant, async (req, res) => {
  try {
    res.json({
      hotel: req.hotel,
      message: 'Hotel booking page'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:hotelSlug/room-types', extractTenant, async (req, res) => {
  try {
    const roomTypes = await RoomType.findByHotelId(req.hotelId);
    res.json(roomTypes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:hotelSlug/room-types/:roomTypeId/available-rooms', extractTenant, async (req, res) => {
  try {
    const { checkIn, checkOut } = req.query;
    const rooms = await Room.findAvailableByRoomType(
      req.params.roomTypeId,
      checkIn,
      checkOut
    );
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Booking creation for specific hotel
router.post('/:hotelSlug/bookings', extractTenant, authenticateToken, async (req, res) => {
  try {
    const bookingData = {
      ...req.body,
      user_id: req.user.id
    };
    
    const bookingId = await Booking.create(bookingData);
    const booking = await Booking.findById(bookingId);
    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin routes - /:hotelSlug/admin
router.use('/:hotelSlug/admin', extractTenant, authenticateToken, requireHotelAdmin);

router.get('/:hotelSlug/admin/dashboard', async (req, res) => {
  try {
    const [roomTypes, bookings] = await Promise.all([
      RoomType.findByHotelId(req.hotelId),
      Booking.findAll({ hotel_id: req.hotelId })
    ]);
    
    res.json({
      hotel: req.hotel,
      room_types: roomTypes,
      bookings: bookings,
      stats: {
        total_room_types: roomTypes.length,
        total_bookings: bookings.length,
        total_revenue: bookings.reduce((sum, b) => sum + parseFloat(b.total_amount), 0)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:hotelSlug/admin/room-types', async (req, res) => {
  try {
    const roomTypeData = {
      ...req.body,
      hotel_id: req.hotelId
    };
    
    const roomTypeId = await RoomType.create(roomTypeData);
    const roomType = await RoomType.findById(roomTypeId);
    res.status(201).json(roomType);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:hotelSlug/admin/bookings', async (req, res) => {
  try {
    const bookings = await Booking.findAll({ hotel_id: req.hotelId });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:hotelSlug/admin/bookings/:bookingId/status', async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await Booking.updateStatus(req.params.bookingId, status);
    
    if (!updated) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const booking = await Booking.findById(req.params.bookingId);
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:hotelSlug/admin/reports/monthly', async (req, res) => {
  try {
    const { year, month } = req.query;
    
    const startDate = `${year}-${month.padStart(2, '0')}-01`;
    const endDate = new Date(year, month, 0).toISOString().split('T')[0];
    
    const bookings = await Booking.findAll({
      hotel_id: req.hotelId,
      start_date: startDate,
      end_date: endDate
    });
    
    res.json({
      hotel_id: req.hotelId,
      period: `${year}-${month}`,
      total_bookings: bookings.length,
      total_revenue: bookings.reduce((sum, b) => sum + parseFloat(b.total_amount), 0),
      bookings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;