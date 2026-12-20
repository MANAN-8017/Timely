import React, { useState } from 'react';
import { User, Calendar, BookOpen, BarChart3, GraduationCap, DollarSign, Bell, Book, LogOut } from 'lucide-react';

const Header = ({ user, onLogout }) => {
  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Call the logout callback
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <div className="bg-white shadow-sm border-b px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <GraduationCap className="w-8 h-8 text-blue-600" />
          <span className="text-xl font-semibold text-gray-800">Student Portal</span>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600">{user?.email || 'Alex Johnson'}</span>
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// Welcome Banner Component
const WelcomeBanner = ({ user }) => (
  <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white mb-6">
    <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.email?.split('@')[0] || 'Student'}!</h1>
    <p className="text-blue-100 mb-4">Fall Semester 2024 - Week 8</p>
    <div className="flex space-x-4">
      <button className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
        <Calendar className="w-4 h-4 inline mr-2" />
        Today's Classes
      </button>
      <button className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
        <BookOpen className="w-4 h-4 inline mr-2" />
        Due Assignments
      </button>
    </div>
  </div>
);

// Stats Cards Component
const StatsCards = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
    <div className="bg-white p-6 rounded-xl shadow-sm border">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">Attendance</p>
          <p className="text-3xl font-bold text-gray-900">94%</p>
        </div>
        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
          <div className="w-6 h-6 bg-green-500 rounded-full"></div>
        </div>
      </div>
    </div>
    
    <div className="bg-white p-6 rounded-xl shadow-sm border">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">Due Assignments</p>
          <p className="text-3xl font-bold text-gray-900">3</p>
        </div>
        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
          <div className="w-6 h-6 bg-orange-500 rounded-full"></div>
        </div>
      </div>
    </div>
    
    <div className="bg-white p-6 rounded-xl shadow-sm border">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">Current GPA</p>
          <p className="text-3xl font-bold text-gray-900">3.8</p>
        </div>
        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
          <div className="w-6 h-6 bg-purple-500 rounded-full"></div>
        </div>
      </div>
    </div>
  </div>
);

// Modal Component
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">×</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// Quick Access Component
const QuickAccess = ({ onCardClick, selectedCard }) => (
  <div className="mb-8">
    <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Access</h2>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'profile' ? 'ring-2 ring-blue-500 shadow-lg' : ''}`} onClick={() => onCardClick('profile')}>
        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
          <User className="w-6 h-6 text-blue-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Profile</h3>
        <p className="text-sm text-gray-600 mb-2">View and manage personal information</p>
        <p className="text-xs text-blue-600">Complete</p>
      </div>
      
      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'schedule' ? 'ring-2 ring-green-500 shadow-lg' : ''}`} onClick={() => onCardClick('schedule')}>
        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
          <Calendar className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Schedule</h3>
        <p className="text-sm text-gray-600 mb-2">Class timetable and calendar</p>
        <p className="text-xs text-green-600">4 Today</p>
      </div>
      
      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'assignments' ? 'ring-2 ring-orange-500 shadow-lg' : ''}`} onClick={() => onCardClick('assignments')}>
        <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
          <BookOpen className="w-6 h-6 text-orange-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Assignments</h3>
        <p className="text-sm text-gray-600 mb-2">Track and submit assignments</p>
        <p className="text-xs text-orange-600">3 Due</p>
      </div>
      
      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'grades' ? 'ring-2 ring-purple-500 shadow-lg' : ''}`} onClick={() => onCardClick('grades')}>
        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
          <BarChart3 className="w-6 h-6 text-purple-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Grades</h3>
        <p className="text-sm text-gray-600 mb-2">View academic performance</p>
        <p className="text-xs text-purple-600">3.8 GPA</p>
      </div>
    </div>
  </div>
);

