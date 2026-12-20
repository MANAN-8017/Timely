import React, { useState } from 'react';
import { X, Send, Clock, Calendar, BookOpen, AlertTriangle, CheckCircle, XCircle, Eye } from 'lucide-react';

const TimetableRequest = ({
  isOpen,
  onClose,
  timetableData = [],
  timetableRequests = [],
  setTimetableRequests,
  token,
  apiService,
  showMessage
}) => {
  const [activeTab, setActiveTab] = useState('new'); // 'new' or 'history'
  const [isLoading, setIsLoading] = useState(false);
  const [newRequest, setNewRequest] = useState({
    current_day: '',
    current_time: '',
    current_subject: '',
    requested_day: '',
    requested_time: '',
    reason: '',
    priority: 'medium',
    alternative_dates: '',
    duration_type: 'permanent',
    request_type: 'reschedule'
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const timeSlots = [
    '09:00-10:00',
    '10:00-11:00',
    '11:00-12:00',
    '12:00-13:00',
    '14:00-15:00',
    '15:00-16:00',
    '16:00-17:00'
  ];

  // Get available subjects from current timetable
  const availableSubjects = [...new Set(timetableData.map(entry => entry.subject_name))];

  const handleInputChange = (field, value) => {
    setNewRequest(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmitRequest = async () => {
    try {
      setIsLoading(true);

      // Validate required fields
      if (!newRequest.current_day || !newRequest.current_time || !newRequest.reason) {
        showMessage?.('Please fill in all required fields', 'error');
        return;
      }

      if (newRequest.request_type === 'reschedule' && (!newRequest.requested_day || !newRequest.requested_time)) {
        showMessage?.('Please specify the requested day and time for rescheduling', 'error');
        return;
      }

      // Mock API call if apiService is not available
      let response;
      if (apiService?.submitTimetableRequest) {
        response = await apiService.submitTimetableRequest(token, newRequest);
      } else {
        // Mock response for demo
        response = {
          success: true,
          data: {
            id: Date.now(),
            ...newRequest,
            status: 'pending',
            submitted_at: new Date().toISOString(),
            submitted_by: 'Current User'
          }
        };
      }
      
      if (response.success) {
        if (setTimetableRequests) {
          setTimetableRequests([response.data, ...timetableRequests]);
        }
        
        // Reset form
        setNewRequest({
          current_day: '',
          current_time: '',
          current_subject: '',
          requested_day: '',
          requested_time: '',
          reason: '',
          priority: 'medium',
          alternative_dates: '',
          duration_type: 'permanent',
          request_type: 'reschedule'
        });
        
        setActiveTab('history');
        showMessage?.('Timetable change request submitted successfully');
      } else {
        showMessage?.(response.message || 'Failed to submit request', 'error');
      }
    } catch (err) {
      showMessage?.('Failed to submit request: ' + err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4" />;
      case 'rejected':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Timetable Change Request</h2>
            <button
              onClick={onClose}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex mt-4 space-x-1">
            <button
              onClick={() => setActiveTab('new')}
              className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                activeTab === 'new' 
                  ? 'bg-white/20 text-white' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              New Request
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                activeTab === 'history' 
                  ? 'bg-white/20 text-white' 
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              Request History ({timetableRequests.length})
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {activeTab === 'new' ? (
            /* New Request Form */
            <div className="space-y-6">
              {/* Request Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Request Type</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { value: 'reschedule', label: 'Reschedule Class', desc: 'Change day/time' },
                    { value: 'cancel', label: 'Cancel Class', desc: 'Cancel for a day' },
                    { value: 'substitute', label: 'Request Substitute', desc: 'Find replacement' }
                  ].map(type => (
                    <div key={type.value}>
                      <input
                        type="radio"
                        id={type.value}
                        name="request_type"
                        value={type.value}
                        checked={newRequest.request_type === type.value}
                        onChange={(e) => handleInputChange('request_type', e.target.value)}
                        className="sr-only"
                      />
                      <label
                        htmlFor={type.value}
                        className={`block p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                          newRequest.request_type === type.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium text-sm">{type.label}</div>
                        <div className="text-xs text-gray-500">{type.desc}</div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Current Class Details */}
              <div className="bg-gray-50 p-4 rounded-lg border">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  Current Class Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Day *</label>
                    <select
                      value={newRequest.current_day}
                      onChange={(e) => handleInputChange('current_day', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select Day</option>
                      {days.map(day => (
                        <option key={day} value={day}>{day}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Time Slot *</label>
                    <select
                      value={newRequest.current_time}
                      onChange={(e) => handleInputChange('current_time', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select Time</option>
                      {timeSlots.map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                    <select
                      value={newRequest.current_subject}
                      onChange={(e) => handleInputChange('current_subject', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Subject</option>
                      {availableSubjects.map(subject => (
                        <option key={subject} value={subject}>{subject}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Requested Changes (only for reschedule) */}
              {newRequest.request_type === 'reschedule' && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-blue-800 mb-3 flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    Requested New Time
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">New Day *</label>
                      <select
                        value={newRequest.requested_day}
                        onChange={(e) => handleInputChange('requested_day', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Select New Day</option>
                        {days.map(day => (
                          <option key={day} value={day}>{day}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">New Time Slot *</label>
                      <select
                        value={newRequest.requested_time}
                        onChange={(e) => handleInputChange('requested_time', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Select New Time</option>
                        {timeSlots.map(slot => (
                          <option key={slot} value={slot}>{slot}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Request Details */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                    <select
                      value={newRequest.priority}
                      onChange={(e) => handleInputChange('priority', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                    <select
                      value={newRequest.duration_type}
                      onChange={(e) => handleInputChange('duration_type', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="permanent">Permanent Change</option>
                      <option value="temporary">One-time Change</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reason for Request *
                  </label>
                  <textarea
                    value={newRequest.reason}
                    onChange={(e) => handleInputChange('reason', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows="3"
                    placeholder="Please provide a detailed reason for your request..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Alternative Dates/Times (optional)
                  </label>
                  <textarea
                    value={newRequest.alternative_dates}
                    onChange={(e) => handleInputChange('alternative_dates', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows="2"
                    placeholder="If your preferred time is not available, suggest alternative options..."
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleSubmitRequest}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Submit Request</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* Request History */
            <div className="space-y-4">
              {timetableRequests.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No timetable change requests found</p>
                  <button
                    onClick={() => setActiveTab('new')}
                    className="mt-2 text-blue-600 hover:text-blue-800"
                  >
                    Create your first request
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {timetableRequests.map((request, index) => (
                    <div key={request.id || index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(request.status)}
                              <span className="capitalize">{request.status}</span>
                            </div>
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs ${getPriorityColor(request.priority)}`}>
                            {request.priority} priority
                          </span>
                          <span className="text-xs text-gray-500">
                            {request.duration_type === 'permanent' ? 'Permanent' : 'One-time'}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500">
                          {request.submitted_at ? new Date(request.submitted_at).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <h4 className="font-medium text-gray-800 mb-1">Current Class</h4>
                          <p className="text-sm text-gray-600">
                            {request.current_day} at {request.current_time}
                            {request.current_subject && ` - ${request.current_subject}`}
                          </p>
                        </div>
                        
                        {request.request_type === 'reschedule' && request.requested_day && (
                          <div>
                            <h4 className="font-medium text-gray-800 mb-1">Requested Time</h4>
                            <p className="text-sm text-gray-600">
                              {request.requested_day} at {request.requested_time}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="mb-3">
                        <h4 className="font-medium text-gray-800 mb-1">Request Type</h4>
                        <span className="text-sm text-gray-600 capitalize">{request.request_type}</span>
                      </div>

                      <div>
                        <h4 className="font-medium text-gray-800 mb-1">Reason</h4>
                        <p className="text-sm text-gray-600">{request.reason}</p>
                      </div>

                      {request.alternative_dates && (
                        <div className="mt-3">
                          <h4 className="font-medium text-gray-800 mb-1">Alternative Options</h4>
                          <p className="text-sm text-gray-600">{request.alternative_dates}</p>
                        </div>
                      )}

                      {request.admin_notes && (
                        <div className="mt-3 p-3 bg-gray-50 rounded border">
                          <h4 className="font-medium text-gray-800 mb-1 flex items-center">
                            <AlertTriangle className="h-4 w-4 mr-1" />
                            Admin Notes
                          </h4>
                          <p className="text-sm text-gray-600">{request.admin_notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TimetableRequest;