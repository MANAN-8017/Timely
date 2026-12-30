import React, { useEffect, useMemo, useState } from 'react';
import { User, Calendar, MessageSquare, AlertCircle, CheckCircle2, Send, LogOut, ShieldCheck } from 'lucide-react';
import Profile from './Profile.jsx';
import Announcements from './Announcements.jsx';
import TimetableGrid from '../../components/TimetableGrid.jsx';
import FacultyConstraintForm from '../../components/faculty/FacultyConstraintForm.jsx';
import { API_BASE_URL } from '../../services/api.js';
import { REQUEST_STATUS_META } from '../../utils/timetableSolver.js';
import { loadPublishedTimetable, subscribePublishedTimetable, matchTeacherForUser, loadTeacherRequests, addTeacherRequest, removeTeacherRequest, subscribeTeacherRequests } from '../../utils/timetableStore.js';

const apiService = {
  getFacultyProfile: async (token) => {
    const response = await fetch(`${API_BASE_URL}/faculty/profile`, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
  updateFacultyProfile: async (token, profileData) => {
    const response = await fetch(`${API_BASE_URL}/faculty/profile`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
  getAnnouncements: async (token) => {
    const response = await fetch(`${API_BASE_URL}/announcements`, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
  getFacultyAnnouncements: async (token) => {
    const response = await fetch(`${API_BASE_URL}/faculty/announcements`, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
  createAnnouncement: async (token, data) => {
    const response = await fetch(`${API_BASE_URL}/faculty/announcements`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
  updateAnnouncement: async (token, id, data) => {
    const response = await fetch(`${API_BASE_URL}/faculty/announcements/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
  deleteAnnouncement: async (token, id) => {
    const response = await fetch(`${API_BASE_URL}/faculty/announcements/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  },
};

const FacultyDashboard = ({ user, token, onLogout }) => {
  const [activeTab, setActiveTab] = useState('timetable');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [facultyData, setFacultyData] = useState(() => ({
    full_name: user?.name || user?.full_name || user?.email || 'Faculty',
    name: user?.name || user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    department: user?.department || '',
    role: user?.role || 'faculty',
    faculty_id: user?.facultyId || user?.faculty_id || '',
    facultyId: user?.facultyId || user?.faculty_id || '',
    teacherId: user?.facultyId || user?.teacherId || '',
    created_at: user?.createdAt || '',
    updated_at: user?.updatedAt || '',
  }));
  const [announcements, setAnnouncements] = useState([]);
  const [myAnnouncements, setMyAnnouncements] = useState([]);
  const [published, setPublished] = useState(() => loadPublishedTimetable());
  const [allRequests, setAllRequests] = useState(() => loadTeacherRequests());

  useEffect(() => subscribePublishedTimetable((data) => setPublished(data)), []);
  useEffect(() => subscribeTeacherRequests((list) => setAllRequests(list)), []);

  useEffect(() => {
    let active = true;
    const loadOptionalBackendData = async () => {
      if (!token) return;
      try {
        const res = await apiService.getFacultyProfile(token);
        if (active && res?.success && res.data) setFacultyData(res.data);
      } catch {
        // Stub backend route not wired yet; keep using authenticated user profile
      }
      try {
        const res = await apiService.getAnnouncements(token);
        if (active && res?.success && Array.isArray(res.data)) setAnnouncements(res.data);
      } catch {
        // Optional
      }
      try {
        const res = await apiService.getFacultyAnnouncements(token);
        if (active && res?.success && Array.isArray(res.data)) setMyAnnouncements(res.data);
      } catch {
        // Optional
      }
    };
    loadOptionalBackendData();
    return () => {
      active = false;
    };
  }, [token]);

  const effectiveUser = useMemo(
    () => ({ ...user, ...facultyData, name: user?.name || facultyData?.full_name || facultyData?.name }),
    [user, facultyData]
  );

  // Strictly match ONLY the logged-in professor's own timetable view
  const matched = useMemo(() => matchTeacherForUser(published, effectiveUser), [published, effectiveUser]);

  const mySubmittedRequests = useMemo(() => {
    const idTarget = matched?.teacherId?.toLowerCase();
    const nameTarget = (effectiveUser.name || '').toLowerCase();
    return allRequests.filter((r) => {
      const rt = String(r.teacher || '').toLowerCase();
      const rn = String(r.teacherName || '').toLowerCase();
      return (idTarget && rt === idTarget) || (nameTarget && rn === nameTarget) || (nameTarget && rt === nameTarget);
    });
  }, [allRequests, matched, effectiveUser.name]);

  const teachingStats = useMemo(() => {
    if (!matched?.view?.grid) return { periods: 0, daysActive: 0 };
    let periodsCount = 0;
    let daysActive = 0;
    matched.view.grid.forEach((dayCol) => {
      let hasAny = false;
      dayCol.forEach((cell) => {
        if (Array.isArray(cell) && cell.length > 0) {
          hasAny = true;
          periodsCount += cell.length;
        }
      });
      if (hasAny) daysActive++;
    });
    return { periods: periodsCount, daysActive };
  }, [matched]);

  const showMessage = (message, type = 'success') => {
    if (type === 'success') {
      setSuccess(message);
      setTimeout(() => setSuccess(''), 3500);
    } else {
      setError(message);
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleSubmitConstraint = (reqObj) => {
    addTeacherRequest(reqObj);
    showMessage('Constraint request submitted to Admin.');
  };

  const handleDeleteConstraint = (id) => {
    removeTeacherRequest(id);
    showMessage('Constraint request withdrawn.');
  };

  const displayName = effectiveUser.name || effectiveUser.email || 'Faculty';

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-between items-center gap-3 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/25">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-slate-900 tracking-tight leading-tight">Timely Faculty</h1>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <span>{displayName}</span>
                  {matched && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                      <ShieldCheck className="w-3 h-3" />
                      {matched.teacherName} ({matched.teacherId})
                    </span>
                  )}
                </p>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-2">
              <div className="tm-segmented flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('timetable')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === 'timetable'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  My Timetable
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('requests')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === 'requests'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  Constraints
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === 'profile'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  Profile
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('announcements')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === 'announcements'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Announcements
                </button>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 rounded-xl hover:bg-rose-100"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </nav>
          </div>
        </div>
      </header>

      {success && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 text-sm text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {success}
          </div>
        </div>
      )}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5 text-sm text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'timetable' && (
          <div className="space-y-5">
            {!published ? (
              <div className="bg-white rounded-xl border border-slate-200 p-10 text-center shadow-sm">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h2 className="text-base font-semibold text-slate-900 mb-1">No Timetable Published Yet</h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto mb-4">
                  Your administrator has not published a timetable yet. You can submit your preferred slot constraints in the meantime.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('requests')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Constraint Request
                </button>
              </div>
            ) : !matched ? (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center">
                <AlertCircle className="w-10 h-10 text-amber-600 mx-auto mb-3" />
                <h2 className="text-base font-semibold text-amber-900 mb-1">
                  No Schedule Found for Your Account
                </h2>
                <p className="text-sm text-amber-800 max-w-lg mx-auto">
                  A timetable (<strong>{published.label}</strong>, sig <code className="font-mono bg-amber-100 px-1 rounded">{published.signature}</code>) is published, but no teacher entry matches your account (<strong>{displayName}</strong>). For privacy, other professors&apos; timetables are hidden.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="tm-card p-4 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Teacher</p>
                      <p className="text-sm font-bold text-slate-900 truncate">{matched.teacherName}</p>
                      <p className="text-[10px] font-mono text-slate-400">{matched.teacherId}</p>
                    </div>
                  </div>
                  <div className="tm-card p-4 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Periods / Wk</p>
                      <p className="text-2xl font-extrabold text-slate-900 tm-tabular leading-tight">{teachingStats.periods}</p>
                    </div>
                  </div>
                  <div className="tm-card p-4 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                      <Send className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Active Days</p>
                      <p className="text-2xl font-extrabold text-slate-900 tm-tabular leading-tight">{teachingStats.daysActive}</p>
                    </div>
                  </div>
                  <div className="tm-card p-4 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Version</p>
                      <p className="text-sm font-bold text-emerald-700 truncate">{published.label}</p>
                      <p className="text-[10px] font-mono text-slate-400">sig: {published.signature}</p>
                    </div>
                  </div>
                </div>

                <TimetableGrid
                  view={matched.view}
                  title={`My Teaching Timetable — ${matched.teacherName}`}
                  subtitle="Showing only your assigned lectures, tutorials, and lab batches."
                  filenamePrefix={`faculty_${matched.teacherId}`}
                />

                {matched.requestOutcomes.length > 0 && (
                  <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      Your Constraint Outcomes
                    </h3>
                    <div className="space-y-2">
                      {matched.requestOutcomes.map((out, idx) => {
                        const statusMeta = REQUEST_STATUS_META[out.status] || {
                          label: out.status,
                          className: 'bg-slate-100 text-slate-700 border-slate-200',
                        };
                        return (
                          <div key={out.id || idx} className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-50 rounded-lg px-3 py-2 border border-slate-100">
                            <div>
                              <code className="font-mono text-indigo-700 font-semibold">{out.type}</code>
                              {out.reason && <span className="text-slate-600 ml-2">{out.reason}</span>}
                            </div>
                            <span className={`px-2 py-0.5 rounded-full border font-medium ${statusMeta.className}`}>
                              {statusMeta.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === 'requests' && (
          <FacultyConstraintForm
            teacherId={matched?.teacherId || effectiveUser.teacherId || ''}
            teacherName={matched?.teacherName || displayName}
            published={published}
            mySubmittedRequests={mySubmittedRequests}
            myOutcomes={matched?.requestOutcomes || []}
            onSubmitRequest={handleSubmitConstraint}
            onDeleteRequest={handleDeleteConstraint}
          />
        )}

        {activeTab === 'profile' && (
          <Profile
            facultyData={facultyData}
            setFacultyData={setFacultyData}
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
      </main>
    </div>
  );
};

export default FacultyDashboard;
