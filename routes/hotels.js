const express = require('express');
const Hotel = require('../models/Hotel');
const RoomType = require('../models/RoomType');
const Room = require('../models/Room');

const router = express.Router();

// Get all hotels with optional search
router.get('/', async (req, res) => {
  try {
    const { destination, search } = req.query;
    const filters = {};
    
    if (destination) {
      filters.destination = destination;
    }
    
    if (search) {
      filters.search = search;
    }
    
    const hotels = await Hotel.findAll(filters);
    res.json(hotels);
  } catch (error) {
    console.error('Error fetching hotels:', error);
    res.status(500).json({ error: 'Failed to fetch hotels' });
  }
});

// Get hotel by ID
router.get('/:id', async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.json(hotel);
  } catch (error) {
    console.error('Error fetching hotel:', error);
    res.status(500).json({ error: 'Failed to fetch hotel' });
  }
});

// Get room types for a hotel
router.get('/:id/room-types', async (req, res) => {
  try {
    const roomTypes = await RoomType.findByHotelId(req.params.id);
    res.json(roomTypes);
  } catch (error) {
    console.error('Error fetching room types:', error);
    res.status(500).json({ error: 'Failed to fetch room types' });
  }
});

// Get available rooms for a room type
router.get('/room-types/:roomTypeId/available-rooms', async (req, res) => {
  try {
    const { checkIn, checkOut } = req.query;
    const rooms = await Room.findAvailableByRoomType(
      req.params.roomTypeId,
      checkIn,
      checkOut
    );
    res.json(rooms);
  } catch (error) {
    console.error('Error fetching available rooms:', error);
    res.status(500).json({ error: 'Failed to fetch available rooms' });
  }
});

module.exports = router;