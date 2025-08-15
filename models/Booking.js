const { pool } = require('../config/database');

class Booking {
  static async create(bookingData) {
    try {
      const [result] = await pool.execute(
        `INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, guests_count, total_amount, status, special_requests)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          bookingData.user_id,
          bookingData.room_id,
          bookingData.check_in_date,
          bookingData.check_out_date,
          bookingData.guests_count,
          bookingData.total_amount,
          bookingData.status || 'confirmed',
          bookingData.special_requests || null
        ]
      );
      
      return result.insertId;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw new Error('Failed to create booking in database');
    }
  }

  static async findByUserId(userId) {
    try {
      const [rows] = await pool.execute(
        `SELECT b.*, 
                r.room_number, r.floor,
                rt.name as room_type_name, rt.image_urls,
                h.name as hotel_name, h.city, h.country
         FROM bookings b
         JOIN rooms r ON b.room_id = r.id
         JOIN room_types rt ON r.room_type_id = rt.id
         JOIN hotels h ON rt.hotel_id = h.id
         WHERE b.user_id = ?
         ORDER BY b.booking_date DESC`,
        [userId]
      );
      
      return rows.map(row => ({
        ...row,
        image_urls: JSON.parse(row.image_urls || '[]')
      }));
    } catch (error) {
      console.error('Error fetching user bookings:', error);
      throw new Error('Failed to fetch bookings from database');
    }
  }

  static async findById(id) {
    try {
      const [rows] = await pool.execute(
        `SELECT b.*, 
                r.room_number, r.floor,
                rt.name as room_type_name, rt.price_per_night,
                h.name as hotel_name, h.city, h.country
         FROM bookings b
         JOIN rooms r ON b.room_id = r.id
         JOIN room_types rt ON r.room_type_id = rt.id
         JOIN hotels h ON rt.hotel_id = h.id
         WHERE b.id = ?`,
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('Error fetching booking:', error);
      throw new Error('Failed to fetch booking from database');
    }
  }

  static async findAll(filters = {}) {
    try {
      let query = `
        SELECT b.*, 
               r.room_number, r.floor,
               rt.name as room_type_name, rt.image_urls,
               h.name as hotel_name, h.city, h.country,
               u.first_name, u.last_name, u.email
        FROM bookings b
        JOIN rooms r ON b.room_id = r.id
        JOIN room_types rt ON r.room_type_id = rt.id
        JOIN hotels h ON rt.hotel_id = h.id
        JOIN users u ON b.user_id = u.id
        WHERE 1=1
      `;
      
      const params = [];
      
      if (filters.hotel_id) {
        query += ` AND h.id = ?`;
        params.push(filters.hotel_id);
      }
      
      if (filters.status) {
        query += ` AND b.status = ?`;
        params.push(filters.status);
      }
      
      if (filters.start_date && filters.end_date) {
        query += ` AND b.booking_date BETWEEN ? AND ?`;
        params.push(filters.start_date, filters.end_date);
      }
      
      query += ` ORDER BY b.booking_date DESC`;
      
      const [rows] = await pool.execute(query, params);
      return rows.map(row => ({
        ...row,
        image_urls: JSON.parse(row.image_urls || '[]')
      }));
    } catch (error) {
      console.error('Error fetching all bookings:', error);
      throw new Error('Failed to fetch bookings from database');
    }
  }

  static async updateStatus(id, status) {
    try {
      const [result] = await pool.execute(
        `UPDATE bookings 
         SET status = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [status, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error updating booking status:', error);
      throw new Error('Failed to update booking status in database');
    }
  }
}

module.exports = Booking;