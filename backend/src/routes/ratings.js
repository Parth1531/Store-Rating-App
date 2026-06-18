const express = require('express');
const pool = require('../config/db');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ratingValidation, submitRatingValidation } = require('../utils/validation');

const router = express.Router();

router.post('/', authenticate, authorize('NORMAL_USER'), submitRatingValidation, validate, async (req, res) => {
  try {
    const { storeId, rating } = req.body;

    const [stores] = await pool.query('SELECT id FROM stores WHERE id = ?', [storeId]);
    if (stores.length === 0) {
      return res.status(404).json({ success: false, message: 'Store not found' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [req.user.id, storeId]
    );

    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'You have already rated this store. Use update instead.' });
    }

    const [result] = await pool.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
      [req.user.id, storeId, rating]
    );

    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully',
      data: { id: result.insertId, storeId, rating },
    });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.put('/:id', authenticate, authorize('NORMAL_USER'), ratingValidation, validate, async (req, res) => {
  try {
    const { rating } = req.body;
    const ratingId = req.params.id;

    const [ratings] = await pool.query(
      'SELECT id FROM ratings WHERE id = ? AND user_id = ?',
      [ratingId, req.user.id]
    );

    if (ratings.length === 0) {
      return res.status(404).json({ success: false, message: 'Rating not found' });
    }

    await pool.query('UPDATE ratings SET rating = ? WHERE id = ?', [rating, ratingId]);

    res.json({ success: true, message: 'Rating updated successfully' });
  } catch (error) {
    console.error('Update rating error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
