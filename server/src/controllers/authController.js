// src/controllers/authController.js - Fixed version
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt'); // Add this import
const { getDatabase } = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

const authController = {
  // Login user
  async login(req, res) {
    try {
      const { email, password, role, first_name, last_name } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          success: false,
          message: 'Email and password are required' 
        });
      }

      const db = getDatabase();

      // Find user by email - Updated query to include all needed fields
      const [userRows] = await db.query(
        `SELECT 
          u.id,
          u.email,
          u.password,
          u.role,
          u.first_name,
          u.last_name,
          u.phone,
          u.address,
          u.profile_picture,
          u.is_active,
          u.last_login,
          u.login_count,
          u.email_verified,
          u.two_factor_enabled,
          u.timezone,
          u.language,
          u.notification_preferences,
          u.created_at,
          u.updated_at
        FROM users u 
        WHERE u.email = ? AND u.is_active = 1`,
        [email]
      );

      if (userRows.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      const user = userRows[0];

      // Check if role matches (if provided)
      if (role && user.role !== role) {
        return res.status(401).json({
          success: false,
          message: 'Invalid role for this user'
        });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid password' 
        });
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user.id,
          email: user.email,
          role: user.role
        },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      // Get role-specific profile data
      let profile = null;
      if (user.role === 'student') {
        const [studentRows] = await db.query(
          `SELECT 
            s.id as student_id,
            s.student_id as student_number,
            s.roll_number,
            s.department_id,
            s.semester,
            s.division,
            s.batch_year,
            d.name as department_name,
            d.code as department_code
          FROM students s
          LEFT JOIN departments d ON s.department_id = d.id
          WHERE s.user_id = ? AND s.academic_status = 'active'`,
          [user.id]
        );
        
        if (studentRows.length > 0) {
          profile = studentRows[0];
        }
      } else if (user.role === 'faculty') {
        const [facultyRows] = await db.query(
          `SELECT 
            f.id as faculty_id,
            f.employee_id,
            f.department_id,
            f.designation,
            f.is_hod,
            f.can_approve_requests,
            d.name as department_name,
            d.code as department_code
          FROM faculty f
          LEFT JOIN departments d ON f.department_id = d.id
          WHERE f.user_id = ?`,
          [user.id]
        );
        
        if (facultyRows.length > 0) {
          profile = facultyRows[0];
        }
      }

      // Update last login
      await db.query(
        'UPDATE users SET last_login = NOW(), login_count = login_count + 1 WHERE id = ?',
        [user.id]
      );

      // Return user data (excluding password)
      res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          first_name: user.first_name,
          last_name: user.last_name,
          name: `${user.first_name} ${user.last_name}`,
          phone: user.phone,
          address: user.address,
          profile_picture: user.profile_picture,
          is_active: user.is_active,
          last_login: user.last_login,
          login_count: user.login_count,
          email_verified: user.email_verified,
          two_factor_enabled: user.two_factor_enabled,
          timezone: user.timezone,
          language: user.language,
          notification_preferences: user.notification_preferences,
          created_at: user.created_at,
          updated_at: user.updated_at,
          profile_picture: user.profile_picture
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during login'
      });
    }
  },

  // Register user (if needed)
  async register(req, res) {
    try {
      const { email, password, role, first_name, last_name } = req.body;

      if (!email || !password || !role) {
        return res.status(400).json({
          success: false,
          message: 'Email, password, and role are required'
        });
      }

      if (!['student', 'faculty', 'admin'].includes(role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid role'
        });
      }

      const db = getDatabase();

      // Check if user already exists
      const [existingUsers] = await db.query(
        'SELECT id FROM users WHERE email = ?',
        [email]
      );

      if (existingUsers.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'User already exists'
        });
      }

      // Hash password before storing
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create new user
      const [result] = await db.query(
        `INSERT INTO users (email, password, role, first_name, last_name, is_active, email_verified) 
         VALUES (?, ?, ?, ?, ?, 1, 1)`,
        [email, hashedPassword, role, first_name || 'New', last_name || 'User']
      );

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        userId: result.insertId
      });

    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during registration'
      });
    }
  },

  // Verify token endpoint
  async verifyToken(req, res) {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];

      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'No token provided'
        });
      }

      const decoded = jwt.verify(token, JWT_SECRET);
      const userId = decoded.userId;

      const db = getDatabase();
      
      // Fixed query to match the returned fields
      const [userRows] = await db.query(
        `SELECT 
          u.id,
          u.email,
          u.role,
          u.first_name,
          u.last_name,
          u.phone,
          u.address,
          u.profile_picture,
          u.is_active,
          u.last_login,
          u.login_count,
          u.email_verified,
          u.two_factor_enabled,
          u.timezone,
          u.language,
          u.notification_preferences,
          u.created_at,
          u.updated_at
        FROM users u 
        WHERE u.id = ? AND u.is_active = 1`,
        [userId]
      );

      if (userRows.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'User not found'
        });
      }

      const user = userRows[0];

      res.json({
        success: true,
        valid: true,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          first_name: user.first_name,
          last_name: user.last_name,
          name: `${user.first_name} ${user.last_name}`,
          phone: user.phone,
          address: user.address,
          profile_picture: user.profile_picture,
          is_active: user.is_active,
          last_login: user.last_login,
          login_count: user.login_count,
          email_verified: user.email_verified,
          two_factor_enabled: user.two_factor_enabled,
          timezone: user.timezone,
          language: user.language,
          notification_preferences: user.notification_preferences,
          created_at: user.created_at,
          updated_at: user.updated_at
        }
      });

    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Invalid token'
        });
      } else if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expired'
        });
      }

      console.error('Auth check error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  },

  // Logout endpoint
  async logout(req, res) {
    try {
      res.json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        success: false,
        message: 'Server error during logout'
      });
    }
  }
};

module.exports = authController;