import { User, Calendar, BookOpen, BarChart3, GraduationCap, DollarSign, Bell, Book, LogOut } from 'lucide-react';
import { Clock, MapPin, Loader2, AlertCircle, Filter} from 'lucide-react';
import React, { useState, useEffect } from 'react';

import Header from "../../components/Header";
import Profile from './Profile';
import Timetable from './Timetable';
import Assignment from './Assignment';
import Grades from './Grades';
import Attendance from './Attendance';
import Fees from './Fees';
import Notification from './Notification';
import Announcement from './Announcement';

const WelcomeBanner = ({ user }) => (
  <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white mb-6">
    <h1 className="text-2xl font-bold mb-2">Welcome back, {user?.first_name || 'Student'}</h1>
    <p className="text-blue-100 mb-2">Fall Semester 2024 - Week 8</p>
    {user?.role === 'student' && user?.studentProfile && (
      <p className="text-blue-100 mb-4">
        Semester {user.studentProfile.semester || 'N/A'} - Division {user.studentProfile.division || 'N/A'}
      </p>
    )}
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
          <p className="text-sm text-gray-600 mb-1">Current SPI</p>
          <p className="text-3xl font-bold text-gray-900">8.6</p>
        </div>
        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
          <div className="w-6 h-6 bg-purple-500 rounded-full"></div>
        </div>
      </div>
    </div>
  </div>
);

const QuickAccess = ({ onCardClick, selectedCard }) => (
  <div className="mb-8">
    <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Access</h2>
    <div className="grid grid-cols-2 gap-4">
      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'profile' ? 'ring-2 ring-blue-500 shadow-lg' : ''}`} onClick={() => onCardClick('profile')}>
        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
          <User className="w-6 h-6 text-blue-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Profile</h3>
        <p className="text-sm text-gray-600 mb-2">View and manage personal information</p>
        <p className="text-xs text-blue-600">Complete</p>
      </div>
      
      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'Timetable' ? 'ring-2 ring-green-500 shadow-lg' : ''}`} onClick={() => onCardClick('Timetable')}>
        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
          <Calendar className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Timetable</h3>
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
        <p className="text-xs text-purple-600">8.6 SPI</p>
      </div>

      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'attendance' ? 'ring-2 ring-teal-500 shadow-lg' : ''}`} onClick={() => onCardClick('attendance')}>
        <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-3">
          <Calendar className="w-6 h-6 text-teal-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Attendance</h3>
        <p className="text-sm text-gray-600 mb-2">Track class attendance</p>
        <p className="text-xs text-teal-600">94% Total</p>
      </div>

      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'fees' ? 'ring-2 ring-green-500 shadow-lg' : ''}`} onClick={() => onCardClick('fees')}>
        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
          <DollarSign className="w-6 h-6 text-green-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Fees</h3>
        <p className="text-sm text-gray-600 mb-2">Payment history and dues</p>
        <p className="text-xs text-red-600">₹2,04,000 Due</p>
      </div>
      
      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'notifications' ? 'ring-2 ring-red-500 shadow-lg' : ''}`} onClick={() => onCardClick('notifications')}>
        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-3">
          <Bell className="w-6 h-6 text-red-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Notifications</h3>
        <p className="text-sm text-gray-600 mb-2">Important updates and alerts</p>
        <p className="text-xs text-red-600">2 New</p>
      </div>

      <div className={`bg-white p-4 rounded-xl shadow-sm border hover:shadow-md transition-all duration-300 cursor-pointer transform hover:scale-105 ${selectedCard === 'announcements' ? 'ring-2 ring-blue-500 shadow-lg' : ''}`} onClick={() => onCardClick('announcements')}>
        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
          <Bell className="w-6 h-6 text-blue-600" />
        </div>
        <h3 className="font-medium text-gray-900 mb-1">Announcements</h3>
        <p className="text-sm text-gray-600 mb-2">Faculty announcements</p>
        <p className="text-xs text-blue-600">5 New</p>
      </div>
    </div>
  </div>
);

// Main Dashboard Component
const StudentDashboard = ({ user, onLogout, token }) => {
  const [selectedCard, setSelectedCard] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [viewTitle, setViewTitle] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState(null);

  useEffect(() => {
    if (user) {
      console.log('Full user object:', user);
      console.log('User role:', user?.role);
      console.log('Student profile:', user?.studentProfile);
    } else {
      console.log('User object is undefined/null');
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading user data...</p>
        </div>
      </div>
    );
  }

const handleCardClick = (cardId) => {
  setSelectedCard(cardId);
  setCurrentView(cardId);

  const titles = {
    profile: "Student Profile",
    Timetable: "Class Timetable",
    assignments: "Assignments",
    grades: "Academic Grades",
    attendance: "Attendance Tracker",
    fees: "Fee Management",
    notifications: "Notifications",
    announcements: "Faculty Announcements"
  };

  setViewTitle(titles[cardId] || '');
};

  const closeModal = () => {
    setModalOpen(false);
    setModalContent(null);
    setSelectedCard(null);
  };

  const goBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedCard(null);
    setViewTitle('');
  };

  const renderCurrentView = () => {
    switch(currentView) {
      case 'profile': return <Profile user = {user} />
      case 'Timetable': return <Timetable user={user} token={token} onLogout={onLogout} />;
      case 'assignments': return <Assignment user = {user} />
      case 'grades': return <Grades user = {user} />
      case 'fees': return <Fees user = {user} />
      case 'notifications': return <Notification user = {user} />
      case 'announcements': return <Announcement user = {user} />
      case 'attendance': return <Attendance user = {user} />
      default: return (
        <>
            <WelcomeBanner user = {user} />
            <StatsCards />
            <QuickAccess 
                onCardClick={handleCardClick} 
                selectedCard={selectedCard} 
            />
        </>
      )
    }
  };
return (
  <div className="min-h-screen bg-gray-50">
    <Header user={user} onLogout={onLogout} />

    <div className="w-[80%] mx-auto py-6">
      {currentView !== 'dashboard' && (
        <div className="mb-6">
          <button
            onClick={goBackToDashboard}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{viewTitle}</h1>
        </div>
      )}

      {renderCurrentView()}
    </div>
  </div>
);

};
export default StudentDashboard;