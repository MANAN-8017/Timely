// src/routes/timetable.js - Dynamic version that works with your database
const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');
const { getDatabase } = require('../config/database');

// Get user profile endpoint (for timetable component)
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    
    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name,
        fullName: `${user.first_name} ${user.last_name}`,
        profile: user.role === 'student' ? user.studentProfile : 
                user.role === 'faculty' ? user.facultyProfile : null
      }
    });
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch user profile', 
      error: error.message 
    });
  }
});

// Get my timetable - automatically determines based on user role
router.get('/my-timetable', authenticateToken, async (req, res) => {
  try {
    const user = req.user;
    const db = getDatabase();
    let timetableData = [];

    console.log('User requesting timetable:', user);

    if (user.role === 'student') {
      if (!user.studentProfile) {
        return res.status(404).json({
          success: false,
          message: 'Student profile not found'
        });
      }

      const { department_id, semester, division } = user.studentProfile;
      console.log('Student profile:', { department_id, semester, division });
      
      // Modified query to handle the ID=0 issue by using LEFT JOINs and fallback values
      const [rows] = await db.query(
        `SELECT 
          t.id,
          t.day_of_week,
          t.time_slot,
          t.start_time,
          t.end_time,
          t.session_type,
          t.is_lab_session,
          t.notes,
          COALESCE(s.subject_name, 'Unknown Subject') as subject_name,
          COALESCE(s.subject_code, CONCAT('SUB', t.subject_id)) as subject_code,
          COALESCE(s.credits, 3) as credits,
          COALESCE(CONCAT(u.first_name, ' ', u.last_name), 'TBA') as faculty_name,
          COALESCE(f.employee_id, 'TBA') as employee_id,
          COALESCE(c.room_number, 'TBA') as classroom,
          COALESCE(l.name, NULL) as lab_name,
          d.name as department_name
        FROM timetable t
        LEFT JOIN subjects s ON (t.subject_id = s.id OR (t.subject_id = 0 AND s.id = 0))
        LEFT JOIN faculty f ON (t.faculty_id = f.id OR (t.faculty_id = 0 AND f.id = 0))
        LEFT JOIN users u ON f.user_id = u.id
        LEFT JOIN classrooms c ON (t.classroom_id = c.id OR (t.classroom_id = 0 AND c.id = 0))
        LEFT JOIN labs l ON (t.lab_id = l.id OR (t.lab_id = 0 AND l.id = 0))
        LEFT JOIN departments d ON t.department_id = d.id
        LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
        WHERE t.department_id = ? AND t.semester = ? AND t.division = ? 
        AND (ay.is_current = 1 OR ay.is_current IS NULL) 
        AND (t.is_active = 1 OR t.is_active IS NULL)
        ORDER BY 
          CASE t.day_of_week
            WHEN 'Monday' THEN 1
            WHEN 'Tuesday' THEN 2
            WHEN 'Wednesday' THEN 3
            WHEN 'Thursday' THEN 4
            WHEN 'Friday' THEN 5
            WHEN 'Saturday' THEN 6
            WHEN 'Sunday' THEN 7
          END,
          t.start_time`,
        [department_id, semester, division]
      );

      console.log('Student timetable query result:', rows);
      timetableData = rows;

    } else if (user.role === 'faculty') {
      if (!user.facultyProfile) {
        return res.status(404).json({
          success: false,
          message: 'Faculty profile not found'
        });
      }

      const { faculty_id } = user.facultyProfile;
      console.log('Faculty profile:', { faculty_id });
      
      const [rows] = await db.query(
        `SELECT 
          t.id,
          t.day_of_week,
          t.time_slot,
          t.start_time,
          t.end_time,
          t.session_type,
          t.is_lab_session,
          t.notes,
          COALESCE(s.subject_name, 'Unknown Subject') as subject_name,
          COALESCE(s.subject_code, CONCAT('SUB', t.subject_id)) as subject_code,
          COALESCE(s.credits, 3) as credits,
          d.name as department_name,
          CONCAT(d.name, ' - Sem ', t.semester, ' Div ', t.division) as class_info,
          COALESCE(c.room_number, 'TBA') as classroom,
          COALESCE(l.name, NULL) as lab_name,
          t.semester,
          t.division
        FROM timetable t
        LEFT JOIN departments d ON t.department_id = d.id
        LEFT JOIN subjects s ON (t.subject_id = s.id OR (t.subject_id = 0 AND s.id = 0))
        LEFT JOIN faculty f ON (t.faculty_id = f.id OR (t.faculty_id = 0 AND f.id = 0))
        LEFT JOIN classrooms c ON (t.classroom_id = c.id OR (t.classroom_id = 0 AND c.id = 0))
        LEFT JOIN labs l ON (t.lab_id = l.id OR (t.lab_id = 0 AND l.id = 0))
        LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
        WHERE (f.id = ? OR (t.faculty_id = 0 AND f.id = 0))
        AND (ay.is_current = 1 OR ay.is_current IS NULL) 
        AND (t.is_active = 1 OR t.is_active IS NULL)
        ORDER BY 
          CASE t.day_of_week
            WHEN 'Monday' THEN 1
            WHEN 'Tuesday' THEN 2
            WHEN 'Wednesday' THEN 3
            WHEN 'Thursday' THEN 4
            WHEN 'Friday' THEN 5
            WHEN 'Saturday' THEN 6
            WHEN 'Sunday' THEN 7
          END,
          t.start_time`,
        [faculty_id]
      );

      console.log('Faculty timetable query result:', rows);
      timetableData = rows;

    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role for personal timetable'
      });
    }

    res.json({ 
      success: true,
      timetable: timetableData,
      user: {
        role: user.role,
        name: `${user.first_name} ${user.last_name}`,
        department: user.role === 'student' ? user.studentProfile?.department_name : 
                   user.role === 'faculty' ? user.facultyProfile?.department_name : null,
        semester: user.role === 'student' ? user.studentProfile?.semester : null,
        division: user.role === 'student' ? user.studentProfile?.division : null,
        designation: user.role === 'faculty' ? user.facultyProfile?.designation : null
      }
    });
  } catch (error) {
    console.error('Get my timetable error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch personal timetable', 
      error: error.message 
    });
  }
});

