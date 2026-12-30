import React, { useState } from 'react';
import { Edit3, Save, X, User, Mail, Phone, Building, Shield, Lock, Calendar, Clock } from 'lucide-react';

const DEPARTMENTS = ['Computer Engineering', 'Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Electrical'];

const getInitials = (name) =>
  String(name || 'F').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || 'F';

const formatDate = (val) => {
  if (!val) return 'Not available';
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? 'Not available' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const toEditable = (data) => ({
  full_name: data?.full_name || data?.name || '',
  email: data?.email || '',
  phone: data?.phone || '',
  department: data?.department || '',
});

const Profile = ({ facultyData, setFacultyData, token, apiService, showMessage }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(() => toEditable(facultyData));
  const [isLoading, setIsLoading] = useState(false);

  if (!facultyData) {
    return (
      <div className="tm-card p-12 text-center">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <User className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-slate-900">Faculty profile not found</h3>
        <p className="text-sm text-slate-500 mt-1">Sign in again to reload your account details.</p>
      </div>
    );
  }

  // Fixed, read-only Faculty ID (never editable)
  const facultyId = facultyData.facultyId || facultyData.faculty_id || facultyData.teacherId || 'Unassigned';
  const displayName = facultyData.full_name || facultyData.name || facultyData.email || 'Faculty Member';

  const startEdit = () => {
    setEditedProfile(toEditable(facultyData));
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditedProfile(toEditable(facultyData));
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!editedProfile.full_name.trim() || !editedProfile.email.trim()) {
      showMessage?.('Full name and email are required.', 'error');
      return;
    }

    setIsLoading(true);
    const updated = {
      ...facultyData,
      full_name: editedProfile.full_name.trim(),
      name: editedProfile.full_name.trim(),
      email: editedProfile.email.trim(),
      phone: editedProfile.phone.trim(),
      department: editedProfile.department,
      updated_at: new Date().toISOString(),
    };

    try {
      if (apiService?.updateFacultyProfile && token) {
        const res = await apiService.updateFacultyProfile(token, editedProfile);
        if (res && res.success === false) {
          showMessage?.(res.message || 'Failed to update profile.', 'error');
          return;
        }
      }
      setFacultyData(updated);
      setIsEditing(false);
      showMessage?.('Profile updated successfully.');
    } catch {
      // Backend stub not connected yet — apply locally so UI remains usable
      setFacultyData(updated);
      setIsEditing(false);
      showMessage?.('Profile updated locally (backend sync not connected yet).');
    } finally {
      setIsLoading(false);
    }
  };

  const fieldCls = 'w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-colors';
  const valueCls = 'px-3.5 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 font-medium min-h-[42px] flex items-center';

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="tm-card overflow-hidden">
        <div className="h-1.5 bg-blue-600" />
        <div className="p-6 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center text-xl font-extrabold tracking-tight shadow-xs shrink-0">
              {getInitials(displayName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">{displayName}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  Faculty
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-0.5">
                {facultyData.department || 'Department not set'}
                <span className="mx-2 text-slate-300">·</span>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                  <Lock className="w-3 h-3 text-slate-400" />
                  Faculty ID: {facultyId}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button type="button" onClick={startEdit} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-sm transition-colors">
                <Edit3 className="w-3.5 h-3.5" /> Edit Profile
              </button>
            ) : (
              <>
                <button type="button" onClick={handleCancel} disabled={isLoading} className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 disabled:opacity-50">
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
                <button type="button" onClick={handleSave} disabled={isLoading} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 shadow-sm disabled:opacity-50">
                  <Save className="w-3.5 h-3.5" /> {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Personal & Account Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Personal Information */}
        <div className="tm-card p-6 lg:col-span-3">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Personal Information</h3>
                <p className="text-xs text-slate-500">Your contact and department details.</p>
              </div>
            </div>
            {isEditing && <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">Editing</span>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" /> Full Name <span className="text-rose-500">*</span>
              </label>
              {isEditing ? (
                <input type="text" value={editedProfile.full_name} onChange={(e) => setEditedProfile((p) => ({ ...p, full_name: e.target.value }))} className={fieldCls} placeholder="Enter your full name" />
              ) : (
                <div className={valueCls}>{displayName}</div>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address <span className="text-rose-500">*</span>
              </label>
              {isEditing ? (
                <input type="email" value={editedProfile.email} onChange={(e) => setEditedProfile((p) => ({ ...p, email: e.target.value }))} className={fieldCls} placeholder="Enter your email" />
              ) : (
                <div className={valueCls}>{facultyData.email || 'Not specified'}</div>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone Number
              </label>
              {isEditing ? (
                <input type="tel" value={editedProfile.phone} onChange={(e) => setEditedProfile((p) => ({ ...p, phone: e.target.value }))} className={fieldCls} placeholder="10-digit phone number" />
              ) : (
                <div className={valueCls}>{facultyData.phone || <span className="text-slate-400 font-normal">Not specified</span>}</div>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-slate-400" /> Department
              </label>
              {isEditing ? (
                <select value={editedProfile.department} onChange={(e) => setEditedProfile((p) => ({ ...p, department: e.target.value }))} className={fieldCls}>
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
                </select>
              ) : (
                <div className={valueCls}>{facultyData.department || <span className="text-slate-400 font-normal">Not specified</span>}</div>
              )}
            </div>
          </div>
        </div>

        {/* Account Information (Fixed / Read-only) */}
        <div className="tm-card p-6 lg:col-span-2">
          <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Account Information</h3>
              <p className="text-xs text-slate-500">System-assigned identifiers.</p>
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Faculty ID</p>
                <p className="text-sm font-bold font-mono text-slate-900 mt-0.5">{facultyId}</p>
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white border border-slate-200 text-slate-500">
                <Lock className="w-3 h-3" /> Fixed
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Account Role</p>
                <p className="text-sm font-bold text-slate-900 mt-0.5 capitalize">{facultyData.role || 'Faculty'}</p>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 border border-emerald-200 text-emerald-700">
                Active
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Created
                </p>
                <p className="text-xs font-semibold text-slate-800 mt-1">{formatDate(facultyData.created_at || facultyData.createdAt)}</p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Updated
                </p>
                <p className="text-xs font-semibold text-slate-800 mt-1">{formatDate(facultyData.updated_at || facultyData.updatedAt)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
