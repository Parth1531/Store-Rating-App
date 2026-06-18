const express = require('express');
const pool = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { listQueryValidation } = require('../utils/validation');

const router = express.Router();

router.get('/', authenticate, listQueryValidation, validate, async (req, res) => {
  try {
    const { name, address, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const allowedSortFields = { name: 's.name', address: 's.address', rating: 'avg_rating', created_at: 's.created_at' };
    const sortField = allowedSortFields[sortBy] || 's.name';
    const order = sortOrder === 'desc' ? 'DESC' : 'ASC';

    const conditions = [];
    const params = [];

    if (name) {
      conditions.push('s.name LIKE ?');
      params.push(`%${name}%`);
    }
    if (address) {
      conditions.push('s.address LIKE ?');
      params.push(`%${address}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const userId = req.user.id;

    const [stores] = await pool.query(
      `SELECT s.id, s.name, s.address,
              ROUND(AVG(r.rating), 2) as overall_rating,
              ur.rating as user_rating,
              ur.id as user_rating_id
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = ?
       ${whereClause}
       GROUP BY s.id, ur.rating, ur.id
       ORDER BY ${sortField} ${order}`,
      [userId, ...params]
    );

    res.json({ success: true, data: stores });
  } catch (error) {
    console.error('List stores error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/owner/dashboard', authenticate, authorize('STORE_OWNER'), async (req, res) => {
  try {
    const [stores] = await pool.query(
      'SELECT id, name FROM stores WHERE owner_id = ?',
      [req.user.id]
    );

    if (stores.length === 0) {
      return res.json({
        success: true,
        data: { store: null, averageRating: null, raters: [] },
      });
    }

    const store = stores[0];

    const [[avgResult]] = await pool.query(
      'SELECT ROUND(AVG(rating), 2) as average_rating, COUNT(*) as total_ratings FROM ratings WHERE store_id = ?',
      [store.id]
    );

    const [raters] = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, r.rating, r.created_at
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = ?
       ORDER BY r.created_at DESC`,
      [store.id]
    );

    res.json({
      success: true,
      data: {
        store,
        averageRating: avgResult.average_rating,
        totalRatings: avgResult.total_ratings,
        raters,
      },
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
