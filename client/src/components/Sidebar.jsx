import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  User, 
  Calendar, 
  Bell, 
  Users, 
  Settings, 
  BookOpen,
  ClipboardList,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  const getMenuItems = () => {
    switch (user?.role) {
      case 'student':
        return [
          { to: '/student/dashboard', icon: Home, label: 'Dashboard' },
          { to: '/student/profile', icon: User, label: 'Profile' },
          { to: '/student/timetable', icon: Calendar, label: 'Timetable' },
          { to: '/student/announcements', icon: Bell, label: 'Announcements' },
          { to: '/student/attendance', icon: ClipboardList, label: 'Attendance' },
          { to: '/student/results', icon: FileText, label: 'Results' },
        ];
      case 'faculty':
        return [
          { to: '/faculty/dashboard', icon: Home, label: 'Dashboard' },
          { to: '/faculty/profile', icon: User, label: 'Profile' },
          { to: '/faculty/timetable', icon: Calendar, label: 'Timetable' },
          { to: '/faculty/timetable-request', icon: Settings, label: 'Change Request' },
          { to: '/faculty/announcements', icon: Bell, label: 'Announcements' },
          { to: '/faculty/students', icon: Users, label: 'Students Record' },
        ];
      case 'admin':
        return [
          { to: '/admin/dashboard', icon: Home, label: 'Dashboard' },
          { to: '/admin/user-management', icon: Users, label: 'User Management' },
          { to: '/admin/timetable-generator', icon: Calendar, label: 'Timetable Generator' },
          { to: '/admin/subjects', icon: BookOpen, label: 'Subjects' },
          { to: '/admin/announcements', icon: Bell, label: 'Announcements' },
          { to: '/admin/requests', icon: Settings, label: 'Change Requests' },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <aside className="bg-white shadow-sm border-r border-gray-200 w-64 min-h-screen">
      <div className="p-6">
        <h2 className="text-xl font-bold text-gray-800">SyntaxSquad</h2>
        <p className="text-sm text-gray-600">Student Monitoring System</p>
      </div>
      
      <nav className="mt-6">
        <ul className="space-y-1">
          {menuItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) => 
                  `flex items-center space-x-3 px-6 py-3 text-sm font-medium transition-colors ${
                    isActive 
                      ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' 
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;