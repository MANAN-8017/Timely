import React, { useState, useEffect } from 'react';
import { Edit3, Save, User, Mail, Phone, MapPin, Award, GraduationCap, Calendar, Building } from 'lucide-react';

const Profile = ({ facultyData, setFacultyData, token, apiService, showMessage }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Initialize edited profile when faculty data loads
  useEffect(() => {
    if (facultyData) {
      setEditedProfile({
        full_name: facultyData.full_name || '',
        email: facultyData.email || '',
        phone: facultyData.phone || '',
        department: facultyData.department || '',
        designation: facultyData.designation || '',
        experience_years: facultyData.experience_years || 0,
        qualifications: facultyData.qualifications || '',
        subjects_teaching: facultyData.subjects_teaching || ''
      });
    }
  }, [facultyData]);

  const handleInputChange = (field, value) => {
    setEditedProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleProfileUpdate = async () => {
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!editedProfile.full_name || !editedProfile.email) {
        showMessage('Full name and email are required', 'error');
        return;
      }

      const response = await apiService.updateFacultyProfile(token, editedProfile);
      
      if (response.success) {
        setFacultyData({ ...facultyData, ...editedProfile });
        setIsEditing(false);
        showMessage('Profile updated successfully');
      } else {
        showMessage(response.message || 'Failed to update profile', 'error');
      }
    } catch (err) {
      showMessage('Failed to update profile: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset to original data
    if (facultyData) {
      setEditedProfile({
        full_name: facultyData.full_name || '',
        email: facultyData.email || '',
        phone: facultyData.phone || '',
        department: facultyData.department || '',
        designation: facultyData.designation || '',
        experience_years: facultyData.experience_years || 0,
        qualifications: facultyData.qualifications || '',
        subjects_teaching: facultyData.subjects_teaching || ''
      });
    }
  };

  // Calculate years of service
  const calculateYearsOfService = () => {
    if (facultyData?.created_at) {
      const createdDate = new Date(facultyData.created_at);
      const currentDate = new Date();
      const yearsDiff = currentDate.getFullYear() - createdDate.getFullYear();
      return yearsDiff;
    }
    return 0;
  };

  if (!facultyData) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="text-center py-8">
          <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Faculty profile not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-sm p-6 text-white">
        <div className="flex items-center space-x-6">
          <div className="bg-white/20 p-4 rounded-full">
            <User className="h-12 w-12" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{facultyData.full_name}</h2>
            <p className="text-blue-100">{facultyData.designation} • {facultyData.department}</p>
            <p className="text-blue-100">Employee ID: {facultyData.employee_id}</p>
          </div>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors flex items-center backdrop-blur-sm"
            >
              <Edit3 size={16} className="mr-2" />
              Edit Profile
            </button>
          ) : (
            <div className="space-x-2">
              <button
                onClick={handleProfileUpdate}
                disabled={isLoading}
                className="bg-green-500 hover:bg-green-600 disabled:bg-green-400 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
              >
                <Save size={16} className="mr-2" />
                {isLoading ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={handleCancelEdit}
                disabled={isLoading}
                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors backdrop-blur-sm"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <div className="text-3xl font-bold text-blue-600">{facultyData.experience_years || 0}</div>
          <div className="text-gray-600">Years Experience</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <div className="text-3xl font-bold text-green-600">{calculateYearsOfService()}</div>
          <div className="text-gray-600">Years at Institute</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <div className="text-3xl font-bold text-purple-600">
            {facultyData.subjects_teaching ? facultyData.subjects_teaching.split(',').length : 0}
          </div>
          <div className="text-gray-600">Subjects Teaching</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <div className="text-3xl font-bold text-orange-600">
            {facultyData.department ? 1 : 0}
          </div>
          <div className="text-gray-600">Department</div>
        </div>
      </div>

      {/* Personal Details */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <User className="h-5 w-5 mr-2" />
          Personal Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="inline h-4 w-4 mr-2" />
              Full Name *
            </label>
            {isEditing ? (
              <input
                type="text"
                value={editedProfile.full_name}
                onChange={(e) => handleInputChange('full_name', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="Enter your full name"
                required
              />
            ) : (
              <div className="px-4 py-3 bg-gray-50 rounded-lg border">
                {facultyData.full_name || 'Not specified'}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="inline h-4 w-4 mr-2" />
              Email Address *
            </label>
            {isEditing ? (
              <input
                type="email"
                value={editedProfile.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="Enter your email"
                required
              />
            ) : (
              <div className="px-4 py-3 bg-gray-50 rounded-lg border">
                {facultyData.email || 'Not specified'}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="inline h-4 w-4 mr-2" />
              Phone Number
            </label>
            {isEditing ? (
              <input
                type="tel"
                value={editedProfile.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                placeholder="Enter your phone number"
              />
            ) : (
              <div className="px-4 py-3 bg-gray-50 rounded-lg border">
                {facultyData.phone || 'Not specified'}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Building className="inline h-4 w-4 mr-2" />
              Department
            </label>
            {isEditing ? (
              <select
                value={editedProfile.department}
                onChange={(e) => handleInputChange('department', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="">Select Department</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics">Electronics</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
                <option value="Electrical">Electrical</option>
              </select>
            ) : (
              <div className="px-4 py-3 bg-gray-50 rounded-lg border">
                {facultyData.department || 'Not specified'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
          <Award className="h-5 w-5 mr-2" />
          Account Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Employee ID</label>
            <div className="px-4 py-3 bg-gray-50 rounded-lg border">
              {facultyData.employee_id || 'Not assigned'}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Account Created</label>
            <div className="px-4 py-3 bg-gray-50 rounded-lg border">
              {facultyData.created_at ? new Date(facultyData.created_at).toLocaleDateString() : 'Unknown'}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Last Updated</label>
            <div className="px-4 py-3 bg-gray-50 rounded-lg border">
              {facultyData.updated_at ? new Date(facultyData.updated_at).toLocaleDateString() : 'Never'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;