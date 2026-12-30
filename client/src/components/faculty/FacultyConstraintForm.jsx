import React, { useState } from 'react';
import { Send, Trash2, CheckCircle2, Info } from 'lucide-react';
import { CONSTRAINT_TYPES, HARDNESS_OPTIONS, DAYS_OF_WEEK, REQUEST_STATUS_META } from '../../utils/timetableSolver.js';

export function FacultyConstraintForm({ teacherId, teacherName, published, mySubmittedRequests = [], myOutcomes = [], onSubmitRequest, onDeleteRequest }) {
  const days = published?.input?.timeGrid?.days || DAYS_OF_WEEK.slice(0, 6);
  const periods = (published?.input?.timeGrid?.periods || []).filter((p) => !p.isBreak);
  const myCourses = (published?.input?.courses || []).filter((c) =>
    Array.isArray(c.teachers) && teacherId ? c.teachers.includes(teacherId) : false
  );

  const [form, setForm] = useState({
    type: 'FIRST_PERIOD',
    hardness: 'HARD',
    priority: 1,
    scopeCourse: '',
    days: [],
    periods: [],
    slotsText: '',
    value: 3,
    unit: 'sessions',
    note: '',
  });
  const [feedback, setFeedback] = useState(null);

  const meta = CONSTRAINT_TYPES.find((c) => c.value === form.type);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback(null);

    if (['ONLY_SLOTS', 'AVOID_SLOTS'].includes(form.type) && !form.slotsText.trim()) {
      setFeedback({ type: 'error', message: 'Please enter at least one slot (e.g. MON:P1, WED:P2).' });
      return;
    }
    if (['ONLY_DAYS', 'AVOID_DAYS'].includes(form.type) && form.days.length === 0) {
      setFeedback({ type: 'error', message: 'Select at least one day.' });
      return;
    }
    if (['ONLY_PERIODS', 'AVOID_PERIODS'].includes(form.type) && form.periods.length === 0) {
      setFeedback({ type: 'error', message: 'Select at least one period.' });
      return;
    }

    const reqObj = {
      id: `tr-${teacherId || 'faculty'}-${Date.now()}`,
      teacher: teacherId || teacherName,
      teacherName: teacherName || teacherId,
      type: form.type,
      hardness: form.type === 'COMPACT_DAYS' ? 'SOFT' : form.hardness,
      priority: Number(form.priority) || 1,
      createdAt: new Date().toISOString(),
      ...(form.note.trim() ? { note: form.note.trim() } : {}),
    };

    if (form.scopeCourse) {
      reqObj.scope = { course: form.scopeCourse };
    }
    if (['ONLY_DAYS', 'AVOID_DAYS'].includes(form.type)) {
      reqObj.days = [...form.days];
    }
    if (['ONLY_PERIODS', 'AVOID_PERIODS'].includes(form.type)) {
      reqObj.periods = [...form.periods];
      if (form.days.length) reqObj.days = [...form.days];
    }
    if (['ONLY_SLOTS', 'AVOID_SLOTS'].includes(form.type)) {
      reqObj.slots = form.slotsText
        .split(',')
        .map((pair) => pair.trim())
        .filter(Boolean)
        .map((pair) => {
          const [day, period] = pair.split(':').map((x) => x.trim().toUpperCase());
          return day && period ? { day, period } : null;
        })
        .filter(Boolean);
    }
    if (['MAX_PER_DAY', 'MAX_CONSECUTIVE'].includes(form.type)) {
      reqObj.value = Number(form.value) || 1;
      if (form.type === 'MAX_PER_DAY') reqObj.unit = form.unit;
    }

    onSubmitRequest(reqObj);
    setFeedback({
      type: 'success',
      message: 'Constraint request sent to Admin. It will appear in the Admin Timetable Generator inbox.',
    });
    setForm((prev) => ({ ...prev, days: [], periods: [], slotsText: '', note: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Submission Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900 mb-1">
          Submit Timetable Constraint Request
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Submitting as <strong>{teacherName || 'Faculty'}</strong>
          {teacherId ? <span className="font-mono ml-1">({teacherId})</span> : null}. Requests use the exact solver enums and are reviewed in the Admin Dashboard.
        </p>

        {feedback && (
          <div
            className={`mb-4 rounded-lg px-3.5 py-2.5 text-xs border flex items-center gap-2 ${
              feedback.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <Info className="w-4 h-4 shrink-0" />}
            <span>{feedback.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Constraint Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {CONSTRAINT_TYPES.map((ct) => (
                  <option key={ct.value} value={ct.value}>
                    {ct.label} ({ct.value})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Hardness</label>
              <select
                value={form.type === 'COMPACT_DAYS' ? 'SOFT' : form.hardness}
                disabled={form.type === 'COMPACT_DAYS'}
                onChange={(e) => setForm({ ...form, hardness: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100"
              >
                {HARDNESS_OPTIONS.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Course Scope (optional)</label>
              <select
                value={form.scopeCourse}
                onChange={(e) => setForm({ ...form, scopeCourse: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option value="">All my courses</option>
                {myCourses.map((c) => (
                  <option key={c.id} value={c.id}>{c.id}</option>
                ))}
              </select>
            </div>
          </div>

          {meta?.description && (
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
              {meta.description}
            </p>
          )}

          {(meta?.requires === 'days' || meta?.requires === 'periods') && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="text-xs font-medium text-slate-600 mr-1">Days:</span>
                {days.map((d) => {
                  const on = form.days.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          days: on ? p.days.filter((x) => x !== d) : [...p.days, d],
                        }))
                      }
                      className={`px-2.5 py-1 rounded-md text-xs border ${
                        on ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              {meta?.requires === 'periods' && (
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-xs font-medium text-slate-600 mr-1">Periods:</span>
                  {(periods.length ? periods : [{ id: 'P1' }, { id: 'P2' }, { id: 'P3' }, { id: 'P4' }, { id: 'P5' }, { id: 'P6' }, { id: 'P7' }]).map((pr) => {
                    const on = form.periods.includes(pr.id);
                    return (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            periods: on ? p.periods.filter((x) => x !== pr.id) : [...p.periods, pr.id],
                          }))
                        }
                        className={`px-2.5 py-1 rounded-md text-xs border ${
                          on ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {pr.id}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {meta?.requires === 'slots' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Specific Slots (DAY:PERIOD comma-separated)
              </label>
              <input
                type="text"
                placeholder="e.g. MON:P1, WED:P2, FRI:P4"
                value={form.slotsText}
                onChange={(e) => setForm({ ...form, slotsText: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          )}

          {meta?.requires === 'value' && (
            <div className="flex items-center gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Limit Value</label>
                <input
                  type="number"
                  min="1"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-28"
                />
              </div>
              {form.type === 'MAX_PER_DAY' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Unit</label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="sessions">sessions</option>
                    <option value="periods">periods</option>
                  </select>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Note / Reason (optional)</label>
            <input
              type="text"
              placeholder="Explain why you need this slot preference..."
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Send className="w-4 h-4" />
            Send Constraint to Admin
          </button>
        </form>
      </div>

      {/* Outcomes from Currently Published Timetable */}
      {myOutcomes.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
            <h3 className="text-sm font-semibold text-slate-900">Your Outcomes in Published Timetable</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {myOutcomes.map((out, idx) => {
              const statusMeta = REQUEST_STATUS_META[out.status] || {
                label: out.status || 'Unknown',
                className: 'bg-slate-100 text-slate-700 border-slate-200',
              };
              return (
                <div key={out.id || idx} className="p-4 flex flex-wrap items-start justify-between gap-2 text-xs">
                  <div>
                    <code className="bg-indigo-50 text-indigo-800 px-1.5 py-0.5 rounded font-mono">{out.type}</code>
                    <span className="ml-2 text-slate-500">{out.hardness}</span>
                    {Array.isArray(out.granted) && out.granted.length > 0 && (
                      <span className="ml-2 text-emerald-700 font-medium">
                        Granted: {out.granted.join(', ')}
                      </span>
                    )}
                    {out.reason && <p className="text-slate-600 mt-1">{out.reason}</p>}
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

      {/* Pending / Submitted Requests Sent to Admin */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Your Submitted Requests ({mySubmittedRequests.length})</h3>
        </div>
        {mySubmittedRequests.length === 0 ? (
          <p className="p-5 text-xs text-slate-500 text-center">You haven&apos;t sent any constraint requests yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {mySubmittedRequests.map((r) => (
              <div key={r.id} className="p-4 flex items-center justify-between gap-2 text-xs">
                <div>
                  <code className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded font-mono">{r.type}</code>
                  <span className={`ml-2 px-1.5 py-0.5 rounded font-medium ${r.hardness === 'SOFT' ? 'bg-sky-100 text-sky-800' : 'bg-rose-100 text-rose-800'}`}>
                    {r.hardness}
                  </span>
                  {r.note && <p className="text-slate-500 mt-1">{r.note}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteRequest(r.id)}
                  className="text-slate-400 hover:text-rose-600 p-1"
                  title="Withdraw request"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default FacultyConstraintForm;
