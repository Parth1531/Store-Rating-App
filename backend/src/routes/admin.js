const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createUserValidation,
  createStoreValidation,
  listQueryValidation,
} = require('../utils/validation');

const router = express.Router();

router.use(authenticate, authorize('ADMIN'));

const buildUserFilters = (query) => {
  const conditions = [];
  const params = [];

  if (query.name) {
    conditions.push('u.name LIKE ?');
    params.push(`%${query.name}%`);
  }
  if (query.email) {
    conditions.push('u.email LIKE ?');
    params.push(`%${query.email}%`);
  }
  if (query.address) {
    conditions.push('u.address LIKE ?');
    params.push(`%${query.address}%`);
  }
  if (query.role) {
    conditions.push('u.role = ?');
    params.push(query.role);
  }

  return { conditions, params };
};

const buildStoreFilters = (query) => {
  const conditions = [];
  const params = [];

  if (query.name) {
    conditions.push('s.name LIKE ?');
    params.push(`%${query.name}%`);
  }
  if (query.email) {
    conditions.push('s.email LIKE ?');
    params.push(`%${query.email}%`);
  }
  if (query.address) {
    conditions.push('s.address LIKE ?');
    params.push(`%${query.address}%`);
  }

  return { conditions, params };
};

router.get('/dashboard', async (req, res) => {
  try {
    const [[userCount]] = await pool.query('SELECT COUNT(*) as total FROM users');
    const [[storeCount]] = await pool.query('SELECT COUNT(*) as total FROM stores');
    const [[ratingCount]] = await pool.query('SELECT COUNT(*) as total FROM ratings');

    res.json({
      success: true,
      data: {
        totalUsers: userCount.total,
        totalStores: storeCount.total,
        totalRatings: ratingCount.total,
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/users', createUserValidation, validate, async (req, res) => {
  try {
    const { name, email, address, password, role } = req.body;

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: { id: result.insertId, name, email, address, role },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/users', listQueryValidation, validate, async (req, res) => {
  try {
    const { sortBy = 'name', sortOrder = 'asc' } = req.query;
    const allowedSortFields = { name: 'u.name', email: 'u.email', address: 'u.address', role: 'u.role', created_at: 'u.created_at' };
    const sortField = allowedSortFields[sortBy] || 'u.name';
    const order = sortOrder === 'desc' ? 'DESC' : 'ASC';

    const { conditions, params } = buildUserFilters(req.query);
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [users] = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
              CASE WHEN u.role = 'STORE_OWNER' THEN (
                SELECT ROUND(AVG(r.rating), 2)
                FROM ratings r
                JOIN stores s ON r.store_id = s.id
                WHERE s.owner_id = u.id
              ) ELSE NULL END as rating
       FROM users u
       ${whereClause}
       ORDER BY ${sortField} ${order}`,
      params
    );

    res.json({ success: true, data: users });
  } catch (error) {
    console.error('List users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const [users] = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
              CASE WHEN u.role = 'STORE_OWNER' THEN (
                SELECT ROUND(AVG(r.rating), 2)
                FROM ratings r
                JOIN stores s ON r.store_id = s.id
                WHERE s.owner_id = u.id
              ) ELSE NULL END as rating
       FROM users u WHERE u.id = ?`,
      [req.params.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: users[0] });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/stores', createStoreValidation, validate, async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    if (ownerId) {
      const [owners] = await pool.query(
        "SELECT id FROM users WHERE id = ? AND role = 'STORE_OWNER'",
        [ownerId]
      );
      if (owners.length === 0) {
        return res.status(400).json({ success: false, message: 'Invalid store owner' });
      }
    }

    const [result] = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, ownerId || null]
    );

    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      data: { id: result.insertId, name, email, address, ownerId: ownerId || null },
    });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/stores', listQueryValidation, validate, async (req, res) => {
  try {
    const { sortBy = 'name', sortOrder = 'asc' } = req.query;
    const allowedSortFields = { name: 's.name', email: 's.email', address: 's.address', rating: 'avg_rating', created_at: 's.created_at' };
    const sortField = allowedSortFields[sortBy] || 's.name';
    const order = sortOrder === 'desc' ? 'DESC' : 'ASC';

    const { conditions, params } = buildStoreFilters(req.query);
    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [stores] = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              ROUND(AVG(r.rating), 2) as rating,
              COUNT(r.id) as rating_count
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       ${whereClause}
       GROUP BY s.id
       ORDER BY ${sortField} ${order}`,
      params
    );

    res.json({ success: true, data: stores });
  } catch (error) {
    console.error('List stores error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
