// src/routes/profile.js
const express = require('express');
const router = express.Router();
const connectDb = require('../config/db');

const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  console.log('Headers:', req.headers);
  console.log('Auth header:', req.headers['authorization']);
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }

    // Now fetch the specific user from database
    const { connectDb } = require('../config/database');
    const db = connectDb();
    
    db.query('SELECT * FROM users WHERE id = ?', [decoded.userId])
      .then(([rows]) => {
        if (rows.length === 0) {
          return res.status(404).json({ message: 'User not found' });
        }
        
        req.user = { 
          userId: rows[0].id, 
          role: rows[0].role, 
          email: rows[0].email ,
          first_name: rows[0].first_name,
          last_name: rows[0].last_name
        };
        next();
      })
      .catch(err => {
        console.error(err);
        res.status(500).json({ message: 'Database error' });
      });
  });
};

// Get current user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const db = connectDb();

    const [rows] = await db.query(
      'SELECT id, first_name, last_name, email, role, phone FROM users WHERE id = ?',
      [req.user.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile endpoint working',
      profile: rows[0]
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update current user profile
router.put('/me', authenticateToken, async (req, res) => {
  try {
    const db = connectDb();
    const updates = req.body;

    await db.query(
      `UPDATE users SET first_name = ?, last_name = ?, email = ?, phone = ? WHERE id = ?`,
      [updates.first_name, updates.last_name, updates.email, updates.phone, req.user.userId]
    );

    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.user.userId]);

    res.json({
      message: 'Profile updated successfully',
      profile: rows[0]
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;