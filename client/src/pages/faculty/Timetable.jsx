import React, { useState } from 'react';
import { Calendar, Clock, BookOpen, MapPin, Users, Plus, Filter, Download } from 'lucide-react';
import TimetableRequest from './TimetableRequest';

const Timetable = ({ 
  timetableData, 
  setTimetableData, 
  timetableRequests, 
  setTimetableRequests, 
  token, 
  apiService, 
  showMessage 
}) => {
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  // Define time slots and days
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

  // Calculate teaching load statistics
  const calculateTeachingLoad = () => {
    const totalHours = timetableData.length;
    const uniqueSubjects = [...new Set(timetableData.map(entry => entry.subject_name))];
    const totalSlots = days.length * timeSlots.length;
    const freeHours = totalSlots - totalHours;
    
    // Group by day to find daily distribution
    const dailyDistribution = days.map(day => {
      const dayClasses = timetableData.filter(entry => entry.day_of_week === day);
      return {
        day,
        count: dayClasses.length
      };
    });

    return {
      totalHours,
      subjectsCount: uniqueSubjects.length,
      freeHours,
      totalSlots,
      subjects: uniqueSubjects,
      dailyDistribution
    };
  };

  // Create timetable grid structure
  const createTimetableGrid = () => {
    const grid = {};
    
    // Initialize empty grid
    days.forEach(day => {
      grid[day] = {};
      timeSlots.forEach(slot => {
        grid[day][slot] = null;
      });
    });
    
    // Populate grid with timetable data
    timetableData.forEach(entry => {
      if (grid[entry.day_of_week] && grid[entry.day_of_week][entry.time_slot] !== undefined) {
        grid[entry.day_of_week][entry.time_slot] = entry;
      }
    });
    
    return grid;
  };

  // Filter timetable data based on selected filter
  const getFilteredData = () => {
    if (selectedFilter === 'all') return timetableData;
    
    return timetableData.filter(entry => {
      switch (selectedFilter) {
        case 'theory':
          return !entry.lab_name;
        case 'practical':
          return entry.lab_name;
        case 'morning':
          const hour = parseInt(entry.time_slot.split(':')[0]);
          return hour < 12;
        case 'afternoon':
          const hourAfternoon = parseInt(entry.time_slot.split(':')[0]);
          return hourAfternoon >= 12;
        default:
          return true;
      }
    });
  };

  // Render weekly timetable grid
  const renderTimetableGrid = () => {
    const grid = createTimetableGrid();
    
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gradient-to-r from-blue-50 to-indigo-50">
              <th className="border border-gray-300 px-3 py-3 text-left font-semibold text-gray-800 w-24">
                <Clock className="inline h-4 w-4 mr-2" />
                Time
              </th>
              {days.map(day => (
                <th key={day} className="border border-gray-300 px-3 py-3 text-left font-semibold text-gray-800 min-w-[200px]">
                  <Calendar className="inline h-4 w-4 mr-2" />
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((slot, index) => (
              <tr key={slot} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="border border-gray-300 px-3 py-4 font-medium bg-gradient-to-r from-gray-50 to-gray-100 text-center">
                  <div className="text-sm font-semibold">{slot}</div>
                </td>
                {days.map(day => {
                  const entry = grid[day][slot];
                  return (
                    <td key={`${day}-${slot}`} className="border border-gray-300 p-2">
                      {entry ? (
                        <div className={`p-3 rounded-lg text-sm shadow-sm ${
                          entry.lab_name 
                            ? 'bg-gradient-to-br from-green-100 to-green-200 border-l-4 border-green-500' 
                            : 'bg-gradient-to-br from-blue-100 to-blue-200 border-l-4 border-blue-500'
                        }`}>
                          <div className="font-semibold text-gray-800 mb-1 flex items-center">
                            <BookOpen className="h-3 w-3 mr-1" />
                            {entry.subject_name}
                          </div>
                          <div className="text-gray-600 text-xs mb-1 flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {entry.classroom || entry.lab_name}
                          </div>
                          <div className="text-gray-600 text-xs flex items-center">
                            <Users className="h-3 w-3 mr-1" />
                            Sem {entry.semester} - Div {entry.division}
                          </div>
                          {entry.lab_name && (
                            <div className="text-green-700 text-xs font-medium mt-1">
                              Practical Session
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="p-3 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg text-sm text-center text-gray-500 border-2 border-dashed border-gray-200">
                          <div className="text-gray-400">Free Period</div>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Render list view of timetable
  const renderTimetableList = () => {
    const filteredData = getFilteredData();
    
    // Group by day
    const groupedByDay = days.map(day => ({
      day,
      classes: filteredData.filter(entry => entry.day_of_week === day)
        .sort((a, b) => a.time_slot.localeCompare(b.time_slot))
    }));

    return (
      <div className="space-y-6">
        {groupedByDay.map(({ day, classes }) => (
          <div key={day} className="bg-white rounded-lg shadow-sm border">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                {day}
                <span className="ml-2 text-sm text-gray-600">({classes.length} classes)</span>
              </h3>
            </div>
            <div className="p-6">
              {classes.length > 0 ? (
                <div className="space-y-3">
                  {classes.map(entry => (
                    <div key={`${entry.id}`} className={`p-4 rounded-lg border-l-4 ${
                      entry.lab_name 
                        ? 'bg-green-50 border-green-500' 
                        : 'bg-blue-50 border-blue-500'
                    }`}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="font-semibold text-gray-800 mb-2 flex items-center">
                            <BookOpen className="h-4 w-4 mr-2" />
                            {entry.subject_name}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Clock className="h-3 w-3 mr-2" />
                              {entry.time_slot}
                            </div>
                            <div className="flex items-center">
                              <MapPin className="h-3 w-3 mr-2" />
                              {entry.classroom || entry.lab_name}
                            </div>
                            <div className="flex items-center">
                              <Users className="h-3 w-3 mr-2" />
                              Sem {entry.semester} - Div {entry.division}
                            </div>
                          </div>
                        </div>
                        {entry.lab_name && (
                          <div className="text-green-700 text-xs font-medium bg-green-100 px-2 py-1 rounded">
                            Practical
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No classes scheduled</p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const teachingLoad = calculateTeachingLoad();

  return (
    <div className="space-y-6">
      {/* Teaching Load Summary */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg p-6 text-white">
        <h2 className="text-2xl font-bold mb-4">Teaching Load Summary</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold">{teachingLoad.totalHours}</div>
            <div className="text-blue-100">Total Hours/Week</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{teachingLoad.subjectsCount}</div>
            <div className="text-blue-100">Subjects</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{teachingLoad.freeHours}</div>
            <div className="text-blue-100">Free Periods</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold">{Math.round((teachingLoad.totalHours / teachingLoad.totalSlots) * 100)}%</div>
            <div className="text-blue-100">Utilization</div>
          </div>
        </div>
      </div>

      {/* Daily Distribution Chart */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Class Distribution</h3>
        <div className="space-y-3">
          {teachingLoad.dailyDistribution.map(({ day, count }) => (
            <div key={day} className="flex items-center">
              <div className="w-20 text-sm font-medium text-gray-600">{day}</div>
              <div className="flex-1 mx-4">
                <div className="bg-gray-200 rounded-full h-4 relative">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-500 h-4 rounded-full transition-all duration-300"
                    style={{ width: `${(count / Math.max(...teachingLoad.dailyDistribution.map(d => d.count))) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="w-12 text-right text-sm font-semibold text-gray-800">{count}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-gray-900">Weekly Timetable</h2>
            
            {/* View Mode Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1 text-sm rounded transition-colors ${
                  viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
                }`}
              >
                Grid View
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 text-sm rounded transition-colors ${
                  viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
                }`}
              >
                List View
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Filter Dropdown */}
            <div className="relative">
              <select
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Classes</option>
                <option value="theory">Theory Only</option>
                <option value="practical">Practical Only</option>
                <option value="morning">Morning Classes</option>
                <option value="afternoon">Afternoon Classes</option>
              </select>
              <Filter className="absolute right-2 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Action Buttons */}
            <button
              onClick={() => setShowRequestModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center text-sm"
            >
              <Plus size={16} className="mr-2" />
              Request Change
            </button>

            <button
              onClick={() => showMessage('Export functionality coming soon!')}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors flex items-center text-sm"
            >
              <Download size={16} className="mr-2" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Timetable Display */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        {viewMode === 'grid' ? renderTimetableGrid() : renderTimetableList()}
      </div>

      {/* Subjects Summary */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Subjects Teaching</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teachingLoad.subjects.map(subject => {
            const subjectHours = timetableData.filter(entry => entry.subject_name === subject).length;
            return (
              <div key={subject} className="bg-gray-50 rounded-lg p-4 border">
                <div className="font-medium text-gray-800">{subject}</div>
                <div className="text-sm text-gray-600">{subjectHours} hours per week</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timetable Request Modal */}
      {showRequestModal && (
        <TimetableRequest
          isOpen={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          timetableData={timetableData}
          timetableRequests={timetableRequests}
          setTimetableRequests={setTimetableRequests}
          token={token}
          apiService={apiService}
          showMessage={showMessage}
        />
      )}
    </div>
  );
};

export default Timetable;