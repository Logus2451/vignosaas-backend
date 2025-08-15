const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

const seedSampleData = async () => {
  try {
    const connection = await pool.getConnection();
    
    // Create super admin user
    const superAdminPassword = await bcrypt.hash('superadmin123', 10);
    await connection.execute(
      `INSERT IGNORE INTO users (email, password_hash, first_name, last_name, is_admin, is_super_admin) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['superadmin@vignosaas.com', superAdminPassword, 'Super', 'Admin', true, true]
    );
    
    // Create sample admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const [userResult] = await connection.execute(
      `INSERT IGNORE INTO users (email, password_hash, first_name, last_name, is_admin) 
       VALUES (?, ?, ?, ?, ?)`,
      ['admin@grandhotel.com', hashedPassword, 'Hotel', 'Admin', true]
    );
    
    const adminUserId = userResult.insertId || 1;
    
    // Create sample hotel
    await connection.execute(
      `INSERT IGNORE INTO hotels (slug, name, description, address, city, country, rating, image_url, amenities, owner_user_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'grand-hotel-mumbai',
        'Grand Hotel Mumbai',
        'Luxury hotel in the heart of Mumbai with world-class amenities',
        '123 Marine Drive, Nariman Point',
        'Mumbai',
        'India',
        4.5,
        'https://images.unsplash.com/photo-1566073771259-6a8506099945',
        JSON.stringify(['WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym']),
        adminUserId
      ]
    );
    
    // Get hotel ID
    const [hotelRows] = await connection.execute(
      'SELECT id FROM hotels WHERE slug = ?',
      ['grand-hotel-mumbai']
    );
    
    if (hotelRows.length > 0) {
      const hotelId = hotelRows[0].id;
      
      // Create sample room types
      const roomTypes = [
        {
          name: 'Deluxe Room',
          description: 'Comfortable room with city view',
          price: 5000,
          max_guests: 2,
          size_sqm: 25,
          amenities: ['AC', 'TV', 'WiFi', 'Mini Bar'],
          images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304']
        },
        {
          name: 'Suite',
          description: 'Spacious suite with ocean view',
          price: 10000,
          max_guests: 4,
          size_sqm: 50,
          amenities: ['AC', 'TV', 'WiFi', 'Mini Bar', 'Balcony', 'Living Area'],
          images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b']
        }
      ];
      
      for (const roomType of roomTypes) {
        const [rtResult] = await connection.execute(
          `INSERT IGNORE INTO room_types (hotel_id, name, description, price_per_night, max_guests, size_sqm, amenities, image_urls) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            hotelId,
            roomType.name,
            roomType.description,
            roomType.price,
            roomType.max_guests,
            roomType.size_sqm,
            JSON.stringify(roomType.amenities),
            JSON.stringify(roomType.images)
          ]
        );
        
        const roomTypeId = rtResult.insertId;
        
        // Create sample rooms
        if (roomTypeId) {
          for (let i = 1; i <= 5; i++) {
            await connection.execute(
              `INSERT IGNORE INTO rooms (room_type_id, room_number, floor, status) 
               VALUES (?, ?, ?, ?)`,
              [roomTypeId, `${roomType.name.charAt(0)}${i.toString().padStart(2, '0')}`, Math.ceil(i/2), 'available']
            );
          }
        }
      }
    }
    
    connection.release();
    console.log('✅ Sample data seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding sample data:', error);
  }
};

module.exports = { seedSampleData };