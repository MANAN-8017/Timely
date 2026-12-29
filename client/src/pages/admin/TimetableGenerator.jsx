import React, { useState, useCallback, useEffect } from 'react';
import { Calendar, Clock, User, BookOpen, FlaskConical, AlertTriangle, CheckCircle, Loader, Save, Download, Settings } from 'lucide-react';

const TimetableGenerator = () => {
  // State management
  const [courses, setCourses] = useState([
    { name: 'Mathematics', teacher: 'Dr. Smith', section: 'A', semester: 4, duration: 1 },
    { name: 'Physics', teacher: 'Dr. Johnson', section: 'A', semester: 4, duration: 1 }
  ]);
  
  const [labs, setLabs] = useState([
    { name: 'Physics Lab', teacher1: 'Dr. Johnson', teacher2: 'Lab Assistant', batch1: 'B1', batch2: 'B2', section: 'A', semester: 4 }
  ]);
  
  const [teachers, setTeachers] = useState(['Dr. Smith', 'Dr. Johnson', 'Lab Assistant']);
  const [classrooms, setClassrooms] = useState([]);
  const [timetable, setTimetable] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('input');
  const [loadingData, setLoadingData] = useState(false);

  // Configuration state
  const [config, setConfig] = useState({
    branch: 'Computer Science',
    semester: 4,
    division: 'A',
    validFrom: '',
    validTo: '',
    totalLecturesPerDay: 6,
    totalLecturesPerWeek: 30,
    constraints: {
      maxTeacherHoursPerDay: 6,
      maxTeacherHoursPerWeek: 20,
      populationSize: 50,
      generations: 200,
      mutationRate: 0.1,
      crossoverRate: 0.8
    }
  });

  // Authentication helper
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  };

  // API call helper with error handling
  const apiCall = async (url, options = {}) => {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          ...getAuthHeaders(),
          ...options.headers
        }
      });

      if (response.status === 401) {
        setError('Authentication required. Please log in.');
        return null;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API call failed for ${url}:`, error);
      setError(`API Error: ${error.message}`);
      return null;
    }
  };

  // Load initial data from backend (optional, falls back to default data)
  const loadInitialData = async () => {
    setLoadingData(true);
    setError(null);

    try {
      // Try to load data from backend, but don't fail if unauthorized
      const [facultyData, subjectsData, classroomsData, labsData] = await Promise.all([
        apiCall('/api/timetableGenerator/faculty'),
        apiCall('/api/timetableGenerator/subjects'),
        apiCall('/api/timetableGenerator/classrooms'),
        apiCall('/api/timetableGenerator/labs')
      ]);

      // Only update state if we got valid data
      if (facultyData && Array.isArray(facultyData)) {
        const teacherNames = facultyData.map(f => f.name).filter(Boolean);
        if (teacherNames.length > 0) {
          setTeachers(teacherNames);
        }

        // Convert faculty to courses format if subjects are available
        const facultyCourses = facultyData.flatMap(f => 
          (f.subjects || []).map(subject => ({
            name: subject,
            teacher: f.name,
            section: config.division,
            semester: config.semester,
            duration: 1
          }))
        );
        if (facultyCourses.length > 0) {
          setCourses(facultyCourses);
        }
      }

      if (subjectsData && Array.isArray(subjectsData)) {
        const subjectCourses = subjectsData.map(s => ({
          name: s.name,
          teacher: s.faculty_name || 'TBA',
          section: config.division,
          semester: s.semester,
          duration: s.duration || 1,
          lecturesPerWeek: s.lectures_per_week || 3,
          isLab: s.is_lab || false
        }));
        if (subjectCourses.length > 0) {
          setCourses(subjectCourses);
        }
      }

      if (classroomsData && Array.isArray(classroomsData)) {
        setClassrooms(classroomsData);
      }

      if (labsData && Array.isArray(labsData)) {
        const labsFormatted = labsData.map(l => ({
          name: l.name,
          teacher1: 'Lab Supervisor',
          teacher2: 'Lab Assistant',
          batch1: 'B1',
          batch2: 'B2',
          section: config.division,
          semester: config.semester,
          capacity: l.capacity,
          equipment: l.equipment
        }));
        setLabs([...labs, ...labsFormatted]);
      }

    } catch (error) {
      console.error('Error loading initial data:', error);
      // Don't set error here - we have fallback data
    } finally {
      setLoadingData(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    loadInitialData();
  }, []);

  // Course management
  const addCourse = () => {
    setCourses([...courses, { 
      name: '', 
      teacher: '', 
      section: config.division, 
      semester: config.semester, 
      duration: 1,
      lecturesPerWeek: 3 
    }]);
  };

  const removeCourse = (index) => {
    setCourses(courses.filter((_, i) => i !== index));
  };

  const updateCourse = (index, field, value) => {
    const updated = [...courses];
    updated[index][field] = value;
    setCourses(updated);
  };

  // Lab management
  const addLab = () => {
    setLabs([...labs, { 
      name: '', 
      teacher1: '', 
      teacher2: '', 
      batch1: '', 
      batch2: '', 
      section: config.division, 
      semester: config.semester,
      capacity: 30,
      equipment: []
    }]);
  };

  const removeLab = (index) => {
    setLabs(labs.filter((_, i) => i !== index));
  };

  const updateLab = (index, field, value) => {
    const updated = [...labs];
    updated[index][field] = value;
    setLabs(updated);
  };

  // Teacher management
  const addTeacher = () => {
    setTeachers([...teachers, '']);
  };

  const removeTeacher = (index) => {
    setTeachers(teachers.filter((_, i) => i !== index));
  };

  const updateTeacher = (index, value) => {
    const updated = [...teachers];
    updated[index] = value;
    setTeachers(updated);
  };

  // Configuration management
  const updateConfig = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateConstraints = (field, value) => {
    setConfig(prev => ({
      ...prev,
      constraints: {
        ...prev.constraints,
        [field]: value
      }
    }));
  };

  // Enhanced timetable generation with fallback approaches
  const generateTimetable = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Validate input data
      const validCourses = courses.filter(c => c.name && c.teacher);
      const validLabs = labs.filter(l => l.name && l.teacher1);
      const validTeachers = teachers.filter(t => t.trim());

      if (validCourses.length === 0) {
        setError('Please add at least one course with a name and teacher');
        return;
      }

      // Method 1: Try database-driven approach if we have proper config
      if (config.branch && config.semester && config.division) {
        const dbResponse = await apiCall('/api/timetableGenerator/generate', {
          method: 'POST',
          body: JSON.stringify({
            ...config,
            courses: validCourses,
            labs: validLabs
          })
        });

        if (dbResponse && dbResponse.success) {
          setTimetable(dbResponse.timetable);
          setActiveTab('timetable');
          return;
        }
      }

      // Method 2: Try genetic algorithm approach (no auth required)
      const gaResponse = await fetch('/api/timetableApi/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          courses: validCourses,
          labs: validLabs,
          teachers: validTeachers,
          constraints: config.constraints
        })
      });

      if (gaResponse.ok) {
        const gaResult = await gaResponse.json();
        if (gaResult.success) {
          setTimetable(gaResult.data.timetable);
          setStatistics(gaResult.data.statistics);
          setActiveTab('timetable');
          return;
        }
      }

      // Method 3: Client-side generation as fallback
      const clientTimetable = generateClientSideTimetable(validCourses, validLabs, validTeachers);
      setTimetable(clientTimetable);
      setActiveTab('timetable');

    } catch (err) {
      setError('Generation failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [courses, labs, teachers, config]);

  // Client-side timetable generation fallback
  const generateClientSideTimetable = (courses, labs, teachers) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const periods = [1, 2, 3, 4, 5, 6, 7];
    
    const timetable = {
      [`semester_${config.semester}`]: {
        [`section_${config.division}`]: {}
      }
    };

    const sectionData = timetable[`semester_${config.semester}`][`section_${config.division}`];

    // Initialize empty schedule
    days.forEach(day => {
      sectionData[day] = periods.map(() => ({ type: 'free' }));
    });

    // Simple scheduling algorithm
    let courseIndex = 0;
    let labIndex = 0;

    days.forEach((day, dayIndex) => {
      periods.forEach((period, periodIndex) => {
        // Skip lunch break (period 4)
        if (periodIndex === 3) {
          sectionData[day][periodIndex] = { type: 'break', course: 'Lunch Break' };
          return;
        }

        // Alternate between courses and labs
        if (periodIndex % 2 === 0 && courseIndex < courses.length) {
          const course = courses[courseIndex];
          sectionData[day][periodIndex] = {
            type: 'course',
            course: course.name,
            teacher: course.teacher
          };
          courseIndex++;
        } else if (labIndex < labs.length) {
          const lab = labs[labIndex];
          sectionData[day][periodIndex] = {
            type: 'lab',
            course: lab.name,
            teacher: lab.teacher1,
            batch1: lab.batch1,
            batch2: lab.batch2
          };
          labIndex++;
        }
      });
    });

    return timetable;
  };

  // Save timetable to database (optional)
  const saveTimetable = async () => {
    const saveData = await apiCall('/api/timetableGenerator/save', {
      method: 'POST',
      body: JSON.stringify({
        timetable,
        config,
        statistics
      })
    });

    if (saveData) {
      alert('Timetable saved successfully!');
    }
  };

  // Export timetable as CSV
  const exportTimetable = () => {
    if (!timetable) return;

    const csvContent = generateCSV(timetable);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timetable-${config.branch}-${config.semester}-${config.division}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const generateCSV = (timetable) => {
    let csv = 'Day,Time,Subject,Teacher,Type\n';
    
    Object.entries(timetable).forEach(([semester, sections]) => {
      Object.entries(sections).forEach(([section, schedule]) => {
        Object.entries(schedule).forEach(([day, periods]) => {
          periods.forEach((period, index) => {
            if (period.type !== 'free') {
              csv += `${day},Period ${index + 1},${period.course || 'N/A'},${period.teacher || 'N/A'},${period.type}\n`;
            }
          });
        });
      });
    });
    
    return csv;
  };

  // Configuration panel
  const renderConfigPanel = () => (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center">
          <Settings className="mr-2" size={20} />
          Timetable Configuration
        </h3>
        <button
          onClick={loadInitialData}
          disabled={loadingData}
          className="bg-gray-500 text-white px-3 py-1 rounded-md hover:bg-gray-600 transition-colors text-sm disabled:opacity-50"
        >
          {loadingData ? 'Loading...' : 'Refresh Data'}
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">Branch</label>
          <select
            value={config.branch}
            onChange={(e) => updateConfig('branch', e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="Computer Science">Computer Science</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Electronics">Electronics</option>
            <option value="Mechanical">Mechanical</option>
            <option value="Civil">Civil</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Semester</label>
          <select
            value={config.semester}
            onChange={(e) => updateConfig('semester', parseInt(e.target.value))}
            className="w-full border rounded px-3 py-2"
          >
            {[3, 4, 5, 6, 7, 8].map(sem => (
              <option key={sem} value={sem}>Semester {sem}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Division</label>
          <select
            value={config.division}
            onChange={(e) => updateConfig('division', e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="A">Division A</option>
            <option value="B">Division B</option>
            <option value="C">Division C</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Valid From</label>
          <input
            type="date"
            value={config.validFrom}
            onChange={(e) => updateConfig('validFrom', e.target.value)}
            className="w-full border rounded px-3 py-2"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Valid To</label>
          <input
            type="date"
            value={config.validTo}
            onChange={(e) => updateConfig('validTo', e.target.value)}
            className="w-full border rounded px-3 py-2"
          />
        </div>
      </div>

      {/* Advanced Constraints */}
      <details className="mt-4">
        <summary className="cursor-pointer font-medium text-gray-700">Advanced Constraints</summary>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
          <div>
            <label className="block text-xs font-medium mb-1">Population Size</label>
            <input
              type="number"
              value={config.constraints.populationSize}
              onChange={(e) => updateConstraints('populationSize', parseInt(e.target.value))}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Generations</label>
            <input
              type="number"
              value={config.constraints.generations}
              onChange={(e) => updateConstraints('generations', parseInt(e.target.value))}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Max Hours/Day</label>
            <input
              type="number"
              value={config.constraints.maxTeacherHoursPerDay}
              onChange={(e) => updateConstraints('maxTeacherHoursPerDay', parseInt(e.target.value))}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Max Hours/Week</label>
            <input
              type="number"
              value={config.constraints.maxTeacherHoursPerWeek}
              onChange={(e) => updateConstraints('maxTeacherHoursPerWeek', parseInt(e.target.value))}
              className="w-full border rounded px-2 py-1 text-sm"
            />
          </div>
        </div>
      </details>
    </div>
  );

  // Input form with all data management
  const renderInputForm = () => (
    <div className="space-y-6">
      {renderConfigPanel()}
      
      {/* Data Status */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-blue-800 text-sm">
          <strong>Data Status:</strong> Using {courses.length} courses, {labs.length} labs, {teachers.length} teachers
          {loadingData && <span className="ml-2">(Loading from database...)</span>}
        </p>
      </div>
      
      {/* Courses Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center">
            <BookOpen className="mr-2" size={20} />
            Courses ({courses.length})
          </h3>
          <button
            onClick={addCourse}
            className="bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-600 transition-colors"
          >
            Add Course
          </button>
        </div>
        
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {courses.map((course, index) => (
            <div key={index} className="grid grid-cols-6 gap-3 items-center p-3 border rounded-md">
              <input
                type="text"
                placeholder="Course Name"
                value={course.name}
                onChange={(e) => updateCourse(index, 'name', e.target.value)}
                className="border rounded px-2 py-1"
              />
              <input
                type="text"
                placeholder="Teacher"
                value={course.teacher}
                onChange={(e) => updateCourse(index, 'teacher', e.target.value)}
                className="border rounded px-2 py-1"
              />
              <select
                value={course.section}
                onChange={(e) => updateCourse(index, 'section', e.target.value)}
                className="border rounded px-2 py-1"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
              </select>
              <select
                value={course.semester}
                onChange={(e) => updateCourse(index, 'semester', parseInt(e.target.value))}
                className="border rounded px-2 py-1"
              >
                <option value={3}>Semester 3</option>
                <option value={4}>Semester 4</option>
                <option value={5}>Semester 5</option>
                <option value={6}>Semester 6</option>
              </select>
              <input
                type="number"
                min="1"
                max="3"
                value={course.duration}
                onChange={(e) => updateCourse(index, 'duration', parseInt(e.target.value))}
                className="border rounded px-2 py-1"
                placeholder="Hours"
              />
              <button
                onClick={() => removeCourse(index)}
                className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition-colors"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Labs Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center">
            <FlaskConical className="mr-2" size={20} />
            Labs ({labs.length})
          </h3>
          <button
            onClick={addLab}
            className="bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600 transition-colors"
          >
            Add Lab
          </button>
        </div>
        
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {labs.map((lab, index) => (
            <div key={index} className="grid grid-cols-7 gap-2 items-center p-3 border rounded-md">
              <input
                type="text"
                placeholder="Lab Name"
                value={lab.name}
                onChange={(e) => updateLab(index, 'name', e.target.value)}
                className="border rounded px-2 py-1"
              />
              <input
                type="text"
                placeholder="Teacher 1"
                value={lab.teacher1}
                onChange={(e) => updateLab(index, 'teacher1', e.target.value)}
                className="border rounded px-2 py-1"
              />
              <input
                type="text"
                placeholder="Teacher 2"
                value={lab.teacher2}
                onChange={(e) => updateLab(index, 'teacher2', e.target.value)}
                className="border rounded px-2 py-1"
              />
              <input
                type="text"
                placeholder="Batch 1"
                value={lab.batch1}
                onChange={(e) => updateLab(index, 'batch1', e.target.value)}
                className="border rounded px-2 py-1"
              />
              <input
                type="text"
                placeholder="Batch 2"
                value={lab.batch2}
                onChange={(e) => updateLab(index, 'batch2', e.target.value)}
                className="border rounded px-2 py-1"
              />
              <select
                value={lab.section}
                onChange={(e) => updateLab(index, 'section', e.target.value)}
                className="border rounded px-2 py-1"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
              </select>
              <button
                onClick={() => removeLab(index)}
                className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition-colors"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Teachers Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center">
            <User className="mr-2" size={20} />
            Teachers ({teachers.length})
          </h3>
          <button
            onClick={addTeacher}
            className="bg-purple-500 text-white px-3 py-1 rounded-md hover:bg-purple-600 transition-colors"
          >
            Add Teacher
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-h-48 overflow-y-auto">
          {teachers.map((teacher, index) => (
            <div key={index} className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Teacher Name"
                value={teacher}
                onChange={(e) => updateTeacher(index, e.target.value)}
                className="border rounded px-2 py-1 flex-1"
              />
              <button
                onClick={() => removeTeacher(index)}
                className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition-colors"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center space-x-4">
        <button
          onClick={generateTimetable}
          disabled={loading || courses.filter(c => c.name && c.teacher).length === 0}
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-600 hover:to-purple-700 transition-all duration-200 flex items-center"
        >
          {loading ? (
            <>
              <Loader className="animate-spin mr-2" size={20} />
              Generating...
            </>
          ) : (
            <>
              <Calendar className="mr-2" size={20} />
              Generate Timetable
            </>
          )}
        </button>
        
        {timetable && (
          <>
            <button
              onClick={saveTimetable}
              className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center"
            >
              <Save className="mr-2" size={20} />
              Save to DB
            </button>
            
            <button
              onClick={exportTimetable}
              className="bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors flex items-center"
            >
              <Download className="mr-2" size={20} />
              Export CSV
            </button>
          </>
        )}
      </div>
    </div>
  );

  // Timetable display component
  const renderTimetable = () => {
    if (!timetable) return null;

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const periods = [1, 2, 3, 4, 5, 6, 7];

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">
            Generated Timetable - {config.branch} Semester {config.semester} Division {config.division}
          </h2>
          <div className="space-x-2">
            <button
              onClick={saveTimetable}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
            >
              <Save className="mr-2" size={16} />
              Save
            </button>
            <button
              onClick={exportTimetable}
              className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center"
            >
              <Download className="mr-2" size={16} />
              Export
            </button>
          </div>
        </div>

        {Object.entries(timetable).map(([semester, sections]) => (
          <div key={semester} className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-xl font-bold mb-4 text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded">
              {semester.replace('_', ' ')}
            </h3>
            
            {Object.entries(sections).map(([section, schedule]) => (
              <div key={section} className="mb-6">
                <h4 className="text-lg font-semibold mb-3 text-gray-700">
                  {section.replace('_', ' ')}
                </h4>
                
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-gray-300 px-3 py-2 font-semibold">Time</th>
                        {days.map(day => (
                          <th key={day} className="border border-gray-300 px-3 py-2 font-semibold">
                            {day}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {periods.map(period => (
                        <tr key={period}>
                          <td className="border border-gray-300 px-3 py-2 bg-gray-50 font-medium">
                            <Clock size={16} className="inline mr-1" />
                            Period {period}
                          </td>
                          {days.map(day => {
                            const slot = schedule[day]?.[period - 1];
                            return (
                              <td key={day} className="border border-gray-300 px-2 py-2">
                                {slot && slot.type !== 'free' ? (
                                  <div className={`p-2 rounded text-xs ${
                                    slot.type === 'lab' 
                                      ? 'bg-green-100 border-l-4 border-green-500' 
                                      : slot.type === 'break'
                                      ? 'bg-yellow-100 border-l-4 border-yellow-500'
                                      : 'bg-blue-100 border-l-4 border-blue-500'
                                  }`}>
                                    <div className="font-semibold">{slot.course}</div>
                                    {slot.teacher && <div className="text-gray-600">{slot.teacher}</div>}
                                    {slot.type === 'lab' && slot.batch1 && (
                                      <div className="text-xs text-green-700">
                                        {slot.batch1}-{slot.batch2}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="text-gray-400 text-center">Free</div>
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
            ))}
          </div>
        ))}
      </div>
    );
  };

  // Statistics display component
  const renderStatistics = () => {
    if (!statistics) return null;

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <CheckCircle className="mr-2 text-green-500" size={20} />
          Generation Statistics
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-3 rounded">
            <div className="text-2xl font-bold text-blue-600">{statistics.fitness}</div>
            <div className="text-sm text-gray-600">Fitness Score</div>
          </div>
          <div className="bg-green-50 p-3 rounded">
            <div className="text-2xl font-bold text-green-600">{statistics.utilizationRate}%</div>
            <div className="text-sm text-gray-600">Utilization</div>
          </div>
          <div className="bg-red-50 p-3 rounded">
            <div className="text-2xl font-bold text-red-600">{statistics.totalViolations}</div>
            <div className="text-sm text-gray-600">Violations</div>
          </div>
          <div className="bg-purple-50 p-3 rounded">
            <div className="text-2xl font-bold text-purple-600">{statistics.generationTime}ms</div>
            <div className="text-sm text-gray-600">Gen Time</div>
          </div>
        </div>

        {/* Teacher Workload */}
        {statistics.teacherWorkload && (
          <div className="mb-6">
            <h4 className="font-semibold mb-3">Teacher Workload Distribution</h4>
            <div className="space-y-2">
              {Object.entries(statistics.teacherWorkload).map(([teacher, hours]) => (
                <div key={teacher} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                  <span>{teacher}</span>
                  <div className="flex items-center">
                    <div className="bg-gray-200 rounded-full h-2 w-20 mr-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full" 
                        style={{ width: `${Math.min(hours / 20 * 100, 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium">{hours}h</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Violations */}
        {statistics.violations && statistics.violations.length > 0 && (
          <div>
            <h4 className="font-semibold mb-3 flex items-center">
              <AlertTriangle className="mr-2 text-yellow-500" size={16} />
              Constraint Violations
            </h4>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {statistics.violations.map((violation, index) => (
                <div key={index} className="text-sm bg-yellow-50 p-2 rounded border-l-4 border-yellow-400">
                  {violation}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (loadingData) {
    return (
      <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin mx-auto mb-4" size={48} />
          <p className="text-gray-600">Loading timetable data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          AI-Powered Timetable Generator
        </h1>
        <p className="text-gray-600">
          Generate optimized timetables with multiple fallback methods
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('input')}
            className={`py-2 px-4 font-medium ${
              activeTab === 'input'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Input Data
          </button>
          <button
            onClick={() => setActiveTab('timetable')}
            disabled={!timetable}
            className={`py-2 px-4 font-medium ${
              activeTab === 'timetable' && timetable
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-400 cursor-not-allowed'
            }`}
          >
            Generated Timetable
          </button>
          <button
            onClick={() => setActiveTab('statistics')}
            disabled={!statistics}
            className={`py-2 px-4 font-medium ${
              activeTab === 'statistics' && statistics
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-400 cursor-not-allowed'
            }`}
          >
            Statistics
          </button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
          <div className="flex">
            <AlertTriangle className="text-red-500 mr-2" size={20} />
            <div>
              <h3 className="text-red-800 font-semibold">Error</h3>
              <p className="text-red-700">{error}</p>
              <button
                onClick={() => setError(null)}
                className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Authentication Notice */}
      {!localStorage.getItem('token') && (
        <div className="mb-6 bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
          <div className="flex">
            <AlertTriangle className="text-yellow-500 mr-2" size={20} />
            <div>
              <h3 className="text-yellow-800 font-semibold">Limited Functionality</h3>
              <p className="text-yellow-700">
                Some features require authentication. The system will use fallback methods to generate timetables.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'input' && renderInputForm()}
      {activeTab === 'timetable' && renderTimetable()}
      {activeTab === 'statistics' && renderStatistics()}
    </div>
  );
};

export default TimetableGenerator;