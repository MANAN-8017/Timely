// controllers/timetableController.js
const { getDatabase } = require('../config/database');

const timetableController = {
  // Get class timetable using real user data
  async getClassTimetable(req, res) {
    try {
      let { department, semester, division } = req.query;
      const user = req.user;

      // If student, use their profile data instead of query params
      if (user.role === 'student') {
        department = user.studentProfile.department_id;
        semester = user.studentProfile.semester;
        division = user.studentProfile.division;
      }

      if (!department || !semester || !division) {
        return res.status(400).json({ 
          success: false,
          message: 'Department, semester, and division are required' 
        });
      }

      const db = getDatabase();
      const [rows] = await db.execute(
        `SELECT 
          t.id,
          t.day_of_week,
          t.time_slot,
          t.start_time,
          t.end_time,
          t.session_type,
          t.is_lab_session,
          t.notes,
          s.subject_name,
          s.subject_code,
          s.credits,
          CONCAT(u.first_name, ' ', u.last_name) as faculty_name,
          f.employee_id,
          c.room_number as classroom,
          l.name as lab_name,
          d.name as department_name
        FROM timetable t
        JOIN departments d ON t.department_id = d.id
        JOIN subjects s ON t.subject_id = s.id
        JOIN faculty f ON t.faculty_id = f.id
        JOIN users u ON f.user_id = u.id
        LEFT JOIN classrooms c ON t.classroom_id = c.id
        LEFT JOIN labs l ON t.lab_id = l.id
        JOIN academic_years ay ON t.academic_year_id = ay.id
        WHERE t.department_id = ? AND t.semester = ? AND t.division = ? 
        AND ay.is_current = 1 AND t.is_active = 1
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
        [department, semester, division]
      );

      res.json({ 
        success: true,
        timetable: rows,
        user: {
          role: user.role,
          name: `${user.first_name} ${user.last_name}`,
          department: user.role === 'student' ? user.studentProfile.department_name : null,
          semester: user.role === 'student' ? user.studentProfile.semester : null,
          division: user.role === 'student' ? user.studentProfile.division : null
        }
      });
    } catch (error) {
      console.error('Get class timetable error:', error);
      res.status(500).json({ 
        success: false,
        message: 'Failed to fetch class timetable', 
        error: error.message 
      });
    }
  },

  // Get faculty timetable using real faculty data
  async getFacultyTimetable(req, res) {
    try {
      const user = req.user;
      let facultyId;

      // If faculty user, use their own faculty ID
      if (user.role === 'faculty') {
        facultyId = user.facultyProfile.faculty_id;
      } else if (user.role === 'admin') {
        // Admin can view any faculty's timetable
        facultyId = req.params.facultyId;
        if (!facultyId) {
          return res.status(400).json({ 
            success: false,
            message: 'Faculty ID is required' 
          });
        }
      } else {
        return res.status(403).json({ 
          success: false,
          message: 'Access denied' 
        });
      }

      const db = getDatabase();
      const [rows] = await db.execute(
        `SELECT 
          t.id,
          t.day_of_week,
          t.time_slot,
          t.start_time,
          t.end_time,
          t.session_type,
          t.is_lab_session,
          t.notes,
          s.subject_name,
          s.subject_code,
          s.credits,
          d.name as department_name,
          CONCAT(d.name, ' - Sem ', t.semester, ' Div ', t.division) as class_info,
          c.room_number as classroom,
          l.name as lab_name,
          t.semester,
          t.division
        FROM timetable t
        JOIN departments d ON t.department_id = d.id
        JOIN subjects s ON t.subject_id = s.id
        JOIN faculty f ON t.faculty_id = f.id
        LEFT JOIN classrooms c ON t.classroom_id = c.id
        LEFT JOIN labs l ON t.lab_id = l.id
        JOIN academic_years ay ON t.academic_year_id = ay.id
        WHERE f.id = ? AND ay.is_current = 1 AND t.is_active = 1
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
        [facultyId]
      );

      res.json({ 
        success: true,
        timetable: rows,
        user: {
          role: user.role,
          name: `${user.first_name} ${user.last_name}`,
          department: user.role === 'faculty' ? user.facultyProfile.department_name : null,
          designation: user.role === 'faculty' ? user.facultyProfile.designation : null
        }
      });
    } catch (error) {
      console.error('Get faculty timetable error:', error);
      res.status(500).json({ 
        success: false,
        message: 'Failed to fetch faculty timetable', 
        error: error.message 
      });
    }
  },

  // Get my timetable - automatically determines based on user role
  async getMyTimetable(req, res) {
    try {
      const user = req.user;

      if (user.role === 'student') {
        // Set query params for student
        req.query = {
          department: user.studentProfile.department_id.toString(),
          semester: user.studentProfile.semester.toString(),
          division: user.studentProfile.division
        };
        return this.getClassTimetable(req, res);
      } else if (user.role === 'faculty') {
        // Set params for faculty
        req.params = { facultyId: user.facultyProfile.faculty_id.toString() };
        return this.getFacultyTimetable(req, res);
      } else {
        return res.status(400).json({ 
          success: false,
          message: 'Invalid user role for personal timetable' 
        });
      }
    } catch (error) {
      console.error('Get my timetable error:', error);
      res.status(500).json({ 
        success: false,
        message: 'Failed to fetch personal timetable', 
        error: error.message 
      });
    }
  },

  // Get all timetable entries (admin only)
  async getAllEntries(req, res) {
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
          s.subject_name,
          s.subject_code,
          s.credits,
          CONCAT(u.first_name, ' ', u.last_name) as faculty_name,
          f.employee_id,
          d.name as department_name,
          c.room_number as classroom,
          l.name as lab_name
        FROM timetable t
        JOIN departments d ON t.department_id = d.id
        JOIN subjects s ON t.subject_id = s.id
        JOIN faculty f ON t.faculty_id = f.id
        JOIN users u ON f.user_id = u.id
        LEFT JOIN classrooms c ON t.classroom_id = c.id
        LEFT JOIN labs l ON t.lab_id = l.id
        JOIN academic_years ay ON t.academic_year_id = ay.id
        WHERE ay.is_current = 1 AND t.is_active = 1
      `;
      const params = [];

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
        query += ' AND t.faculty_id = ?';
        params.push(facultyId);
      }

      if (dayOfWeek) {
        query += ' AND t.day_of_week = ?';
        params.push(dayOfWeek);
      }

      query += ` ORDER BY d.name, t.semester, t.division,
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

      const [rows] = await db.execute(query, params);
      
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
  },

  // Get user profile
  async getUserProfile(req, res) {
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
  },

  // Get available departments (for admin filters)
  async getDepartments(req, res) {
    try {
      const db = getDatabase();
      const [rows] = await db.execute(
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
  },

  // Get timetable statistics
  async getStatistics(req, res) {
    try {
      const db = getDatabase();
      
      const [totalClasses] = await db.execute(
        `SELECT COUNT(*) as count FROM timetable t
         JOIN academic_years ay ON t.academic_year_id = ay.id
         WHERE ay.is_current = 1 AND t.is_active = 1`
      );
      
      const [totalDepartments] = await db.execute(
        `SELECT COUNT(DISTINCT t.department_id) as count FROM timetable t
         JOIN academic_years ay ON t.academic_year_id = ay.id
         WHERE ay.is_current = 1 AND t.is_active = 1`
      );
      
      const [activeFaculty] = await db.execute(
        `SELECT COUNT(DISTINCT t.faculty_id) as count FROM timetable t
         JOIN academic_years ay ON t.academic_year_id = ay.id
         WHERE t.faculty_id IS NOT NULL AND ay.is_current = 1 AND t.is_active = 1`
      );
      
      const [subjectsCount] = await db.execute(
        `SELECT COUNT(DISTINCT t.subject_id) as count FROM timetable t
         JOIN academic_years ay ON t.academic_year_id = ay.id
         WHERE t.subject_id IS NOT NULL AND ay.is_current = 1 AND t.is_active = 1`
      );

      res.json({
        success: true,
        statistics: {
          totalClasses: totalClasses[0].count,
          totalDepartments: totalDepartments[0].count,
          activeFaculty: activeFaculty[0].count,
          subjectsCount: subjectsCount[0].count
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
  }
};

module.exports = timetableController;