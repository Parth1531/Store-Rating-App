const bcrypt = require('bcryptjs');
const pool = require('./config/db');
require('dotenv').config();

const seed = async () => {
  try {
    const [existing] = await pool.query("SELECT id FROM users WHERE role = 'ADMIN' LIMIT 1");
    if (existing.length > 0) {
      console.log('Admin user already exists. Skipping seed.');
      process.exit(0);
    }

    const adminPassword = await bcrypt.hash('Admin@123', 12);
    const ownerPassword = await bcrypt.hash('Owner@123', 12);

    const [adminResult] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [
        'System Administrator Account',
        'admin@storerating.com',
        adminPassword,
        '123 Admin Street, Tech City, TC 10001',
        'ADMIN',
      ]
    );

    const [ownerResult] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [
        'Store Owner Demo Account',
        'owner@storerating.com',
        ownerPassword,
        '456 Commerce Avenue, Business District, BD 20002',
        'STORE_OWNER',
      ]
    );

    await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?), (?, ?, ?, ?)',
      [
        'Fresh Mart Grocery', 'freshmart@store.com', '789 Market Lane, Downtown, DT 30003', ownerResult.insertId,
        'Tech Haven Electronics', 'techhaven@store.com', '321 Innovation Blvd, Silicon Valley, SV 40004', ownerResult.insertId,
      ]
    );

    console.log('Seed completed successfully!');
    console.log('Admin login: admin@storerating.com / Admin@123');
    console.log('Store Owner login: owner@storerating.com / Owner@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
