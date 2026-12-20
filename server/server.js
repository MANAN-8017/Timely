const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { initDatabase } = require('./src/config/database');
const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: process.env.BODY_LIMIT || '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

const importRoute = (routePath, routeName) => {
  try {
    return require(routePath);
  } catch (error) {
    console.error(`❌ Failed to import ${routeName}:`, error.message);
    // Return a dummy router to prevent server crash
    const router = express.Router();
    router.get('*', (req, res) => {
      res.status(503).json({ error: `${routeName} service unavailable` });
    });
    return router;
  }
};

const announcementRoutes = importRoute('./src/routes/announcement', 'Announcement Routes');
const attendanceRoutes = importRoute('./src/routes/attendance', 'Attendance Routes');
const authRoutes = importRoute('./src/routes/auth', 'Auth Routes');
const profileRoutes = importRoute('./src/routes/profile', 'Profile Routes');
const timetableRoutes = importRoute('./src/routes/timetable', 'Timetable Routes');
const timetableApiRoutes = importRoute('./src/routes/timetableApi', 'TimetableApi Routes');
const timetableGeneratorRoutes = importRoute('./src/routes/timetableGenerator', 'TimetableGenerator Routes');
const usersRoutes = importRoute('./src/routes/users', 'Users Routes');

app.use('/api/announcement', announcementRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/timetableApi', timetableApiRoutes);
app.use('/api/timetableGenerator', timetableGeneratorRoutes);
app.use('/api/users', usersRoutes);

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Timely API Server is running',
    timestamp: new Date().toISOString(),
    version: process.env.API_VERSION || '1.0.0',
    features: {
      authentication: true,
      timetableGenerator: true,
      attendance: true,
      announcements: true,
      profiles: true
    }
  });
});

// Enhanced dashboard stats endpoint
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const { getDatabase } = require('./src/config/database');
    const db = getDatabase();
    
    // Check if tables exist before querying
    const checkTableQuery = `
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = ? AND table_name = ?
    `;
    
    // Helper function to safely get count
    const safeCount = async (tableName) => {
      try {
        const [tableExists] = await db.query(checkTableQuery, [process.env.MYSQL_DATABASE || 'sync_schedule', tableName]);
        if (tableExists[0].count === 0) return 0;
        
        const [result] = await db.query(`SELECT COUNT(*) as count FROM ${tableName}`);
        return result[0].count;
      } catch (error) {
        console.error(`Error counting ${tableName}:`, error.message);
        return 0;
      }
    };
    
    // Get counts safely
    const studentsCount = await safeCount('students');
    const facultyCount = await safeCount('faculty');
    const subjectsCount = await safeCount('subjects');
    const timetableCount = await safeCount('timetable');
    const announcementsCount = await safeCount('announcements');
    const generatedTimetablesCount = await safeCount('timetables');
    const classroomsCount = await safeCount('classrooms');
    const labsCount = await safeCount('labs');
    
    // Get recent activity safely
    let recentAttendance = 0;
    let recentTimetableGeneration = 0;
    let branchStats = [];
    
    try {
      const [attendanceResult] = await db.query(
        'SELECT COUNT(*) as count FROM attendance WHERE DATE(created_at) = CURDATE()'
      );
      recentAttendance = attendanceResult[0].count;
    } catch (error) {
      console.error('Error getting recent attendance:', error.message);
    }
    
    try {
      const [timetableResult] = await db.query(
        'SELECT COUNT(*) as count FROM timetables WHERE DATE(created_at) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)'
      );
      recentTimetableGeneration = timetableResult[0].count;
    } catch (error) {
      console.error('Error getting recent timetable generation:', error.message);
    }
    
    try {
      const [branchResult] = await db.query(`
        SELECT branch, COUNT(*) as count 
        FROM students 
        GROUP BY branch 
        ORDER BY count DESC
      `);
      branchStats = branchResult;
    } catch (error) {
      console.error('Error getting branch stats:', error.message);
    }
    
    res.json({
      // Original stats
      students: studentsCount,
      faculty: facultyCount,
      subjects: subjectsCount,
      timetableEntries: timetableCount,
      activeAnnouncements: announcementsCount,
      todayAttendance: recentAttendance,
      
      // Timetable generator stats
      generatedTimetables: generatedTimetablesCount,
      classrooms: classroomsCount,
      labs: labsCount,
      weeklyTimetableGeneration: recentTimetableGeneration,
      
      // Additional insights
      branchStats,
      systemHealth: {
        database: 'connected',
        lastUpdate: new Date().toISOString(),
        uptime: process.uptime()
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ 
      error: error.message,
      systemHealth: {
        database: 'error',
        lastUpdate: new Date().toISOString(),
        uptime: process.uptime()
      }
    });
  }
});

