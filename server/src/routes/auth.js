// src/routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const router = express.Router();
const { getDatabase } = require('../config/database');

// Add request logging middleware for debugging
router.use((req, res, next) => {
  if (req.method === 'POST') {
    console.log('\n🔍 AUTH REQUEST DEBUG:');
    console.log('Method:', req.method);
    console.log('URL:', req.url);
    console.log('Content-Type:', req.get('Content-Type'));
    console.log('Body received:', JSON.stringify(req.body, null, 2));
    console.log('Body keys:', Object.keys(req.body || {}));
    console.log('--------------------------------\n');
  }
  next();
});

// Middleware function for token authentication
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access token required' 
    });
  }
  
  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ 
        success: false, 
        message: 'Invalid or expired token' 
      });
    }
    req.user = user;
    next();
  });
};

// Middleware function for admin authorization
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin access required' 
    });
  }
  next();
};

// Test route
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Auth routes are working!',
    route: '/api/auth/test',
    timestamp: new Date().toISOString()
  });
});

// Login route - accepts email, password, and role
router.post('/login', async (req, res) => {
  try {
    console.log('🔐 LOGIN ATTEMPT:');
    
    // Extract credentials - email, password, and selected role
    const email = req.body.email;
    const password = req.body.password;
    const selectedRole = req.body.role;
    
    console.log('Received email:', email);
    console.log('Password provided:', !!password);
    console.log('Selected role:', selectedRole);
    
    // Validate input
    if (!email || !password || !selectedRole) {
      console.log('❌ Missing credentials');
      return res.status(400).json({
        success: false,
        message: 'Email, password, and role are required',
        debug: {
          emailReceived: !!email,
          passwordReceived: !!password,
          roleReceived: !!selectedRole,
          bodyContent: req.body
        }
      });
    }
    
    console.log('✅ Credentials validated, querying database...');
    
    // Get database connection using the proper method
    const db = getDatabase();
    
    // Query user from database by email AND role
    const query = 'SELECT id, email, password, role, first_name, last_name FROM users WHERE email = ? AND role = ?';
    const params = [email, selectedRole];
    
    console.log('Database query:', query);
    console.log('Query params:', params);
    
    // Use consistent db.query method
    const [users] = await db.query(query, params);
    
    if (users.length === 0) {
      console.log('❌ User not found with the specified role');
      return res.status(401).json({
        success: false,
        message: `${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} user not found with this email`
      });
    }
    
    const user = users[0];
    console.log('✅ User found:', user.email, 'with role:', user.role);
    
    // Check if user account is active
    if (user.status === 'inactive' || user.status === 'suspended') {
      console.log('❌ Account inactive');
      return res.status(401).json({
        success: false,
        message: 'Account is inactive or suspended'
      });
    }
    
    // Verify password
    let passwordValid = false;
    
    if (user.password.startsWith('$2b$') || user.password.startsWith('$2a$')) {
      // Password is hashed with bcrypt
      passwordValid = await bcrypt.compare(password, user.password);
      console.log('Password check: bcrypt comparison');
    } else {
      // Plain text password (not recommended for production)
      passwordValid = password === user.password;
      console.log('Password check: plain text comparison');
      console.warn('⚠️  Warning: Using plain text password comparison');
    }
    
    if (!passwordValid) {
      console.log('❌ Invalid password');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
    
    console.log('✅ Password verified');
    
    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
    
    // Update last login time (optional)
    try {
      await db.query(
        'UPDATE users SET last_login = NOW() WHERE id = ?',
        [user.id]
      );
    } catch (updateError) {
      console.log('Warning: Could not update last login time:', updateError.message);
    }
    
    // Return success response in the format expected by frontend
    console.log('✅ Login successful, sending response...');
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
    
    console.log('✅ Login completed for user:', user.email);
    
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Register route
router.post('/register', async (req, res) => {
  try {
    console.log('\n📝 REGISTER ATTEMPT:');
    const { email, password, confirmPassword, role = 'student' } = req.body;
    
    console.log('Registration data:', { email, role, passwordProvided: !!password });
    
    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }
    
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match'
      });
    }
    
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }
    
    // Get database connection using the proper method
    const db = getDatabase();
    
    // Check if user already exists
    const [existingUsers] = await db.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Insert new user
    const [result] = await db.query(
      'INSERT INTO users (email, password, role, status, created_at) VALUES (?, ?, ?, ?, NOW())',
      [email, hashedPassword, role, 'active']
    );
    
    console.log('✅ User registered successfully with ID:', result.insertId);
    
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        userId: result.insertId,
        email: email,
        role: role
      }
    });
    
  } catch (error) {
    console.error('❌ Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Logout route
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

// Verify token route
router.get('/verify', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No token provided'
    });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    res.json({
      success: true,
      message: 'Token is valid',
      user: decoded
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
});

// Get current user profile (protected route)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    
    const [users] = await db.query(
      'SELECT id, email, role, status, created_at, last_login, first_name, last_name, phone, profile_picture FROM users WHERE id = ?',
      [req.user.userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      user: users[0]
    });
    
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Change password route (protected)
router.post('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password, new password, and confirmation are required'
      });
    }
    
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New passwords do not match'
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }
    
    const db = getDatabase();
    
    // Get current user
    const [users] = await db.query(
      'SELECT password FROM users WHERE id = ?',
      [req.user.userId]
    );
    
    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const user = users[0];
    
    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    
    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }
    
    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password
    await db.query(
      'UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?',
      [hashedNewPassword, req.user.userId]
    );
    
    res.json({
      success: true,
      message: 'Password changed successfully'
    });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Export router and middleware functions
module.exports = router;
module.exports.authenticateToken = authenticateToken;
module.exports.requireAdmin = requireAdmin;