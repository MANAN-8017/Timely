import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, User, Book, Loader2, AlertCircle, Filter, Download, RefreshCw, Settings, Users, ChevronDown, Eye, BarChart3, TrendingUp, GraduationCap, EyeOff } from 'lucide-react';

import { API_BASE_URL } from '../../services/api.js';

const Timetable = ({ user, token, onLogout }) => {
  const [timetableData, setTimetableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [currentView, setCurrentView] = useState('timetable');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    department: '',
    semester: '',
    division: ''
  });

  // Time slots will be loaded dynamically from database
  const [timeSlots, setTimeSlots] = useState([
    '08:00-09:00', '09:00-10:00', '10:00-11:00', '11:15-12:15',
    '12:15-13:15', '14:00-15:00', '15:00-16:00', '16:00-17:00'
  ]);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Check if user is authenticated
  const isAuthenticated = () => {
    return token && user && token !== 'null' && token !== 'undefined';
  };

  // Fetch metadata including dynamic time slots
  const fetchMetadata = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/timetable/metadata`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.metadata.timeSlots) {
          setTimeSlots(data.metadata.timeSlots);
          console.log('Dynamic time slots loaded:', data.metadata.timeSlots);
        }
      }
    } catch (error) {
      console.error('Failed to fetch metadata:', error);
    }
  };

  // Fetch departments for admin filters
  const fetchDepartments = async () => {
    if (user?.role !== 'admin') return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/timetable/departments`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setDepartments(data.departments);
        }
      }
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  // Fetch statistics for admin dashboard
  const fetchStatistics = async () => {
    if (user?.role !== 'admin') return;

    try {
      const response = await fetch(`${API_BASE_URL}/timetable/statistics`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setStatistics(data.statistics);
        }
      }
    } catch (error) {
      console.error('Failed to fetch statistics:', error);
    }
  };

  // Fetch timetable data
  const fetchTimetableData = async () => {
    if (!isAuthenticated()) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      let url = '';
      const params = new URLSearchParams();

      // Build URL based on user role
      if (user.role === 'faculty' || user.role === 'student') {
        url = `${API_BASE_URL}/timetable/my-timetable`;
      } else if (user.role === 'admin') {
        // For admin, show filtered data
        if (filters.department) params.append('department', filters.department);
        if (filters.semester) params.append('semester', filters.semester);
        if (filters.division) params.append('division', filters.division);
        
        const queryString = params.toString();
        url = `${API_BASE_URL}/timetable/all${queryString ? '?' + queryString : ''}`;
      }

      console.log('Fetching timetable from:', url);

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Session expired. Please login again.');
        }
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
      }

      const data = await response.json();
      console.log('Timetable response:', data);

      if (data.success) {
        setTimetableData(data.timetable || data.entries || []);
      } else {
        throw new Error(data.message || 'Failed to fetch timetable');
      }

    } catch (err) {
      setError(err.message);
      console.error('Error fetching timetable:', err);
    } finally {
      setLoading(false);
    }
  };