// Get all timetable entries - completely dynamic
router.get('/all', authenticateToken, async (req, res) => {
  try {
    const { department, semester, division, facultyId, dayOfWeek } = req.query;
    const db = getDatabase();
    
    let query = `
      SELECT 
        t.id,
        t.department_id,
        t.semester,
        t.division,
        t.day_of_week,
        t.time_slot,
        t.start_time,
        t.end_time,
        t.session_type,
        t.is_lab_session,
        t.notes,
        COALESCE(s.subject_name, 'Unknown Subject') as subject_name,
        COALESCE(s.subject_code, CONCAT('SUB', t.subject_id)) as subject_code,
        COALESCE(s.credits, 3) as credits,
        COALESCE(CONCAT(u.first_name, ' ', u.last_name), 'TBA') as faculty_name,
        COALESCE(f.employee_id, 'TBA') as employee_id,
        COALESCE(d.name, 'Unknown Department') as department_name,
        COALESCE(c.room_number, 'TBA') as classroom,
        COALESCE(l.name, NULL) as lab_name,
        CONCAT(COALESCE(d.name, 'Unknown Department'), ' - Sem ', t.semester, ' Div ', t.division) as class_info
      FROM timetable t
      LEFT JOIN departments d ON t.department_id = d.id
      LEFT JOIN subjects s ON (t.subject_id = s.id OR (t.subject_id = 0 AND s.id = 0))
      LEFT JOIN faculty f ON (t.faculty_id = f.id OR (t.faculty_id = 0 AND f.id = 0))
      LEFT JOIN users u ON f.user_id = u.id
      LEFT JOIN classrooms c ON (t.classroom_id = c.id OR (t.classroom_id = 0 AND c.id = 0))
      LEFT JOIN labs l ON (t.lab_id = l.id OR (t.lab_id = 0 AND l.id = 0))
      LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
      WHERE (ay.is_current = 1 OR ay.is_current IS NULL) 
      AND (t.is_active = 1 OR t.is_active IS NULL)
    `;
    const params = [];

    // Dynamic filtering
    if (department) {
      query += ' AND t.department_id = ?';
      params.push(department);
    }

    if (semester) {
      query += ' AND t.semester = ?';
      params.push(semester);
    }

    if (division) {
      query += ' AND t.division = ?';
      params.push(division);
    }

    if (facultyId) {
      query += ' AND (t.faculty_id = ? OR (t.faculty_id = 0 AND ? = 0))';
      params.push(facultyId, facultyId);
    }

    if (dayOfWeek) {
      query += ' AND t.day_of_week = ?';
      params.push(dayOfWeek);
    }

    query += ` ORDER BY 
               COALESCE(d.name, 'Unknown'), t.semester, t.division,
               CASE t.day_of_week
                 WHEN 'Monday' THEN 1
                 WHEN 'Tuesday' THEN 2
                 WHEN 'Wednesday' THEN 3
                 WHEN 'Thursday' THEN 4
                 WHEN 'Friday' THEN 5
                 WHEN 'Saturday' THEN 6
                 WHEN 'Sunday' THEN 7
               END,
               t.start_time`;

    console.log('All timetable query:', query);
    console.log('Params:', params);

    const [rows] = await db.query(query, params);
    
    console.log('All timetable result count:', rows.length);
    
    res.json({ 
      success: true,
      entries: rows,
      count: rows.length
    });
  } catch (error) {
    console.error('Get all timetable entries error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch timetable entries', 
      error: error.message 
    });
  }
});

// Get available departments
router.get('/departments', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    const [rows] = await db.query(
      'SELECT id, code, name FROM departments WHERE is_active = 1 ORDER BY name'
    );
    
    res.json({ 
      success: true,
      departments: rows 
    });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch departments', 
      error: error.message 
    });
  }
});

