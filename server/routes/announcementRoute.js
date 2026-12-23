// src/routes/announcement.js
const express = require('express');
const router = express.Router();

// Test route
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Announcement routes are working!',
    route: '/api/announcement/test'
  });
});

// Get all announcements
router.get('/', async (req, res) => {
  try {
    const { limit = 10, offset = 0, type } = req.query;
    
    // TODO: Replace with actual database query
    const db = require('../config/database');
    let query = 'SELECT * FROM announcements WHERE 1=1';
    let params = [];
    
    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    const [announcements] = await db.execute(query, params);
    
    res.json({
      success: true,
      message: 'Announcements retrieved successfully',
      data: announcements,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: 3
      }
    });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving announcements',
      error: error.message
    });
  }
});

// Get announcement by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const db = require('../config/database');
    const [announcements] = await db.execute(
      'SELECT * FROM announcements WHERE id = ?',
      [id]
    );
    
    if (announcements.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Announcement retrieved successfully',
      data: announcements[0]
    });
    
  } catch (error) {
    console.error('Error fetching announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving announcement',
      error: error.message
    });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, content, type = 'general', priority = 'medium', tags } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required'
      });
    }
    
    if (!['general', 'academic', 'facility', 'event', 'emergency'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid announcement type'
      });
    }
    
    if (!['low', 'medium', 'high', 'urgent'].includes(priority)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid priority level'
      });
    }
    
    const db = require('../config/database');
    const [result] = await db.execute(
      'INSERT INTO announcements (title, content, type, priority, tags, author_id, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [title, content, type, priority, JSON.stringify(tags || []), req.user?.userId || 1]
    );
    
    res.status(201).json({
      success: true,
      message: 'Announcement created successfully',
      data: {
        id: Math.floor(Math.random() * 1000),
        title,
        content,
        type,
        priority,
        tags: tags || [],
        createdAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating announcement',
      error: error.message
    });
  }
});

// Update announcement
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, type, priority, tags } = req.body;
    
    // TODO: Replace with actual database update
    // const db = require('../config/database');
    // const [result] = await db.execute(
    //   'UPDATE announcements SET title = ?, content = ?, type = ?, priority = ?, tags = ?, updated_at = NOW() WHERE id = ?',
    //   [title, content, type, priority, JSON.stringify(tags || []), id]
    // );
    
    // if (result.affectedRows === 0) {
    //   return res.status(404).json({
    //     success: false,
    //     message: 'Announcement not found'
    //   });
    // }
    
    res.json({
      success: true,
      message: 'Announcement updated successfully',
      data: {
        id: parseInt(id),
        title,
        content,
        type,
        priority,
        tags: tags || [],
        updatedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Error updating announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating announcement',
      error: error.message
    });
  }
});

// Delete announcement
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // TODO: Replace with actual database deletion
    // const db = require('../config/database');
    // const [result] = await db.execute(
    //   'DELETE FROM announcements WHERE id = ?',
    //   [id]
    // );
    
    // if (result.affectedRows === 0) {
    //   return res.status(404).json({
    //     success: false,
    //     message: 'Announcement not found'
    //   });
    // }
    
    res.json({
      success: true,
      message: 'Announcement deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting announcement',
      error: error.message
    });
  }
});

// Get announcements by type
router.get('/type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { limit = 10 } = req.query;
    
    // TODO: Replace with actual database query
    // const db = require('../config/database');
    // const [announcements] = await db.execute(
    //   'SELECT * FROM announcements WHERE type = ? ORDER BY created_at DESC LIMIT ?',
    //   [type, parseInt(limit)]
    // );
    
    res.json({
      success: true,
      message: `${type} announcements retrieved successfully`,
      data: [
        {
          id: 1,
          title: `Sample ${type} Announcement`,
          content: `This is a ${type} announcement.`,
          type: type,
          priority: 'medium',
          createdAt: new Date().toISOString()
        }
      ]
    });
    
  } catch (error) {
    console.error('Error fetching announcements by type:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving announcements by type',
      error: error.message
    });
  }
});

module.exports = router;