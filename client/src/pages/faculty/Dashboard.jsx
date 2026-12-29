import React, { useState, useEffect } from 'react';
import { User, Calendar, MessageSquare, Bell, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import Profile from './Profile';
import Timetable from './Timetable';
import Announcements from './Announcements';

import { API_BASE_URL } from '../../services/api.js';

// Main API Service
const apiService = {
  // Faculty Profile APIs
  getFacultyProfile: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/faculty/profile`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching faculty profile:', error);
      throw error;
    }
  },

  updateFacultyProfile: async (token, profileData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/faculty/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profileData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating faculty profile:', error);
      throw error;
    }
  },

  // Timetable APIs
  getFacultyTimetable: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/faculty/timetable`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching timetable:', error);
      throw error;
    }
  },

  // Timetable Change Request APIs
  getTimetableRequests: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/faculty/timetable-requests`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching timetable requests:', error);
      throw error;
    }
  },

  submitTimetableRequest: async (token, requestData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/faculty/timetable-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error submitting timetable request:', error);
      throw error;
    }
  },

  // Announcements APIs
  getAnnouncements: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/announcements`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching announcements:', error);
      throw error;
    }
  },

  getFacultyAnnouncements: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/faculty/announcements`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching faculty announcements:', error);
      throw error;
    }
  },

  createAnnouncement: async (token, announcementData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/faculty/announcements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(announcementData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error creating announcement:', error);
      throw error;
    }
  },

  deleteAnnouncement: async (token, announcementId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/faculty/announcements/${announcementId}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error deleting announcement:', error);
      throw error;
    }
  }
};

const FacultyDashboard = ({ user, token, onLogout }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // State for faculty data
  const [facultyData, setFacultyData] = useState(null);
  const [timetableData, setTimetableData] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [myAnnouncements, setMyAnnouncements] = useState([]);
  const [timetableRequests, setTimetableRequests] = useState([]);

  // Load initial data
  useEffect(() => {
    loadDashboardData();
  }, [token]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Load faculty profile
      const profileResponse = await apiService.getFacultyProfile(token);
      if (profileResponse.success) {
        setFacultyData(profileResponse.data);
      } else {
        throw new Error(profileResponse.message || 'Failed to load faculty profile');
      }

      // Load timetable
      try {
        const timetableResponse = await apiService.getFacultyTimetable(token);
        if (timetableResponse.success) {
          setTimetableData(timetableResponse.data);
        }
      } catch (timetableError) {
        console.warn('Timetable loading failed:', timetableError);
      }

      // Load announcements
      try {
        const announcementsResponse = await apiService.getAnnouncements(token);
        if (announcementsResponse.success) {
          setAnnouncements(announcementsResponse.data);
        }
      } catch (announcementError) {
        console.warn('Announcements loading failed:', announcementError);
      }

      // Load faculty's own announcements
      try {
        const myAnnouncementsResponse = await apiService.getFacultyAnnouncements(token);
        if (myAnnouncementsResponse.success) {
          setMyAnnouncements(myAnnouncementsResponse.data);
        }
      } catch (myAnnouncementError) {
        console.warn('Faculty announcements loading failed:', myAnnouncementError);
      }

      // Load timetable requests
      try {
        const requestsResponse = await apiService.getTimetableRequests(token);
        if (requestsResponse.success) {
          setTimetableRequests(requestsResponse.data);
        }
      } catch (requestError) {
        console.warn('Timetable requests loading failed:', requestError);
      }

    } catch (err) {
      setError('Failed to load dashboard data: ' + err.message);
      console.error('Dashboard loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (message, type = 'success') => {
    if (type === 'success') {
      setSuccess(message);
      setTimeout(() => setSuccess(''), 3000);
    } else {
      setError(message);
      setTimeout(() => setError(''), 5000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 text-indigo-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading Faculty Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Faculty Dashboard</h1>
              <p className="text-sm text-gray-600">
                Welcome, {facultyData?.full_name || 'Faculty'}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveTab('profile')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'profile' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <User className="inline-block w-4 h-4 mr-2" />
                Profile
              </button>
              <button
                onClick={() => setActiveTab('timetable')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'timetable' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Calendar className="inline-block w-4 h-4 mr-2" />
                Timetable
              </button>
              <button
                onClick={() => setActiveTab('announcements')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'announcements' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <MessageSquare className="inline-block w-4 h-4 mr-2" />
                Announcements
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

      {/* Success/Error Messages */}
      {success && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700">
            <CheckCircle className="inline-block w-5 h-5 mr-2" />
            {success}
          </div>
        </div>
      )}

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700">
            <AlertCircle className="inline-block w-5 h-5 mr-2" />
            {error}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Render Active Tab Component */}
        {activeTab === 'profile' && (
          <Profile 
            facultyData={facultyData}
            setFacultyData={setFacultyData}
            token={token}
            apiService={apiService}
            showMessage={showMessage}
          />
        )}

        {activeTab === 'timetable' && (
          <Timetable 
            timetableData={timetableData}
            setTimetableData={setTimetableData}
            timetableRequests={timetableRequests}
            setTimetableRequests={setTimetableRequests}
            token={token}
            apiService={apiService}
            showMessage={showMessage}
          />
        )}

        {activeTab === 'announcements' && (
          <Announcements 
            announcements={announcements}
            setAnnouncements={setAnnouncements}
            myAnnouncements={myAnnouncements}
            setMyAnnouncements={setMyAnnouncements}
            facultyData={facultyData}
            token={token}
            apiService={apiService}
            showMessage={showMessage}
          />
        )}
      </div>
    </div>
  );
};

export default FacultyDashboard;