// Get all available branches and semesters (useful for frontend)
app.get('/api/metadata/branches-semesters', async (req, res) => {
  try {
    const { getDatabase } = require('./src/config/database');
    const db = getDatabase();
    
    const [branches] = await db.query('SELECT DISTINCT branch FROM students ORDER BY branch');
    const [semesters] = await db.query('SELECT DISTINCT semester FROM students ORDER BY semester');
    const [divisions] = await db.query('SELECT DISTINCT division FROM students ORDER BY division');
    
    res.json({
      branches: branches.map(b => b.branch),
      semesters: semesters.map(s => s.semester),
      divisions: divisions.map(d => d.division)
    });
  } catch (error) {
    console.error('Metadata error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(`Error on ${req.method} ${req.path}:`, error);
  
  // Handle specific error types
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ 
      message: 'Duplicate entry. Resource already exists.',
      error: 'Duplicate entry'
    });
  }
  
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ 
      message: 'Invalid reference. Referenced resource does not exist.',
      error: 'Foreign key constraint violation'
    });
  }
  
  if (error.name === 'ValidationError') {
    return res.status(400).json({ 
      message: 'Validation error',
      error: error.message 
    });
  }
  
  if (error.code === 'ECONNREFUSED') {
    return res.status(503).json({
      message: 'Database connection failed',
      error: 'Service temporarily unavailable'
    });
  }
  
  res.status(500).json({ 
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ 
    message: 'API endpoint not found',
    path: req.path,
    method: req.method,
    availableEndpoints: [
      '/api/health',
      '/api/auth',
      '/api/attendance',
      '/api/announcements',
      '/api/profile',
      '/api/timetable',
      '/api/timetableApi',
      '/api/timetableGenerator',
      '/api/dashboard/stats',
      '/api/users',
      '/api/metadata/branches-semesters'
    ]
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Timely API with Timetable Generator',
    version: process.env.API_VERSION || '1.0.0',
    features: {
      authentication: 'JWT-based user authentication',
      attendance: 'Student attendance management',
      announcements: 'System announcements',
      profiles: 'User profile management',
      timetable: 'Basic timetable operations',
      timetableGenerator: 'Advanced AI-powered timetable generation',
      dashboard: 'Comprehensive analytics dashboard'
    },
    endpoints: {
      health: '/api/health',
      auth: {
        login: 'POST /api/auth/login',
        register: 'POST /api/auth/register'
      },
      attendance: '/api/attendance',
      announcements: '/api/announcements',
      profile: '/api/profile',
      timetable: '/api/timetable',
      users: '/api/users',
      timetableGenerator: {
        faculty: 'GET|POST|DELETE /api/timetable-generator/faculty',
        classrooms: 'GET|POST /api/timetable-generator/classrooms',
        labs: 'GET|POST /api/timetable-generator/labs',
        subjects: 'GET|POST /api/timetable-generator/subjects',
        generate: 'POST /api/timetable-generator/generate',
        generated: 'GET /api/timetable-generator/generated',
        export: 'GET /api/timetable-generator/generated/:id/export',
        stats: 'GET /api/timetable-generator/stats',
        seed: 'POST /api/timetable-generator/seed',
        validate: 'POST /api/timetable-generator/validate/:id'
      },
      dashboard: '/api/dashboard/stats',
      metadata: '/api/metadata/branches-semesters'
    }
  });
});

// Start server
const PORT = process.env.PORT || 5000;

// Initialize database and start server
const startServer = async () => {
  try {
    console.log('🔧 Initializing database...');
    await initDatabase();
    console.log('✅ Database initialized successfully');
    
    app.listen(PORT, () => {
      console.log('🚀 Timely API Server Started');
      console.log(`📊 Server running on port ${PORT}`);
      console.log(`🌐 API Base URL: http://localhost:${PORT}/api`);
      console.log(`🔍 Health check: http://localhost:${PORT}/api/health`);
      console.log(`🗄️  Database: ${process.env.MYSQL_DATABASE || 'sync_schedule'}`);
      console.log('✅ Server ready to accept connections');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
const gracefulShutdown = async (signal) => {
  console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
  
  try {
    const { closeDatabase } = require('./src/config/database');
    await closeDatabase();
  } catch (error) {
    console.error('Error during shutdown:', error);
  }
  
  console.log('✅ Server shutdown complete');
  process.exit(0);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});
module.exports = app;