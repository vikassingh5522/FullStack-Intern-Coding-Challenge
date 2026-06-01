const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const { validateUserData, validatePassword } = require('../utils/validation');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Protect all routes in this router: Admin only
router.use(authenticateToken, requireRole(['admin']));

// 1. Dashboard Stats
router.get('/dashboard-stats', async (req, res) => {
  try {
    const [[{ totalUsers }]] = await db.query('SELECT COUNT(*) AS totalUsers FROM users');
    const [[{ totalStores }]] = await db.query('SELECT COUNT(*) AS totalStores FROM stores');
    const [[{ totalRatings }]] = await db.query('SELECT COUNT(*) AS totalRatings FROM ratings');

    res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    console.error('Stats fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// 2. Add New Store (Creates a store and a store owner user)
router.post('/stores', async (req, res) => {
  const { name, email, address, password } = req.body;

  // Validate store details (using user validation since constraints match)
  const validation = validateUserData({ name, email, password, address });
  if (!validation.isValid) {
    return res.status(400).json({ error: validation.errors.join(' ') });
  }

  try {
    // Check email uniqueness in users and stores
    const [existingUser] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    const [existingStore] = await db.query('SELECT id FROM stores WHERE email = ?', [email]);
    if (existingUser.length > 0 || existingStore.length > 0) {
      return res.status(400).json({ error: 'Email already in use for a store or user.' });
    }

    // Hash owner password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Start database transaction
    const pool = db.getPool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Insert Store
      const [storeResult] = await conn.query(
        'INSERT INTO stores (name, email, address) VALUES (?, ?, ?)',
        [name, email, address]
      );
      const storeId = storeResult.insertId;

      // Insert User (Store Owner)
      await conn.query(
        'INSERT INTO users (name, email, password, address, role, store_id) VALUES (?, ?, ?, ?, "store_owner", ?)',
        [name, email, hashedPassword, address, storeId]
      );

      await conn.commit();
      res.status(201).json({ message: 'Store and Store Owner created successfully', storeId });
    } catch (txError) {
      await conn.rollback();
      throw txError;
    } finally {
      conn.release();
    }
  } catch (error) {
    console.error('Add store error:', error);
    res.status(500).json({ error: 'Failed to add store and owner' });
  }
});

// 3. Add New User (Admin or Normal User)
router.post('/users', async (req, res) => {
  const { name, email, password, address, role } = req.body;

  if (!['admin', 'user'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role. Must be admin or user.' });
  }

  const validation = validateUserData({ name, email, password, address });
  if (!validation.isValid) {
    return res.status(400).json({ error: validation.errors.join(' ') });
  }

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );

    res.status(201).json({ message: 'User added successfully', userId: result.insertId });
  } catch (error) {
    console.error('Add user error:', error);
    res.status(500).json({ error: 'Failed to add user' });
  }
});

// 4. View Stores with Ratings, Filtering, and Sorting
router.get('/stores', async (req, res) => {
  const { name, email, address, sortField, sortOrder } = req.query;

  // Sorting setup and Whitelist check
  const allowedSortFields = ['name', 'email', 'address', 'average_rating'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const orderField = allowedSortFields.includes(sortField) ? sortField : 'name';
  const orderDirection = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : 'ASC';

  try {
    let sql = `
      SELECT 
        s.id, s.name, s.email, s.address, 
        ROUND(COALESCE(AVG(r.rating), 0), 2) AS average_rating,
        COUNT(r.id) AS total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
    `;

    const whereClauses = [];
    const params = [];

    if (name) {
      whereClauses.push('s.name LIKE ?');
      params.push(`%${name}%`);
    }
    if (email) {
      whereClauses.push('s.email LIKE ?');
      params.push(`%${email}%`);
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
    console.error('Fetch stores error:', error);
    res.status(500).json({ error: 'Failed to fetch stores' });
  }
});

// 5. View Users with Sorting and Filtering
router.get('/users', async (req, res) => {
  const { name, email, address, role, sortField, sortOrder } = req.query;

  const allowedSortFields = ['name', 'email', 'address', 'role', 'store_rating'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const orderField = allowedSortFields.includes(sortField) ? sortField : 'name';
  const orderDirection = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : 'ASC';

  try {
    let sql = `
      SELECT 
        u.id, u.name, u.email, u.address, u.role, u.store_id,
        s.name AS store_name,
        ROUND(COALESCE((SELECT AVG(rating) FROM ratings WHERE store_id = u.store_id), 0), 2) AS store_rating
      FROM users u
      LEFT JOIN stores s ON u.store_id = s.id
    `;

    const whereClauses = [];
    const params = [];

    if (name) {
      whereClauses.push('u.name LIKE ?');
      params.push(`%${name}%`);
    }
    if (email) {
      whereClauses.push('u.email LIKE ?');
      params.push(`%${email}%`);
    }
    if (address) {
      whereClauses.push('u.address LIKE ?');
      params.push(`%${address}%`);
    }
    if (role) {
      whereClauses.push('u.role = ?');
      params.push(role);
    }

    if (whereClauses.length > 0) {
      sql += ' WHERE ' + whereClauses.join(' AND ');
    }

    sql += ` ORDER BY ${orderField} ${orderDirection}`;

    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router;
