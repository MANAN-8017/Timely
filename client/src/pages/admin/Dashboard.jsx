import React, { useState, useEffect } from 'react';
import { Plus, X, Calendar, Users, MapPin, Clock, Save, Eye, Edit3 } from 'lucide-react';
import TimetableGenerator from './TimetableGenerator';

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('generator');
  const [formData, setFormData] = useState({
    branch: '',
    semester: '',
    division: '',
    validFrom: '',
    validTo: '',
    totalLecturesPerDay: 6,
    totalLecturesPerWeek: 30
  });
  
  const [faculty, setFaculty] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [labs, setLabs] = useState([]);
  const [showAddFaculty, setShowAddFaculty] = useState(false);
  const [newFaculty, setNewFaculty] = useState({
    name: '',
    email: '',
    department: '',
    subjects: '',
    maxHoursPerWeek: 20
  });

  // Sample data
  const branches = ['Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil'];
  const semesters = [1, 2, 3, 4, 5, 6, 7, 8];
  const divisions = ['A', 'B', 'C', 'D'];

  useEffect(() => {
    // Initialize with sample data
    setClassrooms([
      { id: 1, name: 'Room 101', capacity: 60, type: 'Lecture Hall' },
      { id: 2, name: 'Room 102', capacity: 40, type: 'Classroom' },
      { id: 3, name: 'Room 201', capacity: 80, type: 'Lecture Hall' }
    ]);
    
    setLabs([
      { id: 1, name: 'Computer Lab 1', capacity: 30, equipment: 'Computers, Projector' },
      { id: 2, name: 'Physics Lab', capacity: 25, equipment: 'Lab Equipment' },
      { id: 3, name: 'Chemistry Lab', capacity: 20, equipment: 'Chemical Setup' }
    ]);
    
    setFaculty([
      { id: 1, name: 'Dr. John Smith', email: 'john@college.edu', department: 'Computer Science', subjects: 'Data Structures, Algorithms', maxHoursPerWeek: 20 },
      { id: 2, name: 'Prof. Sarah Johnson', email: 'sarah@college.edu', department: 'Mathematics', subjects: 'Calculus, Statistics', maxHoursPerWeek: 18 }
    ]);
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddFaculty = () => {
    if (newFaculty.name && newFaculty.email) {
      setFaculty([...faculty, {
        id: Date.now(),
        ...newFaculty
      }]);
      setNewFaculty({
        name: '',
        email: '',
        department: '',
        subjects: '',
        maxHoursPerWeek: 20
      });
      setShowAddFaculty(false);
    }
  };

  const removeFaculty = (id) => {
    setFaculty(faculty.filter(f => f.id !== id));
  };

  const generateTimetable = () => {
    // This would typically call your Node.js backend API
    alert('Timetable generation started! This would integrate with your backend API.');
  };

  const FacultyCard = ({ faculty: facultyMember, onRemove }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-900">{facultyMember.name}</h3>
        <button
          onClick={() => onRemove(facultyMember.id)}
          className="text-red-500 hover:text-red-700"
        >
          <X size={16} />
        </button>
      </div>
      <p className="text-sm text-gray-600 mb-1">{facultyMember.email}</p>
      <p className="text-sm text-gray-600 mb-1">Department: {facultyMember.department}</p>
      <p className="text-sm text-gray-600 mb-1">Subjects: {facultyMember.subjects}</p>
      <p className="text-sm text-blue-600 font-medium">Max Hours/Week: {facultyMember.maxHoursPerWeek}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Update this section */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome, {user?.email}</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveTab('generator')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'generator' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Calendar className="inline-block w-4 h-4 mr-2" />
                Timetable Generator
              </button>
              <button
                onClick={() => setActiveTab('view')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'view' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Eye className="inline-block w-4 h-4 mr-2" />
                View Timetables
              </button>
              <button
                onClick={onLogout}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'generator' && (
          <div className="space-y-8">
            <TimetableGenerator />
          </div>
        )}

        {activeTab === 'view' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Generated Timetables</h2>
            <div className="text-center py-12">
              <Calendar size={64} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Timetables Generated Yet</h3>
              <p className="text-gray-600 mb-4">Generate your first timetable using the Timetable Generator tab</p>
              <button
                onClick={() => setActiveTab('generator')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Go to Generator
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;