// Additional Services Component
const AdditionalServices = ({ onCardClick, selectedCard }) => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
    <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'fees' ? 'ring-2 ring-green-500 shadow-lg' : ''}`} onClick={() => onCardClick('fees')}>
      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
        <DollarSign className="w-6 h-6 text-green-600" />
      </div>
      <h3 className="font-medium text-gray-900 mb-1">Fees</h3>
      <p className="text-sm text-gray-600 mb-2">Payment history and dues</p>
      <p className="text-xs text-red-600">₹2,04,000 Due</p>
    </div>
    
    <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'holidays' ? 'ring-2 ring-red-500 shadow-lg' : ''}`} onClick={() => onCardClick('holidays')}>
      <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-3">
        <Calendar className="w-6 h-6 text-red-600" />
      </div>
      <h3 className="font-medium text-gray-900 mb-1">Academic Holidays</h3>
      <p className="text-sm text-gray-600 mb-2">University calendar and breaks</p>
      <p className="text-xs text-red-600">8 Upcoming</p>
    </div>
    
    <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'notifications' ? 'ring-2 ring-red-500 shadow-lg' : ''}`} onClick={() => onCardClick('notifications')}>
      <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-3">
        <Bell className="w-6 h-6 text-red-600" />
      </div>
      <h3 className="font-medium text-gray-900 mb-1">Notifications</h3>
      <p className="text-sm text-gray-600 mb-2">Important updates and alerts</p>
      <p className="text-xs text-red-600">2 New</p>
    </div>

    <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'study' ? 'ring-2 ring-teal-500 shadow-lg' : ''}`} onClick={() => onCardClick('study')}>
      <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-3">
        <Book className="w-6 h-6 text-teal-600" />
      </div>
      <h3 className="font-medium text-gray-900 mb-1">Study Resources</h3>
      <p className="text-sm text-gray-600 mb-2">Access learning materials</p>
      <p className="text-xs text-teal-600">24 Items</p>
    </div>
  </div>
);

// Content Components
const ProfileContent = () => (
  <div>
    <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-lg mb-6">
      <div className="flex items-center space-x-4">
        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
          <User className="w-10 h-10 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Alex Johnson</h2>
          <p className="text-blue-100">Computer Science Student</p>
          <p className="text-blue-200 text-sm">Student ID: CS20240001</p>
        </div>
      </div>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
        <div className="space-y-3">
          <div className="flex justify-between"><span className="text-sm text-gray-600">Name</span><span>Alex Johnson</span></div>
          <div className="flex justify-between"><span className="text-sm text-gray-600">Email</span><span>alex@university.edu</span></div>
          <div className="flex justify-between"><span className="text-sm text-gray-600">Phone</span><span>+1 555 123 4567</span></div>
        </div>
      </div>
      <div className="bg-white border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Info</h3>
        <div className="space-y-3">
          <div className="flex justify-between"><span className="text-sm text-gray-600">Program</span><span>Computer Science</span></div>
          <div className="flex justify-between"><span className="text-sm text-gray-600">Year</span><span>3rd Year</span></div>
          <div className="flex justify-between"><span className="text-sm text-gray-600">GPA</span><span>3.8/4.0</span></div>
        </div>
      </div>
    </div>
  </div>
);

const ScheduleContent = () => (
  <div>
    <div className="overflow-x-auto">
      <table className="min-w-full border border-gray-200 rounded-lg">
        <thead className="bg-gray-50">
          <tr>
            <th className="p-3 text-left">Time</th>
            <th className="p-3 text-center">Monday</th>
            <th className="p-3 text-center">Tuesday</th>
            <th className="p-3 text-center">Wednesday</th>
            <th className="p-3 text-center">Thursday</th>
            <th className="p-3 text-center">Friday</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t">
            <td className="p-3 bg-gray-50">09:00-10:30</td>
            <td className="p-3 text-center"><div className="bg-blue-100 text-blue-800 p-2 rounded text-sm">Data Structures<br/>CS 330</div></td>
            <td className="p-3 text-center"><div className="bg-green-100 text-green-800 p-2 rounded text-sm">Linear Algebra<br/>MATH 214</div></td>
            <td className="p-3 text-center"><div className="bg-orange-100 text-orange-800 p-2 rounded text-sm">Web Development<br/>CS 315</div></td>
            <td className="p-3 text-center"><div className="bg-purple-100 text-purple-800 p-2 rounded text-sm">Database Systems<br/>CS 340</div></td>
            <td className="p-3 text-center">-</td>
          </tr>
          <tr className="border-t">
            <td className="p-3 bg-gray-50">11:00-12:30</td>
            <td className="p-3 text-center"><div className="bg-green-100 text-green-800 p-2 rounded text-sm">Linear Algebra<br/>MATH 214</div></td>
            <td className="p-3 text-center"><div className="bg-purple-100 text-purple-800 p-2 rounded text-sm">Database Systems<br/>CS 340</div></td>
            <td className="p-3 text-center">-</td>
            <td className="p-3 text-center"><div className="bg-orange-100 text-orange-800 p-2 rounded text-sm">Web Development<br/>CS 315</div></td>
            <td className="p-3 text-center"><div className="bg-blue-100 text-blue-800 p-2 rounded text-sm">Data Structures<br/>CS 330</div></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
);

