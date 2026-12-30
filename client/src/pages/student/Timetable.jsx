import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, AlertCircle, ShieldCheck } from 'lucide-react';
import TimetableGrid from '../../components/TimetableGrid.jsx';
import { loadPublishedTimetable, subscribePublishedTimetable, matchStudentBatchForUser } from '../../utils/timetableStore.js';

const Timetable = ({ user }) => {
  const [published, setPublished] = useState(() => loadPublishedTimetable());

  useEffect(() => subscribePublishedTimetable((data) => setPublished(data)), []);

  // Strictly match ONLY the logged-in student's own batch (never expose other batches/divisions)
  const matched = useMemo(() => matchStudentBatchForUser(published, user), [published, user]);

  const weeklyStats = useMemo(() => {
    if (!matched?.view?.grid) return { periods: 0, daysActive: 0 };
    let periods = 0;
    let daysActive = 0;
    matched.view.grid.forEach((dayCol) => {
      let hasAny = false;
      dayCol.forEach((cell) => {
        if (Array.isArray(cell) && cell.length > 0) {
          hasAny = true;
          periods += cell.length;
        }
      });
      if (hasAny) daysActive++;
    });
    return { periods, daysActive };
  }, [matched]);

  if (!user) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
        <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-2" />
        <h3 className="text-base font-semibold text-slate-900">Sign In Required</h3>
        <p className="text-sm text-slate-500 mt-1">Please sign in to view your batch timetable.</p>
      </div>
    );
  }

  if (!published) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center shadow-sm">
        <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-900 mb-1">No Timetable Published Yet</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Your administrator has not published a timetable yet. Once published, your batch&apos;s schedule will appear here automatically.
        </p>
      </div>
    );
  }

  if (!matched) {
    const profile = user.studentProfile || {};
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center">
        <AlertCircle className="w-10 h-10 text-amber-600 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-amber-900 mb-1">
          No Timetable Assigned to Your Batch
        </h3>
        <p className="text-sm text-amber-800 max-w-lg mx-auto">
          A timetable (<strong>{published.label}</strong>, sig{' '}
          <code className="font-mono bg-amber-100 px-1 rounded">{published.signature}</code>) is live, but no batch view matches your account (
          <strong>{user.batchId || profile.batchId || profile.batch || user.email || user.name || 'student'}</strong>
          ). For privacy, other batches&apos; timetables are hidden.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="tm-card p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Your Batch</p>
            <p className="text-sm font-bold text-slate-900 truncate">{matched.batchLabel}</p>
            <p className="text-[10px] font-mono text-slate-400">{matched.batchId}</p>
          </div>
        </div>
        <div className="tm-card p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Classes / Wk</p>
            <p className="text-2xl font-extrabold text-slate-900 tm-tabular leading-tight">{weeklyStats.periods}</p>
          </div>
        </div>
        <div className="tm-card p-4 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Active Days</p>
            <p className="text-2xl font-extrabold text-slate-900 tm-tabular leading-tight">{weeklyStats.daysActive}</p>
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
        title={`Batch Timetable — ${matched.batchLabel}`}
        subtitle="Showing only lectures, tutorials, and labs scheduled for your batch."
        filenamePrefix={`student_${matched.batchId}`}
      />
    </div>
  );
};

export default Timetable;
