import React, { useState } from 'react';
import { User, Calendar, BookOpen, BarChart3, GraduationCap, DollarSign, Bell, Book, LogOut } from 'lucide-react';

const Assignment = ({user}) => (
  <div className="flex items-center justify-center min-h-[400px]">
    <div className="text-center">
      <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mb-6 mx-auto">
        <BookOpen className="w-12 h-12 text-orange-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Assignments Section</h2>
      <p className="text-lg text-gray-600 mb-2">🚧 Under Development</p>
      <p className="text-sm text-gray-500">We're working hard to bring you this feature soon!</p>
    </div>
  </div>
);

export default Assignment;