const FeesContent = () => (
  <div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
      <div className="bg-red-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-red-900 mb-2">Outstanding Balance</h3>
        <p className="text-3xl font-bold text-red-600">₹2,04,000</p>
        <p className="text-sm text-red-600 mt-1">Due: January 20, 2025</p>
      </div>
      <div className="bg-green-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-green-900 mb-2">Paid This Year</h3>
        <p className="text-3xl font-bold text-green-600">₹1,96,000</p>
        <p className="text-sm text-green-600 mt-1">Last Payment: Dec 15, 2024</p>
      </div>
    </div>
    <div className="space-y-3">
      <div className="flex justify-between p-4 bg-gray-50 rounded-lg">
        <div><p className="font-medium">Semester Fee</p><p className="text-sm text-gray-600">Dec 15, 2024</p></div>
        <p className="font-medium text-green-600">₹1,96,000</p>
      </div>
    </div>
  </div>
);

const NotificationsContent = () => (
  <div className="space-y-4">
    <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded">
      <h4 className="font-medium text-gray-900">Fee Payment Reminder</h4>
      <p className="text-sm text-gray-600 mt-1">Payment of ₹2,04,000 due by Jan 20, 2025</p>
      <p className="text-xs text-gray-500 mt-2">2 hours ago</p>
    </div>
    <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
      <h4 className="font-medium text-gray-900">Assignment Extended</h4>
      <p className="text-sm text-gray-600 mt-1">Database project deadline extended to Jan 18</p>
      <p className="text-xs text-gray-500 mt-2">1 day ago</p>
    </div>
  </div>
);

const HolidaysContent = () => (
  <div className="space-y-4">
    <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded">
      <h4 className="font-medium">Diwali Break</h4>
      <p className="text-sm text-gray-600">Nov 12-15, 2024 (4 days)</p>
    </div>
    <div className="p-4 bg-orange-50 border-l-4 border-orange-500 rounded">
      <h4 className="font-medium">Winter Vacation</h4>
      <p className="text-sm text-gray-600">Dec 22 - Jan 8, 2025 (18 days)</p>
    </div>
  </div>
);

// Main Dashboard Component
const StudentDashboard = ({ user, onLogout }) => {
  const [selectedCard, setSelectedCard] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState(null);

  const handleCardClick = (cardId) => {
    setSelectedCard(selectedCard === cardId ? null : cardId);
    
    const modalConfigs = {
      profile: { title: "Student Profile", content: <ProfileContent /> },
      schedule: { title: "Class Schedule", content: <ScheduleContent /> },
      fees: { title: "Fee Management", content: <FeesContent /> },
      holidays: { title: "Academic Holidays", content: <HolidaysContent /> },
      notifications: { title: "Notifications", content: <NotificationsContent /> }
    };

    if (modalConfigs[cardId]) {
      setModalContent(modalConfigs[cardId]);
      setModalOpen(true);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalContent(null);
    setSelectedCard(null);
  };

return (
  <div className="min-h-screen bg-gray-50">
    <Header user={user} onLogout={onLogout} />  {/* Add the props here */}
    <div className="max-w-7xl mx-auto px-6 py-6">
      <WelcomeBanner user={user} />
      <StatsCards />
      <QuickAccess onCardClick={handleCardClick} selectedCard={selectedCard} />
      <AdditionalServices onCardClick={handleCardClick} selectedCard={selectedCard} />
    </div>

    <Modal isOpen={modalOpen} onClose={closeModal} title={modalContent?.title || ''}>
      {modalContent?.content}
    </Modal>
  </div>
);
};
export default StudentDashboard;