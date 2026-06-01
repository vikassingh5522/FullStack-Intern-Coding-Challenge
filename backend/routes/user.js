const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Protect all routes: User only
router.use(authenticateToken, requireRole(['user']));

// 1. View Stores with Search and User's Rating
router.get('/stores', async (req, res) => {
  const { name, address, sortField, sortOrder } = req.query;
  const userId = req.user.id;

  const allowedSortFields = ['name', 'address', 'overall_rating', 'user_rating'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const orderField = allowedSortFields.includes(sortField) ? sortField : 'name';
  const orderDirection = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : 'ASC';

  try {
    let sql = `
      SELECT 
        s.id, s.name, s.address, s.email,
        ROUND(COALESCE(AVG(r_all.rating), 0), 2) AS overall_rating,
        COALESCE(r_user.rating, 0) AS user_rating
      FROM stores s
      LEFT JOIN ratings r_all ON s.id = r_all.store_id
      LEFT JOIN ratings r_user ON s.id = r_user.store_id AND r_user.user_id = ?
    `;

    const whereClauses = [];
    const params = [userId];

    if (name) {
      whereClauses.push('s.name LIKE ?');
      params.push(`%${name}%`);
    }
    if (address) {
      whereClauses.push('s.address LIKE ?');
      params.push(`%${address}%`);
    }

    if (whereClauses.length > 0) {
      sql += ' WHERE ' + whereClauses.join(' AND ');
    }

    sql += ` GROUP BY s.id ORDER BY ${orderField} ${orderDirection}`;

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (error) {
    console.error('Fetch user stores error:', error);
    res.status(500).json({ error: 'Failed to fetch stores' });
  }
});

// 2. Submit or Modify Store Rating
router.post('/ratings', async (req, res) => {
  const { storeId, rating } = req.body;
  const userId = req.user.id;

  const parsedRating = parseInt(rating, 10);
  if (isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5' });
  }

  const parsedStoreId = parseInt(storeId, 10);
  if (isNaN(parsedStoreId)) {
    return res.status(400).json({ error: 'Invalid Store ID' });
  }

  try {
    // Verify store exists
    const [store] = await db.query('SELECT id FROM stores WHERE id = ?', [parsedStoreId]);
    if (store.length === 0) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Insert or update rating
    await db.query(
      `INSERT INTO ratings (user_id, store_id, rating) 
       VALUES (?, ?, ?) 
       ON DUPLICATE KEY UPDATE rating = ?`,
      [userId, parsedStoreId, parsedRating, parsedRating]
    );

    res.json({ message: 'Rating submitted successfully', rating: parsedRating });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ error: 'Failed to submit rating' });
  }
});

module.exports = router;
