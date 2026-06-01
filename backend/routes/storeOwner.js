const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Protect all routes: Store Owner only
router.use(authenticateToken, requireRole(['store_owner']));

// Get Store Owner Dashboard stats and rating list
router.get('/dashboard', async (req, res) => {
  const storeId = req.user.store_id;
  const { sortField, sortOrder } = req.query;

  if (!storeId) {
    return res.status(400).json({ error: 'User is not associated with any store.' });
  }

  const allowedSortFields = ['name', 'email', 'address', 'rating', 'created_at'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const orderField = allowedSortFields.includes(sortField) ? sortField : 'created_at';
  const orderDirection = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

  try {
    // 1. Get average rating of their store
    const [[{ averageRating }]] = await db.query(
      'SELECT ROUND(COALESCE(AVG(rating), 0), 2) AS averageRating FROM ratings WHERE store_id = ?',
      [storeId]
    );

    // 2. Get list of users who submitted ratings
    let sql = `
      SELECT 
        u.name, u.email, u.address,
        r.rating, r.created_at
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
    `;

    // Map orderField to the correct column (some are in table `u`, some in `r`)
    let orderByCol = 'r.created_at';
    if (orderField === 'name') orderByCol = 'u.name';
    else if (orderField === 'email') orderByCol = 'u.email';
    else if (orderField === 'address') orderByCol = 'u.address';
    else if (orderField === 'rating') orderByCol = 'r.rating';
    else if (orderField === 'created_at') orderByCol = 'r.created_at';

    sql += ` ORDER BY ${orderByCol} ${orderDirection}`;

    const [ratings] = await db.query(sql, [storeId]);

    res.json({
      averageRating: parseFloat(averageRating || 0),
      ratings
    });
  } catch (error) {
    console.error('Fetch store owner dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

module.exports = router;
