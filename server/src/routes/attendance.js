// src/routes/attendance.js
const express = require('express');
const router = express.Router();

// Test route
router.get('/test', (req, res) => {
  res.json({
    success: true,
    message: 'Attendance routes are working!',
    route: '/api/attendance/test'
  });
});

// Get attendance by student ID
router.get('/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    
    // TODO: Replace with actual database query
    // const db = require('../config/database');
    // const [attendance] = await db.execute(
    //   'SELECT * FROM attendance WHERE student_id = ? ORDER BY date DESC',
    //   [studentId]
    // );
    
    // Mock response for now
    res.json({
      success: true,
      message: 'Attendance data retrieved successfully',
      data: {
        studentId: studentId,
        attendance: [
          { date: '2024-01-15', status: 'present', subject: 'Math' },
          { date: '2024-01-16', status: 'absent', subject: 'English' },
          { date: '2024-01-17', status: 'present', subject: 'Science' }
        ]
      }
    });
    
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving attendance data',
      error: error.message
    });
  }
});

// Mark attendance
router.post('/mark', async (req, res) => {
  try {
    const { studentId, date, status, subject } = req.body;
    
    if (!studentId || !date || !status) {
      return res.status(400).json({
        success: false,
        message: 'Student ID, date, and status are required'
      });
    }
    
    if (!['present', 'absent', 'late'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be present, absent, or late'
      });
    }
    
    // TODO: Replace with actual database insertion
    // const db = require('../config/database');
    // const [result] = await db.execute(
    //   'INSERT INTO attendance (student_id, date, status, subject, created_at) VALUES (?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE status = VALUES(status), subject = VALUES(subject)',
    //   [studentId, date, status, subject]
    // );
    
    res.json({
      success: true,
      message: 'Attendance marked successfully',
      data: {
        studentId,
        date,
        status,
        subject: subject || null
      }
    });
    
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking attendance',
      error: error.message
    });
  }
});

// Get attendance summary for a student
router.get('/summary/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const { startDate, endDate } = req.query;
    
    // TODO: Replace with actual database query
    // const db = require('../config/database');
    // let query = 'SELECT status, COUNT(*) as count FROM attendance WHERE student_id = ?';
    // let params = [studentId];
    
    // if (startDate && endDate) {
    //   query += ' AND date BETWEEN ? AND ?';
    //   params.push(startDate, endDate);
    // }
    
    // query += ' GROUP BY status';
    // const [summary] = await db.execute(query, params);
    
    // Mock response for now
    res.json({
      success: true,
      message: 'Attendance summary retrieved successfully',
      data: {
        studentId: studentId,
        period: {
          startDate: startDate || '2024-01-01',
          endDate: endDate || '2024-01-31'
        },
        summary: {
          totalDays: 30,
          presentDays: 25,
          absentDays: 3,
          lateDays: 2,
          attendancePercentage: 83.33
        },
        breakdown: [
          { status: 'present', count: 25 },
          { status: 'absent', count: 3 },
          { status: 'late', count: 2 }
        ]
      }
    });
    
  } catch (error) {
    console.error('Error getting attendance summary:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving attendance summary',
      error: error.message
    });
  }
});

// Get attendance for a specific class/date
router.get('/class/:classId/:date', async (req, res) => {
  try {
    const { classId, date } = req.params;
    
    // TODO: Replace with actual database query
    // const db = require('../config/database');
    // const [attendance] = await db.execute(`
    //   SELECT s.id, s.name, s.email, a.status 
    //   FROM students s 
    //   LEFT JOIN attendance a ON s.id = a.student_id AND a.date = ? 
    //   WHERE s.class_id = ?
    // `, [date, classId]);
    
    // Mock response for now
    res.json({
      success: true,
      message: 'Class attendance retrieved successfully',
      data: {
        classId: classId,
        date: date,
        students: [
          { id: 1, name: 'John Doe', email: 'john@example.com', status: 'present' },
          { id: 2, name: 'Jane Smith', email: 'jane@example.com', status: 'absent' },
          { id: 3, name: 'Bob Johnson', email: 'bob@example.com', status: 'late' }
        ]
      }
    });
    
  } catch (error) {
    console.error('Error getting class attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving class attendance',
      error: error.message
    });
  }
});

// Bulk mark attendance for a class
router.post('/bulk-mark', async (req, res) => {
  try {
    const { classId, date, attendanceData } = req.body;
    
    if (!classId || !date || !attendanceData || !Array.isArray(attendanceData)) {
      return res.status(400).json({
        success: false,
        message: 'Class ID, date, and attendance data array are required'
      });
    }
    
    // TODO: Replace with actual database transaction
    // const db = require('../config/database');
    // await db.execute('START TRANSACTION');
    
    // try {
    //   for (const record of attendanceData) {
    //     await db.execute(
    //       'INSERT INTO attendance (student_id, date, status, class_id, created_at) VALUES (?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE status = VALUES(status)',
    //       [record.studentId, date, record.status, classId]
    //     );
    //   }
    //   await db.execute('COMMIT');
    // } catch (error) {
    //   await db.execute('ROLLBACK');
    //   throw error;
    // }
    
    res.json({
      success: true,
      message: 'Bulk attendance marked successfully',
      data: {
        classId,
        date,
        recordsProcessed: attendanceData.length
      }
    });
    
  } catch (error) {
    console.error('Error bulk marking attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error bulk marking attendance',
      error: error.message
    });
  }
});

module.exports = router;