// Get all unique semesters and divisions from timetable
router.get('/metadata', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    
    const [semesters] = await db.query(
      'SELECT DISTINCT semester FROM timetable WHERE semester IS NOT NULL ORDER BY semester'
    );
    
    const [divisions] = await db.query(
      'SELECT DISTINCT division FROM timetable WHERE division IS NOT NULL ORDER BY division'
    );
    
    const [days] = await db.query(
      'SELECT DISTINCT day_of_week FROM timetable WHERE day_of_week IS NOT NULL ORDER BY CASE day_of_week WHEN "Monday" THEN 1 WHEN "Tuesday" THEN 2 WHEN "Wednesday" THEN 3 WHEN "Thursday" THEN 4 WHEN "Friday" THEN 5 WHEN "Saturday" THEN 6 WHEN "Sunday" THEN 7 END'
    );

    const [timeSlots] = await db.query(
      'SELECT DISTINCT time_slot FROM timetable WHERE time_slot IS NOT NULL ORDER BY start_time'
    );
    
    res.json({ 
      success: true,
      metadata: {
        semesters: semesters.map(s => s.semester),
        divisions: divisions.map(d => d.division),
        days: days.map(d => d.day_of_week),
        timeSlots: timeSlots.map(t => t.time_slot)
      }
    });
  } catch (error) {
    console.error('Get metadata error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch metadata', 
      error: error.message 
    });
  }
});

// Get timetable statistics - dynamic version
router.get('/statistics', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    
    const [totalClasses] = await db.query(
      `SELECT COUNT(*) as count FROM timetable t
       LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
       WHERE (ay.is_current = 1 OR ay.is_current IS NULL) 
       AND (t.is_active = 1 OR t.is_active IS NULL)`
    );
    
    const [totalDepartments] = await db.query(
      `SELECT COUNT(DISTINCT t.department_id) as count FROM timetable t
       LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
       WHERE (ay.is_current = 1 OR ay.is_current IS NULL) 
       AND (t.is_active = 1 OR t.is_active IS NULL)`
    );
    
    const [activeFaculty] = await db.query(
      `SELECT COUNT(DISTINCT t.faculty_id) as count FROM timetable t
       LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
       WHERE t.faculty_id IS NOT NULL 
       AND (ay.is_current = 1 OR ay.is_current IS NULL) 
       AND (t.is_active = 1 OR t.is_active IS NULL)`
    );
    
    const [subjectsCount] = await db.query(
      `SELECT COUNT(DISTINCT t.subject_id) as count FROM timetable t
       LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
       WHERE t.subject_id IS NOT NULL 
       AND (ay.is_current = 1 OR ay.is_current IS NULL) 
       AND (t.is_active = 1 OR t.is_active IS NULL)`
    );

    // Additional statistics
    const [weeklyStats] = await db.query(
      `SELECT 
         day_of_week,
         COUNT(*) as class_count
       FROM timetable t
       LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
       WHERE (ay.is_current = 1 OR ay.is_current IS NULL) 
       AND (t.is_active = 1 OR t.is_active IS NULL)
       GROUP BY day_of_week
       ORDER BY CASE day_of_week 
         WHEN 'Monday' THEN 1 
         WHEN 'Tuesday' THEN 2 
         WHEN 'Wednesday' THEN 3 
         WHEN 'Thursday' THEN 4 
         WHEN 'Friday' THEN 5 
         WHEN 'Saturday' THEN 6 
         WHEN 'Sunday' THEN 7 
       END`
    );

    const [sessionTypes] = await db.query(
      `SELECT 
         session_type,
         COUNT(*) as count
       FROM timetable t
       LEFT JOIN academic_years ay ON t.academic_year_id = ay.id
       WHERE (ay.is_current = 1 OR ay.is_current IS NULL) 
       AND (t.is_active = 1 OR t.is_active IS NULL)
       GROUP BY session_type`
    );

    res.json({
      success: true,
      statistics: {
        totalClasses: totalClasses[0].count,
        totalDepartments: totalDepartments[0].count,
        activeFaculty: activeFaculty[0].count,
        subjectsCount: subjectsCount[0].count,
        weeklyDistribution: weeklyStats,
        sessionTypeDistribution: sessionTypes
      }
    });
  } catch (error) {
    console.error('Get timetable statistics error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch statistics', 
      error: error.message 
    });
  }
});

// Debug endpoint to check raw timetable data
router.get('/debug', authenticateToken, async (req, res) => {
  try {
    const db = getDatabase();
    
    const [timetableRows] = await db.query('SELECT * FROM timetable LIMIT 5');
    const [subjectRows] = await db.query('SELECT * FROM subjects LIMIT 5');
    const [facultyRows] = await db.query('SELECT * FROM faculty LIMIT 5');
    const [departmentRows] = await db.query('SELECT * FROM departments LIMIT 5');
    const [academicYears] = await db.query('SELECT * FROM academic_years');
    
    res.json({
      success: true,
      debug: {
        timetableSample: timetableRows,
        subjectsSample: subjectRows,
        facultySample: facultyRows,
        departmentsSample: departmentRows,
        academicYears: academicYears,
        userProfile: req.user
      }
    });
  } catch (error) {
    console.error('Debug endpoint error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Debug failed', 
      error: error.message 
    });
  }
});

module.exports = router;