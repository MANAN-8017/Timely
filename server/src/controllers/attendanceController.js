const Attendance = require('../models/Attendance');

const attendanceController = {
  // Mark attendance for a student
  async markAttendance(req, res) {
    try {
      const { studentId, subjectId, date, status } = req.body;
      const markedBy = req.user.role === 'faculty' ? req.user.userId : null;

      if (!studentId || !subjectId || !date || !status) {
        return res.status(400).json({ 
          message: 'Student ID, Subject ID, date, and status are required' 
        });
      }

      const result = await Attendance.markAttendance(studentId, subjectId, date, status, markedBy);
      
      res.json({
        message: result.updated ? 'Attendance updated successfully' : 'Attendance marked successfully',
        data: result
      });
    } catch (error) {
      console.error('Mark attendance error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Bulk mark attendance
  async bulkMarkAttendance(req, res) {
    try {
      const { attendanceRecords } = req.body;
      const markedBy = req.user.role === 'faculty' ? req.user.userId : null;

      if (!attendanceRecords || !Array.isArray(attendanceRecords)) {
        return res.status(400).json({ message: 'Invalid attendance records format' });
      }

      const result = await Attendance.bulkMarkAttendance(attendanceRecords, markedBy);
      
      res.json({
        message: 'Bulk attendance marked successfully',
        data: result
      });
    } catch (error) {
      console.error('Bulk mark attendance error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get student attendance
  async getStudentAttendance(req, res) {
    try {
      const { studentId } = req.params;
      const { subjectId, dateFrom, dateTo } = req.query;

      // Check if user is authorized to view this student's attendance
      if (req.user.role === 'student' && req.user.userId !== parseInt(studentId)) {
        return res.status(403).json({ message: 'Access denied' });
      }

      const attendance = await Attendance.getStudentAttendance(
        studentId, 
        subjectId, 
        dateFrom, 
        dateTo
      );
      
      const stats = await Attendance.getStudentAttendanceStats(studentId, subjectId);

      res.json({
        attendance,
        stats
      });
    } catch (error) {
      console.error('Get student attendance error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get class attendance (for faculty)
  async getClassAttendance(req, res) {
    try {
      const { department, semester, division, date, subjectId } = req.query;

      if (!department || !semester || !division || !date) {
        return res.status(400).json({ 
          message: 'Department, semester, division, and date are required' 
        });
      }

      const attendance = await Attendance.getClassAttendance(
        department, 
        semester, 
        division, 
        date, 
        subjectId
      );

      res.json({ attendance });
    } catch (error) {
      console.error('Get class attendance error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get subject attendance summary (for faculty)
  async getSubjectAttendanceSummary(req, res) {
    try {
      const { subjectId, department, semester, division } = req.query;

      if (!subjectId || !department || !semester || !division) {
        return res.status(400).json({ 
          message: 'Subject ID, department, semester, and division are required' 
        });
      }

      const summary = await Attendance.getSubjectAttendanceSummary(
        subjectId, 
        department, 
        semester, 
        division
      );

      res.json({ summary });
    } catch (error) {
      console.error('Get subject attendance summary error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Get attendance report (for admin)
  async getAttendanceReport(req, res) {
    try {
      const { department, semester, dateFrom, dateTo } = req.query;

      const report = await Attendance.getAttendanceReport(
        department, 
        semester, 
        dateFrom, 
        dateTo
      );

      res.json({ report });
    } catch (error) {
      console.error('Get attendance report error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  // Delete attendance record
  async deleteAttendance(req, res) {
    try {
      const { attendanceId } = req.params;

      const deleted = await Attendance.deleteAttendance(attendanceId);
      
      if (!deleted) {
        return res.status(404).json({ message: 'Attendance record not found' });
      }

      res.json({ message: 'Attendance record deleted successfully' });
    } catch (error) {
      console.error('Delete attendance error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
};

module.exports = attendanceController;