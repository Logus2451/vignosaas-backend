const { pool } = require('../config/database');

class Hotel {
  static async findAll(filters = {}) {
    try {
      let query = `
        SELECT h.*, 
               MIN(rt.price_per_night) as min_price,
               COUNT(DISTINCT rt.id) as room_types_count
        FROM hotels h
        LEFT JOIN room_types rt ON h.id = rt.hotel_id
        WHERE 1=1
      `;
      
      const params = [];
      
      if (filters.destination) {
        query += ` AND (h.name LIKE ? OR h.city LIKE ? OR h.country LIKE ? OR h.address LIKE ?)`;
        const searchTerm = `%${filters.destination}%`;
        params.push(searchTerm, searchTerm, searchTerm, searchTerm);
      }
      
      if (filters.search) {
        query += ` AND (h.name LIKE ? OR h.city LIKE ? OR h.country LIKE ? OR h.address LIKE ?)`;
        const searchTerm = `%${filters.search}%`;
        params.push(searchTerm, searchTerm, searchTerm, searchTerm);
      }
      
      query += ` GROUP BY h.id ORDER BY h.rating DESC`;
      
      const [rows] = await pool.execute(query, params);
      return rows.map(row => ({
        ...row,
        amenities: JSON.parse(row.amenities || '[]')
      }));
    } catch (error) {
      console.error('Error fetching hotels:', error);
      throw new Error('Failed to fetch hotels from database');
    }
  }

  static async findById(id) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM hotels WHERE id = ?',
        [id]
      );
      
      if (rows.length === 0) return null;
      
      return {
        ...rows[0],
        amenities: JSON.parse(rows[0].amenities || '[]')
      };
    } catch (error) {
      console.error('Error fetching hotel:', error);
      throw new Error('Failed to fetch hotel from database');
    }
  }

  static async findBySlug(slug) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM hotels WHERE slug = ?',
        [slug]
      );
      
      if (rows.length === 0) return null;
      
      return {
        ...rows[0],
        amenities: JSON.parse(rows[0].amenities || '[]')
      };
    } catch (error) {
      console.error('Error fetching hotel by slug:', error);
      throw new Error('Failed to fetch hotel from database');
    }
  }

  static async create(hotelData) {
    try {
      const [result] = await pool.execute(
        `INSERT INTO hotels (slug, name, description, address, city, country, rating, image_url, amenities, owner_user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          hotelData.slug,
          hotelData.name,
          hotelData.description,
          hotelData.address,
          hotelData.city,
          hotelData.country,
          hotelData.rating || 0,
          hotelData.image_url,
          JSON.stringify(hotelData.amenities || []),
          hotelData.owner_user_id
        ]
      );
      
      return result.insertId;
    } catch (error) {
      console.error('Error creating hotel:', error);
      throw new Error('Failed to create hotel in database');
    }
  }

  static async update(id, hotelData) {
    try {
      const [result] = await pool.execute(
        `UPDATE hotels 
         SET slug = ?, name = ?, description = ?, address = ?, city = ?, country = ?, 
             rating = ?, image_url = ?, amenities = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          hotelData.slug,
          hotelData.name,
          hotelData.description,
          hotelData.address,
          hotelData.city,
          hotelData.country,
          hotelData.rating,
          hotelData.image_url,
          JSON.stringify(hotelData.amenities || []),
          id
        ]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error updating hotel:', error);
      throw new Error('Failed to update hotel in database');
    }
  }

  static async delete(id) {
    try {
      const [result] = await pool.execute(
        'DELETE FROM hotels WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('Error deleting hotel:', error);
      throw new Error('Failed to delete hotel from database');
    }
  }
}

module.exports = Hotel;