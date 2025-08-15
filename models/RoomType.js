const { pool } = require('../config/database');

class RoomType {
  static async findByHotelId(hotelId) {
    try {
      const [rows] = await pool.execute(
        `SELECT rt.*, h.name as hotel_name, h.city, h.country
         FROM room_types rt
         JOIN hotels h ON rt.hotel_id = h.id
         WHERE rt.hotel_id = ?
         ORDER BY rt.price_per_night ASC`,
        [hotelId]
      );
      
      return rows.map(row => ({
        ...row,
        amenities: JSON.parse(row.amenities || '[]'),
        image_urls: JSON.parse(row.image_urls || '[]')
      }));
    } catch (error) {
      console.error('Error fetching room types:', error);
      throw new Error('Failed to fetch room types from database');
    }
  }

  static async findById(id) {
    try {
      const [rows] = await pool.execute(
        `SELECT rt.*, h.name as hotel_name, h.city, h.country
         FROM room_types rt
         JOIN hotels h ON rt.hotel_id = h.id
         WHERE rt.id = ?`,
        [id]
      );
      
      if (rows.length === 0) return null;
      
      return {
        ...rows[0],
        amenities: JSON.parse(rows[0].amenities || '[]'),
        image_urls: JSON.parse(rows[0].image_urls || '[]')
      };
    } catch (error) {
      console.error('Error fetching room type:', error);
      throw new Error('Failed to fetch room type from database');
    }
  }

  static async create(roomTypeData) {
    try {
      const [result] = await pool.execute(
        `INSERT INTO room_types (hotel_id, name, description, price_per_night, max_guests, size_sqm, amenities, image_urls)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          roomTypeData.hotel_id,
          roomTypeData.name,
          roomTypeData.description,
          roomTypeData.price_per_night,
          roomTypeData.max_guests,
          roomTypeData.size_sqm,
          JSON.stringify(roomTypeData.amenities || []),
          JSON.stringify(roomTypeData.image_urls || [])
        ]
      );
      
      return result.insertId;
    } catch (error) {
      console.error('Error creating room type:', error);
      throw new Error('Failed to create room type in database');
    }
  }

  static async update(id, roomTypeData) {
    try {
      const [result] = await pool.execute(
        `UPDATE room_types 
         SET hotel_id = ?, name = ?, description = ?, price_per_night = ?, 
             max_guests = ?, size_sqm = ?, amenities = ?, image_urls = ?, 
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          roomTypeData.hotel_id,
          roomTypeData.name,
          roomTypeData.description,
          roomTypeData.price_per_night,
          roomTypeData.max_guests,
          roomTypeData.size_sqm,
          JSON.stringify(roomTypeData.amenities || []),
          JSON.stringify(roomTypeData.image_urls || []),
          id
        ]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error updating room type:', error);
      throw new Error('Failed to update room type in database');
    }
  }

  static async delete(id) {
    try {
      const [result] = await pool.execute(
        'DELETE FROM room_types WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error deleting room type:', error);
      throw new Error('Failed to delete room type from database');
    }
  }
}

module.exports = RoomType;