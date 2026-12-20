import React, { useState, useEffect } from 'react';
import { User,  Calendar,  BookOpen,  BarChart3,  GraduationCap,  DollarSign,  Bell,  Book, Mail, Phone, MapPin, Edit3, Save, X, Award, Target, Clock, Users } from 'lucide-react';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({});

  // Fetch user data from backend
useEffect(() => {
  const fetchUserData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token'); // Get token first
      
      const response = await fetch('/api/profile/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();

      if (data.profile) {
        setUser(data.profile);
        setEditedUser(data.profile);
      } else {
        console.error('Invalid response:', data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  fetchUserData();
}, []);


  const handleEdit = () => {
    setEditing(true);
  };

const handleSave = async () => {
  setLoading(true);
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch('/api/profile/me', {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        first_name: editedUser.first_name,
        last_name: editedUser.last_name,
        email: editedUser.email,
        phone: editedUser.phone
      })
    });
    
    const data = await response.json();
    
    if (data.profile) {
      setUser(data.profile);
      setEditing(false);
    } else {
      console.error('Failed to update profile');
    }
  } catch (error) {
    console.error('Error updating profile:', error);
  } finally {
    setLoading(false);
  }
};

  const handleCancel = () => {
    setEditedUser(user);
    setEditing(false);
  };

  const updateField = (field, value) => {
    setEditedUser(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Profile Card */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-8 mb-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-6">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  {user?.profile_picture ? (
                    <img 
                      src={user.profile_picture} 
                      alt="Profile" 
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-white" />
                  )}
                </div>
                <div>
                  <h1 className="text-4xl font-bold mb-2">
                    {editing ? (
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={editedUser?.first_name || ''}
                          onChange={(e) => updateField('first_name', e.target.value)}
                          className="bg-white/20 border border-white/30 rounded-lg px-3 py-1 text-white placeholder-white/60 backdrop-blur-sm"
                          placeholder="First Name"
                        />
                        <input
                          type="text"
                          value={editedUser?.last_name || ''}
                          onChange={(e) => updateField('last_name', e.target.value)}
                          className="bg-white/20 border border-white/30 rounded-lg px-3 py-1 text-white placeholder-white/60 backdrop-blur-sm"
                          placeholder="Last Name"
                        />
                      </div>
                    ) : (
                      `${user?.first_name || ''} ${user?.last_name || ''}`
                    )}
                  </h1>
                  <p className="text-blue-100 text-lg">{user?.role === 'student' ? 'Student' : user?.role === 'faculty' ? 'Faculty' : 'User'}</p>
                  <p className="text-blue-200">User ID: {user?.id || ''}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                {editing ? (
                  <>
                    <button
                      onClick={handleSave}
                      className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={handleCancel}
                      className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleEdit}
                    className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg flex items-center space-x-2 backdrop-blur-sm transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>
            </div>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <User className="w-5 h-5" />
                  <span className="text-sm text-blue-100">Status</span>
                </div>
                <p className="text-sm font-bold">{user?.is_active ? 'Active' : 'Inactive'}</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <Mail className="w-5 h-5" />
                  <span className="text-sm text-blue-100">Email</span>
                </div>
                <p className="text-sm font-bold">{user?.email_verified ? 'Verified' : 'Unverified'}</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5" />
                  <span className="text-sm text-blue-100">Last Login</span>
                </div>
                <p className="text-sm font-bold">
                  {user?.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                </p>
              </div>
              <div className="bg-white/10 rounded-lg p-4 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <Award className="w-5 h-5" />
                  <span className="text-sm text-blue-100">Role</span>
                </div>
                <p className="text-sm font-bold capitalize">{user?.role || 'User'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Personal Information */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <User className="w-5 h-5 mr-2 text-blue-600" />
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      {editing ? (
                        <input
                          type="email"
                          value={editedUser?.email || ''}
                          onChange={(e) => updateField('email', e.target.value)}
                          className="border border-gray-300 rounded-lg px-3 py-2 w-full"
                        />
                      ) : (
                        <p className="font-medium">{user?.email || ''}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      {editing ? (
                        <input
                          type="tel"
                          value={editedUser?.phone || ''}
                          onChange={(e) => updateField('phone', e.target.value)}
                          className="border border-gray-300 rounded-lg px-3 py-2 w-full"
                        />
                      ) : (
                        <p className="font-medium">{user?.phone || ''}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-600">Address</p>
                      {editing ? (
                        <textarea
                          value={editedUser?.address || ''}
                          onChange={(e) => updateField('address', e.target.value)}
                          className="border border-gray-300 rounded-lg px-3 py-2 w-full"
                          rows="2"
                        />
                      ) : (
                        <p className="font-medium">{user?.address || ''}</p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Account Status</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      user?.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {user?.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email Verification</p>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      user?.email_verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {user?.email_verified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Last Login</p>
                    <p className="font-medium">
                      {user?.last_login ? new Date(user.last_login).toLocaleString() : 'Never logged in'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Role</p>
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 capitalize">
                      {user?.role || 'User'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <Award className="w-5 h-5 mr-2 text-blue-600" />
                Account Information
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-gray-600">Account Created</span>
                    <span className="text-sm font-medium">Based on user ID: {user?.id}</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Account Status</p>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${user?.is_active ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <span className="font-medium">{user?.is_active ? 'Active Account' : 'Inactive Account'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email Status</p>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${user?.email_verified ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                      <span className="font-medium">{user?.email_verified ? 'Email Verified' : 'Email Pending Verification'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Role & Permissions</p>
                    <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800 capitalize">
                      {user?.role || 'User'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 p-3 rounded-lg flex items-center space-x-3 transition-colors">
                  <User className="w-4 h-4" />
                  <span>Edit Profile</span>
                </button>
                <button className="w-full bg-green-50 hover:bg-green-100 text-green-700 p-3 rounded-lg flex items-center space-x-3 transition-colors">
                  <Mail className="w-4 h-4" />
                  <span>Change Email</span>
                </button>
                <button className="w-full bg-purple-50 hover:bg-purple-100 text-purple-700 p-3 rounded-lg flex items-center space-x-3 transition-colors">
                  <Bell className="w-4 h-4" />
                  <span>Notifications</span>
                </button>
                <button className="w-full bg-orange-50 hover:bg-orange-100 text-orange-700 p-3 rounded-lg flex items-center space-x-3 transition-colors">
                  <Users className="w-4 h-4" />
                  <span>Contact Support</span>
                </button>
              </div>
            </div>

            {/* Account Security */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Account Security
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">Email Verification</p>
                    <p className="text-sm text-gray-600">Secure your account</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    user?.email_verified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {user?.email_verified ? 'Verified' : 'Unverified'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">Account Status</p>
                    <p className="text-sm text-gray-600">Account accessibility</p>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    user?.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {user?.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="pt-4 border-t">
                  <button className="w-full bg-red-50 hover:bg-red-100 text-red-700 p-3 rounded-lg flex items-center justify-center space-x-2 transition-colors">
                    <span>Change Password</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;