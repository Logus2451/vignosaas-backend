const { pool } = require('../config/database');

class Room {
  static async findAvailableByRoomType(roomTypeId, checkIn, checkOut) {
    try {
      let query = `
        SELECT r.*, rt.name as room_type_name, rt.price_per_night
        FROM rooms r
        JOIN room_types rt ON r.room_type_id = rt.id
        WHERE r.room_type_id = ? AND r.status = 'available'
      `;
      
      const params = [roomTypeId];
      
      if (checkIn && checkOut) {
        query += `
          AND r.id NOT IN (
            SELECT DISTINCT b.room_id
            FROM bookings b
            WHERE b.status NOT IN ('cancelled')
            AND (
              (b.check_in_date <= ? AND b.check_out_date > ?) OR
              (b.check_in_date < ? AND b.check_out_date >= ?) OR
              (b.check_in_date >= ? AND b.check_out_date <= ?)
            )
          )
        `;
        params.push(checkIn, checkIn, checkOut, checkOut, checkIn, checkOut);
      }
      
      query += ` ORDER BY r.room_number`;
      
      const [rows] = await pool.execute(query, params);
      return rows;
    } catch (error) {
      console.error('Error fetching available rooms:', error);
      throw new Error('Failed to fetch available rooms from database');
    }
  }

  static async findById(id) {
    try {
      const [rows] = await pool.execute(
        `SELECT r.*, rt.name as room_type_name, rt.price_per_night, rt.hotel_id
         FROM rooms r
         JOIN room_types rt ON r.room_type_id = rt.id
         WHERE r.id = ?`,
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('Error fetching room:', error);
      throw new Error('Failed to fetch room from database');
    }
  }

  static async findByRoomTypeId(roomTypeId) {
    try {
      const [rows] = await pool.execute(
        `SELECT r.*, rt.name as room_type_name, rt.price_per_night
         FROM rooms r
         JOIN room_types rt ON r.room_type_id = rt.id
         WHERE r.room_type_id = ?
         ORDER BY r.room_number`,
        [roomTypeId]
      );
      
      return rows;
    } catch (error) {
      console.error('Error fetching rooms by room type:', error);
      throw new Error('Failed to fetch rooms from database');
    }
  }

  static async create(roomData) {
    try {
      const [result] = await pool.execute(
        `INSERT INTO rooms (room_type_id, room_number, floor, status)
         VALUES (?, ?, ?, ?)`,
        [
          roomData.room_type_id,
          roomData.room_number,
          roomData.floor,
          roomData.status || 'available'
        ]
      );
      
      return result.insertId;
    } catch (error) {
      console.error('Error creating room:', error);
      throw new Error('Failed to create room in database');
    }
  }

  static async update(id, roomData) {
    try {
      const [result] = await pool.execute(
        `UPDATE rooms 
         SET room_type_id = ?, room_number = ?, floor = ?, status = ?, 
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          roomData.room_type_id,
          roomData.room_number,
          roomData.floor,
          roomData.status,
          id
        ]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error updating room:', error);
      throw new Error('Failed to update room in database');
    }
  }

  static async delete(id) {
    try {
      const [result] = await pool.execute(
        'DELETE FROM rooms WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error deleting room:', error);
      throw new Error('Failed to delete room from database');
    }
  }
}

module.exports = Room;