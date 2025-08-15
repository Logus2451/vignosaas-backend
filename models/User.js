const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(userData) {
    try {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const [result] = await pool.execute(
        `INSERT INTO users (email, password_hash, first_name, last_name, phone, is_admin)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          userData.email,
          hashedPassword,
          userData.first_name,
          userData.last_name,
          userData.phone || null,
          userData.is_admin || false
        ]
      );
      
      return result.insertId;
    } catch (error) {
      console.error('Error creating user:', error);
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('User already exists with this email');
      }
      throw new Error('Failed to create user in database');
    }
  }

  static async findByEmail(email) {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM users WHERE email = ?',
        [email]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw new Error('Failed to find user in database');
    }
  }

  static async findById(id) {
    try {
      const [rows] = await pool.execute(
        'SELECT id, email, first_name, last_name, phone, date_of_birth, is_admin, created_at FROM users WHERE id = ?',
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('Error finding user by id:', error);
      throw new Error('Failed to find user in database');
    }
  }

  static async validatePassword(plainPassword, hashedPassword) {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (error) {
      console.error('Error validating password:', error);
      return false;
    }
  }
}

module.exports = User;