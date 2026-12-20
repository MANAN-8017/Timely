const Announcement = require('../models/Announcement');

const announcementController = {
  // Create new announcement
  async createAnnouncement(req, res) {
    try {
      const { title, message, targetAudience, department, priority, publishDate, expiryDate } = req.body;

      if (!title || !message) {
        return res.status(400).json({ message: 'Title and message are required' });
      }

      const announcementData = {
        title,
        message,
        postedBy: req.user.userId,
        targetAudience: targetAudience || 'all',
        department,
        priority: priority || 'normal',
        publishDate: publishDate || new Date(),
        expiryDate
      };

      const announcementId = await Announcement.create(announcementData);
      const announcement = await Announcement.getById(announcementId);

      res.status(201).json({
        message: 'Announcement created successfully',
        announcement
      });
    } catch (error) {
      console.error('Create announcement error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get all announcements with filters
  async getAllAnnouncements(req, res) {
    try {
      const { targetAudience, department, priority, activeOnly } = req.query;
      
      const filters = {
        targetAudience,
        department,
        priority,
        activeOnly: activeOnly === 'true'
      };

      const announcements = await Announcement.getAll(filters);

      res.json({ announcements });
    } catch (error) {
      console.error('Get all announcements error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get announcements for current user
  async getUserAnnouncements(req, res) {
    try {
      const userRole = req.user.role;
      let userDepartment = null;

      // Get user department from profile if student or faculty
      if (userRole === 'student' || userRole === 'faculty') {
        // This would need to be implemented based on your user profile structure
        // For now, we'll get it from query params or leave it null
        userDepartment = req.query.department;
      }

      const announcements = await Announcement.getForUser(userRole, userDepartment);

      res.json({ announcements });
    } catch (error) {
      console.error('Get user announcements error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get announcement by ID
  async getAnnouncementById(req, res) {
    try {
      const { id } = req.params;

      const announcement = await Announcement.getById(id);

      if (!announcement) {
        return res.status(404).json({ message: 'Announcement not found' });
      }

      res.json({ announcement });
    } catch (error) {
      console.error('Get announcement by ID error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Update announcement
  async updateAnnouncement(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Check if announcement exists
      const existingAnnouncement = await Announcement.getById(id);
      if (!existingAnnouncement) {
        return res.status(404).json({ message: 'Announcement not found' });
      }

      // Check if user is authorized to update (only admin or original poster)
      if (req.user.role !== 'admin' && req.user.userId !== existingAnnouncement.posted_by) {
        return res.status(403).json({ message: 'Access denied' });
      }

      const updated = await Announcement.update(id, updateData);
      
      if (!updated) {
        return res.status(400).json({ message: 'No changes made' });
      }

      const updatedAnnouncement = await Announcement.getById(id);

      res.json({
        message: 'Announcement updated successfully',
        announcement: updatedAnnouncement
      });
    } catch (error) {
      console.error('Update announcement error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Delete announcement
  async deleteAnnouncement(req, res) {
    try {
      const { id } = req.params;

      // Check if announcement exists
      const existingAnnouncement = await Announcement.getById(id);
      if (!existingAnnouncement) {
        return res.status(404).json({ message: 'Announcement not found' });
      }

      // Check if user is authorized to delete (only admin or original poster)
      if (req.user.role !== 'admin' && req.user.userId !== existingAnnouncement.posted_by) {
        return res.status(403).json({ message: 'Access denied' });
      }

      const deleted = await Announcement.delete(id);
      
      if (!deleted) {
        return res.status(400).json({ message: 'Failed to delete announcement' });
      }

      res.json({ message: 'Announcement deleted successfully' });
    } catch (error) {
      console.error('Delete announcement error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get recent announcements
  async getRecentAnnouncements(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      
      const announcements = await Announcement.getRecent(limit);

      res.json({ announcements });
    } catch (error) {
      console.error('Get recent announcements error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get announcement statistics
  async getAnnouncementStats(req, res) {
    try {
      const priorityCounts = await Announcement.getCountByPriority();

      res.json({ priorityCounts });
    } catch (error) {
      console.error('Get announcement stats error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Search announcements
  async searchAnnouncements(req, res) {
    try {
      const { q: searchTerm, targetAudience, department, priority } = req.query;

      if (!searchTerm) {
        return res.status(400).json({ message: 'Search term is required' });
      }

      const filters = { targetAudience, department, priority };
      const announcements = await Announcement.search(searchTerm, filters);

      res.json({ announcements });
    } catch (error) {
      console.error('Search announcements error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
};

module.exports = announcementController;