// Initialize all required data
const initializeData = async () => {
  await fetchMetadata();       // load time slots
  await fetchDepartments();    // only runs if admin
  await fetchStatistics();     // only runs if admin
  await fetchTimetableData();  // load actual timetable
};

  // Initialize component
  useEffect(() => {
    if (!isAuthenticated()) {
      setError('Please login to view timetable');
      setLoading(false);
      return;
    }

  // Fetch departments for admin filters
  const fetchDepartments = async () => {
    if (user?.role !== 'admin') return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/timetable/departments`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setDepartments(data.departments);
        }
      }
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

    initializeData();
  }, [user, token]);

  // Refetch when filters change (for admin)
  useEffect(() => {
    if (user && user.role === 'admin' && isAuthenticated()) {
      fetchTimetableData();
    }
  }, [filters]);

  // Organize timetable data into a grid format
  const organizeDataIntoGrid = () => {
    const grid = {};
    
    timeSlots.forEach(timeSlot => {
      grid[timeSlot] = {};
      daysOfWeek.forEach(day => {
        grid[timeSlot][day] = null;
      });
    });

    timetableData.forEach(entry => {
      const timeSlot = entry.time_slot;
      const day = entry.day_of_week;
      
      if (grid[timeSlot] && grid[timeSlot][day] !== undefined) {
        grid[timeSlot][day] = entry;
      }
    });

    return grid;
  };

  // Get cell styling based on session type
  const getCellStyling = (entry) => {
    if (!entry) return "p-3 text-center text-gray-400 bg-gray-50";
    
    const baseClasses = "p-3 text-center rounded-lg text-sm border transition-all hover:shadow-md";
    
    switch (entry.session_type) {
      case 'lecture':
        return `${baseClasses} bg-blue-100 text-blue-800 border-blue-300`;
      case 'practical':
        return `${baseClasses} bg-green-100 text-green-800 border-green-300`;
      case 'tutorial':
        return `${baseClasses} bg-orange-100 text-orange-800 border-orange-300`;
      case 'seminar':
        return `${baseClasses} bg-purple-100 text-purple-800 border-purple-300`;
      case 'exam':
        return `${baseClasses} bg-red-100 text-red-800 border-red-300`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 border-gray-300`;
    }
  };

  const formatTime = (timeSlot) => {
    return timeSlot ? timeSlot.replace('-', ' - ') : '';
  };

  // Export timetable to CSV
  const exportToCSV = () => {
    if (timetableData.length === 0) return;

    const headers = ['Day', 'Time', 'Subject', 'Subject Code', 'Faculty', 'Room', 'Type'];
    const csvContent = [
      headers.join(','),
      ...timetableData.map(entry => [
        entry.day_of_week,
        entry.time_slot,
        entry.subject_name,
        entry.subject_code || '',
        entry.faculty_name || '',
        entry.classroom || entry.lab_name || '',
        entry.session_type || ''
      ].map(field => `"${field}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timetable_${user?.role}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Show authentication error if not authenticated
  if (!isAuthenticated()) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Authentication Required</h3>
          <p className="text-gray-600 mb-4">Please ensure you are logged in to view your timetable</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center space-x-3">
          <Loader2 className="animate-spin h-6 w-6 text-blue-600" />
          <span className="text-gray-600">Loading timetable...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-2xl">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Timetable</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="space-x-4">
            <button 
              onClick={fetchTimetableData}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const grid = organizeDataIntoGrid();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Statistics View for Admin */}
        {currentView === 'stats' && user?.role === 'admin' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="h-6 w-6 mr-2 text-blue-600" />
                System Statistics
              </h2>
              
              {statistics ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="text-2xl font-bold text-blue-600">{statistics.totalClasses}</div>
                    <div className="text-sm text-blue-700">Total Classes</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="text-2xl font-bold text-green-600">{statistics.totalDepartments}</div>
                    <div className="text-sm text-green-700">Departments</div>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <div className="text-2xl font-bold text-orange-600">{statistics.activeFaculty}</div>
                    <div className="text-sm text-orange-700">Active Faculty</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <div className="text-2xl font-bold text-purple-600">{statistics.subjectsCount}</div>
                    <div className="text-sm text-purple-700">Subjects</div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="animate-spin h-6 w-6 text-blue-600 mr-2" />
                  <span className="text-gray-600">Loading statistics...</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Timetable View */}
        {currentView === 'timetable' && (
          <>
            {/* Admin filters */}
            {user?.role === 'admin' && (
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Filter className="h-5 w-5 mr-2" />
                    Filters
                  </h3>
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                  </button>
                </div>
                {showFilters && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                      <select 
                        value={filters.department}
                        onChange={(e) => setFilters(prev => ({...prev, department: e.target.value}))}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">All Departments</option>
                        {departments.map(dept => (
                          <option key={dept.id} value={dept.id}>{dept.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                      <select 
                        value={filters.semester}
                        onChange={(e) => setFilters(prev => ({...prev, semester: e.target.value}))}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">All Semesters</option>
                        {[1,2,3,4,5,6,7,8].map(sem => (
                          <option key={sem} value={sem}>Semester {sem}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Division</label>
                      <select 
                        value={filters.division}
                        onChange={(e) => setFilters(prev => ({...prev, division: e.target.value}))}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">All Divisions</option>
                        <option value="A">Division A</option>
                        <option value="B">Division B</option>
                        <option value="C">Division C</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Timetable Grid */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-4 text-left font-semibold text-gray-700 min-w-[120px]">
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-2" />
                          Time
                        </div>
                      </th>
                      {daysOfWeek.map(day => (
                        <th key={day} className="px-4 py-4 text-center font-semibold text-gray-700 min-w-[180px]">
                          {day}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {timeSlots.map(timeSlot => (
                      <tr key={timeSlot} className="hover:bg-gray-50">
                        <td className="px-4 py-3 bg-gray-50 font-medium text-gray-700 text-sm">
                          {formatTime(timeSlot)}
                        </td>
                        {daysOfWeek.map(day => {
                          const entry = grid[timeSlot][day];
                          return (
                            <td key={`${timeSlot}-${day}`} className="px-2 py-2">
                              {entry ? (
                                <div className={getCellStyling(entry)}>
                                  <div className="font-semibold mb-1 leading-tight">
                                    {entry.subject_name}
                                  </div>
                                  <div className="text-xs opacity-90 mb-1">
                                    {entry.subject_code || `Subject ${entry.subject_id}`}
                                  </div>
                                  {entry.faculty_name && (
                                    <div className="text-xs opacity-80 flex items-center justify-center mb-1">
                                      <User className="h-3 w-3 mr-1" />
                                      {entry.faculty_name}
                                    </div>
                                  )}
                                  {(entry.classroom || entry.lab_name) && (
                                    <div className="text-xs opacity-80 flex items-center justify-center">
                                      <MapPin className="h-3 w-3 mr-1" />
                                      {entry.classroom || entry.lab_name}
                                    </div>
                                  )}
                                  {entry.session_type && entry.session_type !== 'lecture' && (
                                    <div className="text-xs mt-1 px-2 py-1 bg-white bg-opacity-50 rounded">
                                      {entry.session_type.toUpperCase()}
                                    </div>
                                  )}
                                  {user?.role === 'admin' && entry.class_info && (
                                    <div className="text-xs mt-1 px-2 py-1 bg-white bg-opacity-50 rounded">
                                      {entry.class_info}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="p-3 text-center text-gray-400 text-sm">
                                  Free
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Legend */}
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Legend</h3>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded mr-2"></div>
                  <span className="text-sm text-gray-600">Lecture</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-green-100 border border-green-300 rounded mr-2"></div>
                  <span className="text-sm text-gray-600">Practical</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded mr-2"></div>
                  <span className="text-sm text-gray-600">Tutorial</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-purple-100 border border-purple-300 rounded mr-2"></div>
                  <span className="text-sm text-gray-600">Seminar</span>
                </div>
                <div className="flex items-center">
                  <div className="w-4 h-4 bg-red-100 border border-red-300 rounded mr-2"></div>
                  <span className="text-sm text-gray-600">Exam</span>
                </div>
              </div>
            </div>

            {/* Statistics */}
            {timetableData.length > 0 && (
              <div className="bg-white p-4 rounded-lg border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Quick Stats</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{timetableData.length}</div>
                    <div className="text-sm text-gray-600">Total Classes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {new Set(timetableData.map(t => t.subject_name)).size}
                    </div>
                    <div className="text-sm text-gray-600">Subjects</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">
                      {new Set(timetableData.map(t => t.faculty_name)).size}
                    </div>
                    <div className="text-sm text-gray-600">Faculty</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {new Set(timetableData.map(t => t.day_of_week)).size}
                    </div>
                    <div className="text-sm text-gray-600">Active Days</div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Timetable;