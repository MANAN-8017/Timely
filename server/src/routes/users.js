// src/routes/users.js
const express = require('express');
const router = express.Router();

const authenticateToken = (req, res, next) => {
  req.user = { userId: 1, role: 'admin' }; // Mock user
  next();
};

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Get all users (admin only)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // This is a placeholder - replace with your actual database logic
    res.json({
      message: 'Users endpoint working',
      users: []
    });
  } catch (error) {
    console.error('Users error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    res.json({
      message: `Get user ${id}`,
      user: { id, name: 'Sample User' }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;