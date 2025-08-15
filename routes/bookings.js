const express = require('express');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const RoomType = require('../models/RoomType');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create a new booking
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      room_id,
      check_in_date,
      check_out_date,
      guests_count,
      total_amount,
      special_requests
    } = req.body;

    // Verify room exists and is available
    const room = await Room.findById(room_id);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    // Check if room is available for the requested dates
    const availableRooms = await Room.findAvailableByRoomType(
      room.room_type_id,
      check_in_date,
      check_out_date
    );

    const isRoomAvailable = availableRooms.some(r => r.id == room_id);
    if (!isRoomAvailable) {
      return res.status(400).json({ error: 'Room is not available for the selected dates' });
    }

    // Create booking
    const bookingId = await Booking.create({
      user_id: req.user.id,
      room_id,
      check_in_date,
      check_out_date,
      guests_count,
      total_amount,
      special_requests,
      status: 'confirmed'
    });

    const booking = await Booking.findById(bookingId);
    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Get user's bookings
router.get('/my-bookings', authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.findByUserId(req.user.id);
    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Get booking by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Check if user owns this booking or is admin
    if (booking.user_id !== req.user.id && !req.user.is_admin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

module.exports = router;