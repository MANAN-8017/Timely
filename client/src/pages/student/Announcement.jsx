import React, { useState } from 'react';
import { User, Calendar, BookOpen, BarChart3, GraduationCap, DollarSign, Bell, Book, LogOut } from 'lucide-react';

const Announcement = ({user}) => (
<div className="flex items-center justify-center min-h-[400px]">
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Announcements</h3>
      <div className="space-y-4">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h4 className="font-semibold text-gray-900 text-lg">Mid-Term Examination Schedule Released</h4>
              <p className="text-sm text-blue-600 font-medium">Sent by: Prof. Sarah Williams (CS Department)</p>
            </div>
            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium">NEW</span>
          </div>
          <p className="text-gray-700 mb-3">The mid-term examination schedule for all Computer Science courses has been published. Please check your individual timetables and prepare accordingly.</p>
          <p className="text-xs text-gray-500">Posted: January 15, 2025 at 10:30 AM</p>
        </div>

        <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h4 className="font-semibold text-gray-900 text-lg">Guest Lecture on AI & Machine Learning</h4>
              <p className="text-sm text-green-600 font-medium">Sent by: Prof. Lisa Wang (CS Department)</p>
            </div>
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium">IMPORTANT</span>
          </div>
          <p className="text-gray-700 mb-3">We are excited to announce a special guest lecture by Dr. Rajesh Kumar from IIT Bombay on "Future of AI in Industry" scheduled for January 20, 2025 at 2:00 PM in Auditorium A.</p>
          <p className="text-xs text-gray-500">Posted: January 14, 2025 at 3:45 PM</p>
        </div>

        <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h4 className="font-semibold text-gray-900 text-lg">Database Lab Session Rescheduled</h4>
              <p className="text-sm text-orange-600 font-medium">Sent by: Prof. James Chen (CS Department)</p>
            </div>
            <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs font-medium">UPDATE</span>
          </div>
          <p className="text-gray-700 mb-3">The Database Systems lab session scheduled for January 16 has been moved to January 17 at the same time (2:00 PM) in Lab 101. Please update your calendars.</p>
          <p className="text-xs text-gray-500">Posted: January 13, 2025 at 11:15 AM</p>
        </div>

        <div className="bg-purple-50 border-l-4 border-purple-500 p-6 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h4 className="font-semibold text-gray-900 text-lg">Project Submission Guidelines</h4>
              <p className="text-sm text-purple-600 font-medium">Sent by: Prof. Mike Davis (CS Department)</p>
            </div>
            <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-medium">REMINDER</span>
          </div>
          <p className="text-gray-700 mb-3">Please review the updated project submission guidelines posted on the portal. All final projects must be submitted through the online system by 11:59 PM on the due date.</p>
          <p className="text-xs text-gray-500">Posted: January 12, 2025 at 9:20 AM</p>
        </div>

        <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h4 className="font-semibold text-gray-900 text-lg">Library Maintenance Schedule</h4>
              <p className="text-sm text-red-600 font-medium">Sent by: Prof. John Smith (Academic Office)</p>
            </div>
            <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-medium">NOTICE</span>
          </div>
          <p className="text-gray-700 mb-3">The central library will be closed for maintenance from January 18-20, 2025. Students are advised to collect required books before this period. Digital resources will remain available 24/7.</p>
          <p className="text-xs text-gray-500">Posted: January 11, 2025 at 4:00 PM</p>
        </div>
      </div>
    </div>
  </div>
);

export default Announcement;