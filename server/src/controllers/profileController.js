const Profile = require('../models/Profile');

const profileController = {
  // Get current user's profile
  async getMyProfile(req, res) {
    try {
      const userId = req.user.userId;
      const role = req.user.role;
      let profile;

      switch (role) {
        case 'student':
          profile = await Profile.getStudentProfile(userId);
          break;
        case 'faculty':
          profile = await Profile.getFacultyProfile(userId);
          break;
        case 'admin':
          profile = { id: userId, email: req.user.email, role: role };
          break;
        default:
          return res.status(400).json({ message: 'Invalid user role' });
      }

      if (!profile) {
        return res.status(404).json({ message: 'Profile not found' });
      }

      res.json({ profile });
    } catch (error) {
      console.error('Get my profile error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Update current user's profile
  async updateMyProfile(req, res) {
    try {
      const userId = req.user.userId;
      const role = req.user.role;
      const updateData = req.body;
      let updated;

      switch (role) {
        case 'student':
          updated = await Profile.updateStudentProfile(userId, updateData);
          break;
        case 'faculty':
          updated = await Profile.updateFacultyProfile(userId, updateData);
          break;
        case 'admin':
          return res.status(400).json({ message: 'Admin profile updates not supported yet' });
        default:
          return res.status(400).json({ message: 'Invalid user role' });
      }

      if (!updated) {
        return res.status(400).json({ message: 'No changes made or profile not found' });
      }

      // Get updated profile
      let profile;
      switch (role) {
        case 'student':
          profile = await Profile.getStudentProfile(userId);
          break;
        case 'faculty':
          profile = await Profile.getFacultyProfile(userId);
          break;
      }

      res.json({
        message: 'Profile updated successfully',
        profile
      });
    } catch (error) {
      console.error('Update my profile error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get all students (admin/faculty only)
  async getAllStudents(req, res) {
    try {
      const { department, semester, division } = req.query;
      const filters = { department, semester, division };

      const students = await Profile.getAllStudents(filters);

      res.json({ students });
    } catch (error) {
      console.error('Get all students error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get all faculty (admin only)
  async getAllFaculty(req, res) {
    try {
      const { department } = req.query;
      const filters = { department };

      const faculty = await Profile.getAllFaculty(filters);

      res.json({ faculty });
    } catch (error) {
      console.error('Get all faculty error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get profile by user ID (admin only)
  async getProfileById(req, res) {
    try {
      const { userId } = req.params;
      const { role } = req.query;

      if (!role) {
        return res.status(400).json({ message: 'Role parameter is required' });
      }

      let profile;
      switch (role) {
        case 'student':
          profile = await Profile.getStudentProfile(userId);
          break;
        case 'faculty':
          profile = await Profile.getFacultyProfile(userId);
          break;
        default:
          return res.status(400).json({ message: 'Invalid role' });
      }

      if (!profile) {
        return res.status(404).json({ message: 'Profile not found' });
      }

      res.json({ profile });
    } catch (error) {
      console.error('Get profile by ID error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Create student profile
  async createStudentProfile(req, res) {
    try {
      const profileData = req.body;

      if (!profileData.userId || !profileData.studentId || !profileData.rollNumber || !profileData.fullName) {
        return res.status(400).json({ 
          message: 'User ID, Student ID, Roll Number, and Full Name are required' 
        });
      }

      const profileId = await Profile.createStudentProfile(profileData.userId, profileData);
      const profile = await Profile.getStudentProfile(profileData.userId);

      res.status(201).json({
        message: 'Student profile created successfully',
        profile
      });
    } catch (error) {
      console.error('Create student profile error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Create faculty profile
  async createFacultyProfile(req, res) {
    try {
      const profileData = req.body;

      if (!profileData.userId || !profileData.employeeId || !profileData.fullName) {
        return res.status(400).json({ 
          message: 'User ID, Employee ID, and Full Name are required' 
        });
      }

      const profileId = await Profile.createFacultyProfile(profileData.userId, profileData);
      const profile = await Profile.getFacultyProfile(profileData.userId);

      res.status(201).json({
        message: 'Faculty profile created successfully',
        profile
      });
    } catch (error) {
      console.error('Create faculty profile error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Search students
  async searchStudents(req, res) {
    try {
      const { q: searchTerm, department, semester } = req.query;

      if (!searchTerm) {
        return res.status(400).json({ message: 'Search term is required' });
      }

      const filters = { department, semester };
      const students = await Profile.searchStudents(searchTerm, filters);

      res.json({ students });
    } catch (error) {
      console.error('Search students error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Search faculty
  async searchFaculty(req, res) {
    try {
      const { q: searchTerm, department } = req.query;

      if (!searchTerm) {
        return res.status(400).json({ message: 'Search term is required' });
      }

      const filters = { department };
      const faculty = await Profile.searchFaculty(searchTerm, filters);

      res.json({ faculty });
    } catch (error) {
      console.error('Search faculty error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Delete profile (admin only)
  async deleteProfile(req, res) {
    try {
      const { userId } = req.params;
      const { role } = req.query;

      if (!role) {
        return res.status(400).json({ message: 'Role parameter is required' });
      }

      let deleted;
      switch (role) {
        case 'student':
          deleted = await Profile.deleteStudentProfile(userId);
          break;
        case 'faculty':
          deleted = await Profile.deleteFacultyProfile(userId);
          break;
        default:
          return res.status(400).json({ message: 'Invalid role' });
      }

      if (!deleted) {
        return res.status(404).json({ message: 'Profile not found' });
      }

      res.json({ message: 'Profile deleted successfully' });
    } catch (error) {
      console.error('Delete profile error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
};

module.exports = profileController;