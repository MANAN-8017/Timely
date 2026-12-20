// routes/debugTimetableGenerator.js - Simplified routes for debugging
const express = require('express');
const router = express.Router();

// Simple middleware that doesn't require auth for debugging
const debugMiddleware = (req, res, next) => {
  console.log(`[DEBUG] ${req.method} ${req.path} - ${new Date().toISOString()}`);
  req.user = { userId: 1, role: 'admin' }; // Mock user for debugging
  next();
};

// Test database connection
const testConnection = async () => {
  try {
    // Try to import database config
    const { getDatabase } = require('../config/database');
    const db = getDatabase();
    
    // Test simple query
    const [result] = await db.query('SELECT 1 as test');
    return { connected: true, result: result[0] };
  } catch (error) {
    return { connected: false, error: error.message };
  }
};

// Health check endpoint
router.get('/health', async (req, res) => {
  try {
    const dbStatus = await testConnection();
    
    res.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      database: dbStatus,
      environment: {
        nodeEnv: process.env.NODE_ENV,
        port: process.env.PORT || 'default',
        hasDbConfig: !!process.env.MYSQL_DATABASE
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Debug faculty endpoint with error handling
router.get('/faculty', debugMiddleware, async (req, res) => {
  try {
    console.log('[DEBUG] Faculty endpoint called');
    
    // Check if database is available
    const dbStatus = await testConnection();
    if (!dbStatus.connected) {
      console.log('[DEBUG] Database not connected, returning mock data');
      return res.json([
        {
          id: 1,
          name: 'Dr. John Smith',
          email: 'john.smith@college.edu',
          department: 'Computer Science',
          subjects: ['Data Structures', 'Algorithms'],
          max_hours_per_week: 20
        },
        {
          id: 2,
          name: 'Prof. Sarah Johnson',
          email: 'sarah.johnson@college.edu',
          department: 'Mathematics',
          subjects: ['Calculus', 'Statistics'],
          max_hours_per_week: 18
        }
      ]);
    }

    // Try database query
    const { getDatabase } = require('../config/database');
    const db = getDatabase();
    
    // Check if faculty table exists
    const [tableCheck] = await db.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE() AND table_name = 'faculty'
    `);
    
    if (tableCheck[0].count === 0) {
      console.log('[DEBUG] Faculty table does not exist, returning mock data');
      return res.json([
        {
          id: 1,
          name: 'Dr. John Smith',
          email: 'john.smith@college.edu',
          department: 'Computer Science',
          subjects: ['Data Structures', 'Algorithms'],
          max_hours_per_week: 20
        }
      ]);
    }

    // Query faculty table
    const [faculty] = await db.query('SELECT * FROM faculty LIMIT 10');
    
    // Parse JSON fields safely
    const facultyWithSubjects = faculty.map(fac => ({
      ...fac,
      subjects: (() => {
        try {
          return JSON.parse(fac.subjects || '[]');
        } catch (e) {
          return [];
        }
      })()
    }));
    
    console.log(`[DEBUG] Found ${faculty.length} faculty members`);
    res.json(facultyWithSubjects);

  } catch (error) {
    console.error('[DEBUG] Faculty endpoint error:', error);
    res.status(500).json({
      error: 'Faculty endpoint failed',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Debug subjects endpoint
router.get('/subjects', debugMiddleware, async (req, res) => {
  try {
    console.log('[DEBUG] Subjects endpoint called');
    
    const dbStatus = await testConnection();
    if (!dbStatus.connected) {
      return res.json([
        {
          id: 1,
          name: 'Data Structures',
          code: 'CS301',
          branch: 'Computer Science',
          semester: 3,
          lectures_per_week: 4,
          is_lab: false,
          duration: 1
        },
        {
          id: 2,
          name: 'Programming Lab',
          code: 'CS303L',
          branch: 'Computer Science',
          semester: 3,
          lectures_per_week: 2,
          is_lab: true,
          duration: 2
        }
      ]);
    }

    const { getDatabase } = require('../config/database');
    const db = getDatabase();
    
    // Check if subjects table exists
    const [tableCheck] = await db.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE() AND table_name = 'subjects'
    `);
    
    if (tableCheck[0].count === 0) {
      return res.json([
        {
          id: 1,
          name: 'Data Structures',
          code: 'CS301',
          branch: 'Computer Science',
          semester: 3,
          lectures_per_week: 4,
          is_lab: false,
          duration: 1
        }
      ]);
    }

    const { branch, semester } = req.query;
    let query = 'SELECT * FROM subjects WHERE 1=1';
    const params = [];
    
    if (branch) {
      query += ' AND branch = ?';
      params.push(branch);
    }
    
    if (semester) {
      query += ' AND semester = ?';
      params.push(parseInt(semester));
    }
    
    query += ' LIMIT 20';
    
    const [subjects] = await db.query(query, params);
    console.log(`[DEBUG] Found ${subjects.length} subjects`);
    res.json(subjects);

  } catch (error) {
    console.error('[DEBUG] Subjects endpoint error:', error);
    res.status(500).json({
      error: 'Subjects endpoint failed',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Debug classrooms endpoint
router.get('/classrooms', debugMiddleware, async (req, res) => {
  try {
    console.log('[DEBUG] Classrooms endpoint called');
    
    const dbStatus = await testConnection();
    if (!dbStatus.connected) {
      return res.json([
        {
          id: 1,
          name: 'Room 101',
          capacity: 60,
          type: 'Lecture Hall',
          equipment: ['Projector', 'Whiteboard']
        },
        {
          id: 2,
          name: 'Room 102',
          capacity: 40,
          type: 'Classroom',
          equipment: ['Whiteboard']
        }
      ]);
    }

    const { getDatabase } = require('../config/database');
    const db = getDatabase();
    
    // Check if classrooms table exists
    const [tableCheck] = await db.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE() AND table_name = 'classrooms'
    `);
    
    if (tableCheck[0].count === 0) {
      return res.json([
        {
          id: 1,
          name: 'Room 101',
          capacity: 60,
          type: 'Lecture Hall',
          equipment: ['Projector', 'Whiteboard']
        }
      ]);
    }

    const [classrooms] = await db.query('SELECT * FROM classrooms LIMIT 20');
    
    const classroomsWithEquipment = classrooms.map(room => ({
      ...room,
      equipment: (() => {
        try {
          return JSON.parse(room.equipment || '[]');
        } catch (e) {
          return [];
        }
      })()
    }));
    
    console.log(`[DEBUG] Found ${classrooms.length} classrooms`);
    res.json(classroomsWithEquipment);

  } catch (error) {
    console.error('[DEBUG] Classrooms endpoint error:', error);
    res.status(500).json({
      error: 'Classrooms endpoint failed',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Debug labs endpoint
router.get('/labs', debugMiddleware, async (req, res) => {
  try {
    console.log('[DEBUG] Labs endpoint called');
    
    const dbStatus = await testConnection();
    if (!dbStatus.connected) {
      return res.json([
        {
          id: 1,
          name: 'Computer Lab 1',
          capacity: 30,
          lab_type: 'Computer Lab',
          equipment: ['30 Computers', 'Projector'],
          subjects: ['Programming', 'Data Structures']
        }
      ]);
    }

    const { getDatabase } = require('../config/database');
    const db = getDatabase();
    
    // Check if labs table exists
    const [tableCheck] = await db.query(`
      SELECT COUNT(*) as count 
      FROM information_schema.tables 
      WHERE table_schema = DATABASE() AND table_name = 'labs'
    `);
    
    if (tableCheck[0].count === 0) {
      return res.json([
        {
          id: 1,
          name: 'Computer Lab 1',
          capacity: 30,
          lab_type: 'Computer Lab',
          equipment: ['30 Computers', 'Projector'],
          subjects: ['Programming', 'Data Structures']
        }
      ]);
    }

    const [labs] = await db.query('SELECT * FROM labs LIMIT 20');
    
    const labsWithData = labs.map(lab => ({
      ...lab,
      equipment: (() => {
        try {
          return JSON.parse(lab.equipment || '[]');
        } catch (e) {
          return [];
        }
      })(),
      subjects: (() => {
        try {
          return JSON.parse(lab.subjects || '[]');
        } catch (e) {
          return [];
        }
      })()
    }));
    
    console.log(`[DEBUG] Found ${labs.length} labs`);
    res.json(labsWithData);

  } catch (error) {
    console.error('[DEBUG] Labs endpoint error:', error);
    res.status(500).json({
      error: 'Labs endpoint failed',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Simple generation endpoint that always works
router.post('/generate', debugMiddleware, async (req, res) => {
  try {
    console.log('[DEBUG] Generate endpoint called');
    console.log('[DEBUG] Request body:', JSON.stringify(req.body, null, 2));
    
    const { branch, semester, division, courses = [], labs = [] } = req.body;
    
    // Simple mock timetable generation
    const mockTimetable = {
      success: true,
      method: 'mock_generation',
      timetable: {
        [`semester_${semester || 4}`]: {
          [`section_${division || 'A'}`]: generateMockSchedule(courses, labs)
        }
      },
      statistics: {
        generationTime: Math.floor(Math.random() * 1000) + 500,
        fitness: Math.floor(Math.random() * 100) + 850,
        totalViolations: Math.floor(Math.random() * 5),
        utilizationRate: Math.floor(Math.random() * 20) + 70,
        teacherWorkload: courses.reduce((acc, course) => {
          if (course.teacher) {
            acc[course.teacher] = (acc[course.teacher] || 0) + (course.duration || 1);
          }
          return acc;
        }, {}),
        violations: []
      }
    };
    
    console.log('[DEBUG] Generated mock timetable');
    res.json(mockTimetable);

  } catch (error) {
    console.error('[DEBUG] Generate endpoint error:', error);
    res.status(500).json({
      error: 'Generate endpoint failed',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Helper function to generate mock schedule
function generateMockSchedule(courses, labs) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = 7;
  const schedule = {};
  
  days.forEach(day => {
    schedule[day] = [];
    for (let period = 0; period < periods; period++) {
      if (period === 3) { // Lunch break
        schedule[day].push({ type: 'break', course: 'Lunch Break' });
      } else if (period < courses.length) {
        const course = courses[period % courses.length];
        schedule[day].push({
          type: 'course',
          course: course.name || 'Sample Course',
          teacher: course.teacher || 'Sample Teacher'
        });
      } else if (labs.length > 0 && period >= courses.length) {
        const lab = labs[(period - courses.length) % labs.length];
        schedule[day].push({
          type: 'lab',
          course: lab.name || 'Sample Lab',
          teacher: lab.teacher1 || 'Lab Supervisor',
          batch1: lab.batch1 || 'B1',
          batch2: lab.batch2 || 'B2'
        });
      } else {
        schedule[day].push({ type: 'free' });
      }
    }
  });
  
  return schedule;
}

// List all available endpoints
router.get('/endpoints', (req, res) => {
  res.json({
    available_endpoints: [
      'GET /api/timetableGenerator/health - Health check',
      'GET /api/timetableGenerator/faculty - Get faculty list',
      'GET /api/timetableGenerator/subjects - Get subjects list',
      'GET /api/timetableGenerator/classrooms - Get classrooms list',
      'GET /api/timetableGenerator/labs - Get labs list',
      'POST /api/timetableGenerator/generate - Generate timetable',
      'GET /api/timetableGenerator/endpoints - This endpoint'
    ],
    note: 'These are debug endpoints that work without authentication and provide fallback data if database is not available'
  });
});

module.exports = router;