import React, { useState, useEffect } from 'react';
import { 
  Megaphone, 
  Plus, 
  X, 
  Calendar, 
  Clock, 
  User, 
  AlertCircle, 
  Info, 
  CheckCircle, 
  AlertTriangle,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  Pin,
  PinOff,
  Send,
  Filter,
  Search,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const Announcement = ({ 
  userRole = 'student', // 'admin', 'teacher', 'student'
  userId,
  apiService,
  token,
  showMessage 
}) => {
  const [announcements, setAnnouncements] = useState([
    // Sample data for demonstration
    {
      id: 1,
      title: "Mid-Term Examinations Schedule",
      content: "The mid-term examinations will be conducted from March 15th to March 22nd, 2024. Please check your individual timetables for specific dates and times.",
      type: "urgent",
      author: "Dr. Smith",
      authorRole: "admin",
      createdAt: "2024-03-01T10:00:00Z",
      updatedAt: "2024-03-01T10:00:00Z",
      isPinned: true,
      isPublished: true,
      targetAudience: ["students", "teachers"],
      readBy: [1, 2, 3],
      readCount: 45
    },
    {
      id: 2,
      title: "Library Hours Extended",
      content: "Starting next week, the library will be open until 10 PM on weekdays to support students during exam preparation.",
      type: "info",
      author: "Ms. Johnson",
      authorRole: "teacher",
      createdAt: "2024-02-28T14:30:00Z",
      updatedAt: "2024-02-28T14:30:00Z",
      isPinned: false,
      isPublished: true,
      targetAudience: ["students"],
      readBy: [1, 4, 5],
      readCount: 23
    }
  ]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'urgent', 'info', 'general'
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedAnnouncements, setExpandedAnnouncements] = useState(new Set());

  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    type: 'general',
    targetAudience: ['students'],
    isPinned: false,
    isPublished: false,
    scheduledAt: ''
  });

  const canCreateAnnouncement = userRole === 'admin' || userRole === 'teacher';

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const loadAnnouncements = async () => {
    try {
      setIsLoading(true);
      if (apiService?.getAnnouncements) {
        const response = await apiService.getAnnouncements(token);
        if (response.success) {
          setAnnouncements(response.data);
        }
      }
    } catch (error) {
      console.error('Error loading announcements:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAnnouncement = async () => {
    if (!newAnnouncement.title || !newAnnouncement.content) {
      showMessage?.('Please fill in all required fields', 'error');
      return;
    }

    try {
      setIsLoading(true);
      
      const announcementData = {
        ...newAnnouncement,
        id: Date.now(),
        author: 'Current User',
        authorRole: userRole,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        readBy: [],
        readCount: 0
      };

      if (apiService?.createAnnouncement) {
        const response = await apiService.createAnnouncement(token, announcementData);
        if (response.success) {
          setAnnouncements([response.data, ...announcements]);
        }
      } else {
        // Mock creation
        setAnnouncements([announcementData, ...announcements]);
      }

      setNewAnnouncement({
        title: '',
        content: '',
        type: 'general',
        targetAudience: ['students'],
        isPinned: false,
        isPublished: false,
        scheduledAt: ''
      });
      
      setIsCreateModalOpen(false);
      showMessage?.('Announcement created successfully');
    } catch (error) {
      showMessage?.('Failed to create announcement: ' + error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) {
      return;
    }

    try {
      if (apiService?.deleteAnnouncement) {
        const response = await apiService.deleteAnnouncement(token, id);
        if (response.success) {
          setAnnouncements(announcements.filter(ann => ann.id !== id));
        }
      } else {
        setAnnouncements(announcements.filter(ann => ann.id !== id));
      }
      showMessage?.('Announcement deleted successfully');
    } catch (error) {
      showMessage?.('Failed to delete announcement: ' + error.message, 'error');
    }
  };

  const handleTogglePin = async (id) => {
    try {
      const updatedAnnouncements = announcements.map(ann => 
        ann.id === id ? { ...ann, isPinned: !ann.isPinned } : ann
      );
      setAnnouncements(updatedAnnouncements);
      showMessage?.('Announcement pin status updated');
    } catch (error) {
      showMessage?.('Failed to update pin status: ' + error.message, 'error');
    }
  };

  const markAsRead = async (id) => {
    if (!userId) return;
    
    try {
      const updatedAnnouncements = announcements.map(ann => {
        if (ann.id === id && !ann.readBy.includes(userId)) {
          return {
            ...ann,
            readBy: [...ann.readBy, userId],
            readCount: ann.readCount + 1
          };
        }
        return ann;
      });
      setAnnouncements(updatedAnnouncements);
    } catch (error) {
      console.error('Error marking announcement as read:', error);
    }
  };

  const toggleExpanded = (id) => {
    const newExpanded = new Set(expandedAnnouncements);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
      markAsRead(id);
    }
    setExpandedAnnouncements(newExpanded);
  };

  const getAnnouncementIcon = (type) => {
    switch (type) {
      case 'urgent':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'info':
        return <Info className="h-5 w-5 text-blue-500" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      default:
        return <Megaphone className="h-5 w-5 text-gray-500" />;
    }
  };

  const getAnnouncementColors = (type) => {
    switch (type) {
      case 'urgent':
        return 'border-red-200 bg-red-50';
      case 'info':
        return 'border-blue-200 bg-blue-50';
      case 'success':
        return 'border-green-200 bg-green-50';
      default:
        return 'border-gray-200 bg-white';
    }
  };

  const filteredAnnouncements = announcements
    .filter(ann => {
      if (filter !== 'all' && ann.type !== filter) return false;
      if (searchTerm && !ann.title.toLowerCase().includes(searchTerm.toLowerCase()) && 
          !ann.content.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      // Pinned announcements first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      // Then by creation date (newest first)
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isUnread = (announcement) => {
    return userId && !announcement.readBy.includes(userId);
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Megaphone className="h-8 w-8 mr-3 text-blue-600" />
            Announcements
          </h1>
          <p className="text-gray-600 mt-1">Stay updated with the latest news and information</p>
        </div>
        
        {canCreateAnnouncement && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Announcement</span>
          </button>
        )}
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Types</option>
            <option value="urgent">Urgent</option>
            <option value="info">Information</option>
            <option value="success">Success</option>
            <option value="general">General</option>
          </select>
        </div>
        
        <div className="flex-1 max-w-md relative">
          <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search announcements..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">Loading announcements...</p>
          </div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="text-center py-12">
            <Megaphone className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No announcements found</h3>
            <p className="text-gray-500">
              {searchTerm || filter !== 'all' 
                ? 'Try adjusting your search or filters' 
                : 'No announcements have been posted yet'
              }
            </p>
          </div>
        ) : (
          filteredAnnouncements.map((announcement) => (
            <div
              key={announcement.id}
              className={`border rounded-lg transition-all hover:shadow-md ${
                getAnnouncementColors(announcement.type)
              } ${isUnread(announcement) ? 'ring-2 ring-blue-200' : ''}`}
            >
              <div className="p-4">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3 flex-1">
                    {getAnnouncementIcon(announcement.type)}
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {announcement.title}
                        </h3>
                        {announcement.isPinned && (
                          <Pin className="h-4 w-4 text-yellow-600" />
                        )}
                        {isUnread(announcement) && (
                          <span className="inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <User className="h-3 w-3 mr-1" />
                          {announcement.author}
                        </span>
                        <span className="flex items-center">
                          <Calendar className="h-3 w-3 mr-1" />
                          {formatDate(announcement.createdAt)}
                        </span>
                        <span className="flex items-center">
                          <Eye className="h-3 w-3 mr-1" />
                          {announcement.readCount} views
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 ml-4">
                    {canCreateAnnouncement && announcement.authorRole === userRole && (
                      <>
                        <button
                          onClick={() => handleTogglePin(announcement.id)}
                          className="p-1 text-gray-400 hover:text-yellow-600 transition-colors"
                          title={announcement.isPinned ? 'Unpin' : 'Pin'}
                        >
                          {announcement.isPinned ? (
                            <PinOff className="h-4 w-4" />
                          ) : (
                            <Pin className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteAnnouncement(announcement.id)}
                          className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                    
                    <button
                      onClick={() => toggleExpanded(announcement.id)}
                      className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {expandedAnnouncements.has(announcement.id) ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Content Preview */}
                {!expandedAnnouncements.has(announcement.id) && (
                  <p className="text-gray-700 line-clamp-2">
                    {announcement.content.length > 120 
                      ? announcement.content.substring(0, 120) + '...'
                      : announcement.content
                    }
                  </p>
                )}

                {/* Expanded Content */}
                {expandedAnnouncements.has(announcement.id) && (
                  <div className="space-y-3">
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {announcement.content}
                    </p>
                    
                    {announcement.targetAudience && (
                      <div className="pt-2 border-t border-gray-200">
                        <span className="text-sm font-medium text-gray-600">Target Audience: </span>
                        <span className="text-sm text-gray-700">
                          {announcement.targetAudience.join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Announcement Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Create New Announcement</h2>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)] space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={newAnnouncement.title}
                  onChange={(e) => setNewAnnouncement(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter announcement title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Content *
                </label>
                <textarea
                  value={newAnnouncement.content}
                  onChange={(e) => setNewAnnouncement(prev => ({ ...prev, content: e.target.value }))}
                  rows="6"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter the announcement content"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type
                  </label>
                  <select
                    value={newAnnouncement.type}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="general">General</option>
                    <option value="info">Information</option>
                    <option value="urgent">Urgent</option>
                    <option value="success">Success</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Audience
                  </label>
                  <select
                    multiple
                    value={newAnnouncement.targetAudience}
                    onChange={(e) => setNewAnnouncement(prev => ({ 
                      ...prev, 
                      targetAudience: Array.from(e.target.selectedOptions, option => option.value)
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="students">Students</option>
                    <option value="teachers">Teachers</option>
                    <option value="staff">Staff</option>
                    <option value="parents">Parents</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={newAnnouncement.isPinned}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, isPinned: e.target.checked }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Pin this announcement</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={newAnnouncement.isPublished}
                    onChange={(e) => setNewAnnouncement(prev => ({ ...prev, isPublished: e.target.checked }))}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Publish immediately</span>
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateAnnouncement}
                  disabled={isLoading}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Create Announcement</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcement;