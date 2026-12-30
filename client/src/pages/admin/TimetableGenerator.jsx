import React, { useEffect, useState } from 'react';
import { Calendar, Clock, Users, Building2, BookOpen, Layers, Pin, MessageSquareWarning, Play, Loader2, Upload, Download, Trash2, Sparkles, Plus, X, AlertCircle, CheckCircle2, Settings2, FileJson, FlaskConical } from 'lucide-react';
import { DAYS_OF_WEEK, SESSION_KINDS, HARDNESS_OPTIONS, ROOM_TYPES, CONSTRAINT_TYPES, createEmptyInput, createSampleInput, cleanSolverInput, validateSolverInput } from '../../utils/timetableSolver.js';
import API from '../../services/api.js';

const DEFAULT_DEPARTMENTS = ['Computer Engineering', 'Computer Science', 'Information Technology', 'Electronics', 'Mechanical', 'Civil', 'Electrical'];

const SECTION_TABS = [
  { id: 'timeGrid', label: 'Time Grid', icon: Clock },
  { id: 'divisions', label: 'Divisions & Batches', icon: Layers },
  { id: 'rooms', label: 'Rooms & Labs', icon: Building2 },
  { id: 'teachers', label: 'Teachers', icon: Users },
  { id: 'courses', label: 'Subjects & Courses', icon: BookOpen },
  { id: 'requests', label: 'Requests & Pins', icon: MessageSquareWarning },
  { id: 'json', label: 'JSON / Settings', icon: Settings2 },
];

const TimetableGenerator = ({
  solverInput,
  setSolverInput,
  endpointUrl,
  setEndpointUrl,
  isGenerating,
  errorMessage,
  statusMessage,
  onGenerate,
  onImportResult,
  onPreviewSample,
  facultyInbox = [],
  onDismissFacultyRequest,
}) => {
  const [section, setSection] = useState('timeGrid');
  const [validationIssues, setValidationIssues] = useState([]);
  const [rawJsonText, setRawJsonText] = useState('');
  const [resultJsonText, setResultJsonText] = useState('');
  const [jsonFeedback, setJsonFeedback] = useState(null);
  const [forceRegenerate, setForceRegenerate] = useState(false);

  // Draft forms
  const [newPeriod, setNewPeriod] = useState({ id: '', label: '', isBreak: false });
  const [newBlocked, setNewBlocked] = useState({ day: 'SAT', periods: [] });
  const [newDivision, setNewDivision] = useState({
    id: '',
    branch: 'CE',
    semester: 6,
    name: '',
    strength: 60,
    homeRoom: '',
    batchNames: 'B1, B2, B3, B4',
  });
  const [newRoom, setNewRoom] = useState({ id: '', type: 'CLASSROOM', capacity: 60, maxConcurrent: 1 });
  const [newTeacher, setNewTeacher] = useState({ id: '', name: '', department: '', maxPerDay: 5, maxPerWeek: 20, maxConsecutive: 3 });
  const [departments, setDepartments] = useState(DEFAULT_DEPARTMENTS);
  const [deptFaculty, setDeptFaculty] = useState([]);
  const [loadingDeptFaculty, setLoadingDeptFaculty] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || section !== 'teachers') return;
    fetch(`${API.faculty}/departments`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && Array.isArray(res.data) && res.data.length) {
          setDepartments([...new Set([...res.data, ...DEFAULT_DEPARTMENTS])]);
        }
      })
      .catch(() => {});
  }, [section]);

  const handleTeacherDepartmentChange = (dept) => {
    setNewTeacher((prev) => ({ ...prev, department: dept, id: '', name: '' }));
    if (!dept) {
      setDeptFaculty([]);
      return;
    }
    const token = localStorage.getItem('token');
    setLoadingDeptFaculty(true);
    fetch(`${API.faculty}/by-department?department=${encodeURIComponent(dept)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => setDeptFaculty(res?.success && Array.isArray(res.data) ? res.data : []))
      .catch(() => setDeptFaculty([]))
      .finally(() => setLoadingDeptFaculty(false));
  };

  const pendingDeptFaculty = deptFaculty.filter(
    (f) => !teachers.some((t) => t.id === (f.facultyId || f.faculty_id))
  );
  const [newSubject, setNewSubject] = useState({ id: '', name: '' });
  const [newCourse, setNewCourse] = useState({
    id: '',
    subject: '',
    kind: 'LECTURE',
    audience: [],
    teachers: [],
    sessionsPerWeek: 3,
    duration: 1,
    roomType: '',
    maxPerDay: 2,
  });
  const [newPin, setNewPin] = useState({ course: '', index: 0, day: 'MON', period: 'P1' });
  const [newRequest, setNewRequest] = useState({
    id: '',
    teacher: '',
    type: 'FIRST_PERIOD',
    hardness: 'HARD',
    priority: 1,
    weight: 40,
    scopeDivision: '',
    scopeCourse: '',
    days: [],
    periods: [],
    slotsText: '',
    value: 3,
    unit: 'sessions',
    note: '',
  });

  const input = solverInput || createEmptyInput();
  const days = input.timeGrid?.days || [];
  const periods = input.timeGrid?.periods || [];
  const teachablePeriods = periods.filter((p) => !p.isBreak);
  const divisions = input.divisions || [];
  const rooms = input.rooms || [];
  const teachers = input.teachers || [];
  const subjects = input.subjects || [];
  const courses = input.courses || [];
  const pins = input.pins || [];
  const requests = input.requests || [];

  const allAudienceOptions = divisions.flatMap((d) => [
    { id: d.id, label: `${d.id} (Whole Div)` },
    ...(d.batches || []).map((b) => ({ id: b.id, label: `${b.id} (Batch ${b.name})` })),
  ]);

  const updateInput = (updater) => {
    setSolverInput((prev) => {
      const base = prev || createEmptyInput();
      return updater(base);
    });
    setValidationIssues([]);
  };

  const handleLoadSample = () => {
    const sample = createSampleInput();
    setSolverInput(sample);
    setRawJsonText(JSON.stringify(sample, null, 2));
    setValidationIssues([]);
    setJsonFeedback({ type: 'success', message: 'Loaded CE Semester 6 sample dataset (with 2 contested FIRST_PERIOD requests).' });
  };

  const handleClearAll = () => {
    const empty = createEmptyInput();
    setSolverInput(empty);
    setRawJsonText('');
    setValidationIssues([]);
    setJsonFeedback({ type: 'info', message: 'Cleared all dataset fields.' });
  };

  const handleRunGenerate = () => {
    const cleaned = cleanSolverInput(input);
    const check = validateSolverInput(cleaned);
    if (!check.ok) {
      setValidationIssues(check.issues);
      return;
    }
    setValidationIssues([]);
    onGenerate(cleaned, { force: forceRegenerate });
  };

  const handleDownloadInputJson = () => {
    const cleaned = cleanSolverInput(input);
    const blob = new Blob([JSON.stringify(cleaned, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timetable-solver-input.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleApplyInputJson = () => {
    try {
      const parsed = JSON.parse(rawJsonText);
      const check = validateSolverInput(parsed);
      setSolverInput(parsed);
      setValidationIssues(check.ok ? [] : check.issues);
      setJsonFeedback({
        type: check.ok ? 'success' : 'warning',
        message: check.ok
          ? 'Imported input JSON successfully and passed client-side validation.'
          : `Imported input JSON with ${check.issues.length} validation issue(s).`,
      });
    } catch (err) {
      setJsonFeedback({ type: 'error', message: `Invalid input JSON: ${err.message}` });
    }
  };

  const handleImportResultJson = () => {
    try {
      const parsed = JSON.parse(resultJsonText);
      onImportResult(parsed, cleanSolverInput(input));
      setJsonFeedback({ type: 'success', message: 'Imported solver result JSON — opening Timetables view.' });
    } catch (err) {
      setJsonFeedback({ type: 'error', message: `Invalid result JSON: ${err.message}` });
    }
  };

  // Toggle helpers
  const toggleDay = (day) => {
    updateInput((prev) => {
      const curr = prev.timeGrid.days || [];
      const next = curr.includes(day) ? curr.filter((d) => d !== day) : [...curr, day];
      return { ...prev, timeGrid: { ...prev.timeGrid, days: next } };
    });
  };

  const addPeriod = () => {
    if (!newPeriod.id.trim()) return;
    updateInput((prev) => ({
      ...prev,
      timeGrid: {
        ...prev.timeGrid,
        periods: [
          ...(prev.timeGrid.periods || []),
          { id: newPeriod.id.trim(), label: newPeriod.label.trim() || newPeriod.id.trim(), isBreak: newPeriod.isBreak },
        ],
      },
    }));
    setNewPeriod({ id: '', label: '', isBreak: false });
  };

  const removePeriod = (id) => {
    updateInput((prev) => ({
      ...prev,
      timeGrid: {
        ...prev.timeGrid,
        periods: (prev.timeGrid.periods || []).filter((p) => p.id !== id),
      },
    }));
  };

  const addBlocked = () => {
    if (!newBlocked.day || newBlocked.periods.length === 0) return;
    updateInput((prev) => ({
      ...prev,
      timeGrid: {
        ...prev.timeGrid,
        blocked: [...(prev.timeGrid.blocked || []), { day: newBlocked.day, periods: [...newBlocked.periods] }],
      },
    }));
    setNewBlocked({ day: days[0] || 'MON', periods: [] });
  };

  const addDivision = () => {
    if (!newDivision.id.trim() || !newDivision.name.trim()) return;
    const divId = newDivision.id.trim();
    const batchList = newDivision.batchNames
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((bn) => ({
        id: `${divId}-${bn}`,
        name: bn,
        strength: Math.max(1, Math.floor((Number(newDivision.strength) || 60) / Math.max(1, newDivision.batchNames.split(',').filter((x) => x.trim()).length))),
      }));

    updateInput((prev) => ({
      ...prev,
      divisions: [
        ...(prev.divisions || []),
        {
          id: divId,
          branch: newDivision.branch.trim(),
          semester: Number(newDivision.semester) || newDivision.semester,
          name: newDivision.name.trim(),
          strength: Number(newDivision.strength) || 60,
          ...(newDivision.homeRoom ? { homeRoom: newDivision.homeRoom } : {}),
          ...(batchList.length ? { batches: batchList } : {}),
        },
      ],
    }));
    setNewDivision({ id: '', branch: 'CE', semester: 6, name: '', strength: 60, homeRoom: '', batchNames: 'B1, B2, B3, B4' });
  };

  const addRoom = () => {
    if (!newRoom.id.trim()) return;
    updateInput((prev) => ({
      ...prev,
      rooms: [
        ...(prev.rooms || []),
        {
          id: newRoom.id.trim(),
          type: newRoom.type,
          capacity: Number(newRoom.capacity) || 40,
          maxConcurrent: Number(newRoom.maxConcurrent) || (newRoom.type === 'LAB' ? 2 : 1),
        },
      ],
    }));
    setNewRoom({ id: '', type: 'CLASSROOM', capacity: 60, maxConcurrent: 1 });
  };

  const addTeacher = () => {
    if (!newTeacher.id.trim()) return;
    updateInput((prev) => ({
      ...prev,
      teachers: [
        ...(prev.teachers || []),
        {
          id: newTeacher.id.trim(),
          name: newTeacher.name.trim() || newTeacher.id.trim(),
          ...(newTeacher.department ? { department: newTeacher.department } : {}),
          maxPerDay: Number(newTeacher.maxPerDay) || 5,
          maxPerWeek: Number(newTeacher.maxPerWeek) || 20,
          maxConsecutive: Number(newTeacher.maxConsecutive) || 3,
          unavailable: [],
        },
      ],
    }));
    setNewTeacher((prev) => ({ ...prev, id: '', name: '', maxPerDay: 5, maxPerWeek: 20, maxConsecutive: 3 }));
  };

  const addSubject = () => {
    if (!newSubject.id.trim()) return;
    updateInput((prev) => ({
      ...prev,
      subjects: [...(prev.subjects || []), { id: newSubject.id.trim(), name: newSubject.name.trim() || newSubject.id.trim() }],
    }));
    setNewSubject({ id: '', name: '' });
  };

  const addCourse = () => {
    if (!newCourse.id.trim() || newCourse.audience.length === 0 || newCourse.teachers.length === 0) return;
    updateInput((prev) => ({
      ...prev,
      courses: [
        ...(prev.courses || []),
        {
          id: newCourse.id.trim(),
          ...(newCourse.subject ? { subject: newCourse.subject } : {}),
          kind: newCourse.kind,
          audience: [...newCourse.audience],
          teachers: [...newCourse.teachers],
          sessionsPerWeek: Number(newCourse.sessionsPerWeek) || 1,
          duration: Number(newCourse.duration) || 1,
          ...(newCourse.roomType ? { roomType: newCourse.roomType } : {}),
          ...(newCourse.maxPerDay !== '' ? { maxPerDay: Number(newCourse.maxPerDay) } : {}),
        },
      ],
    }));
    setNewCourse({
      id: '',
      subject: '',
      kind: 'LECTURE',
      audience: [],
      teachers: [],
      sessionsPerWeek: 3,
      duration: 1,
      roomType: '',
      maxPerDay: 2,
    });
  };

  const addPin = () => {
    if (!newPin.course || !newPin.day || !newPin.period) return;
    updateInput((prev) => ({
      ...prev,
      pins: [...(prev.pins || []), { ...newPin, index: Number(newPin.index) || 0 }],
    }));
    setNewPin({ course: '', index: 0, day: days[0] || 'MON', period: teachablePeriods[0]?.id || 'P1' });
  };

  const addRequest = () => {
    if (!newRequest.teacher || !newRequest.type) return;
    const reqObj = {
      id: newRequest.id.trim() || `req-${Date.now()}`,
      teacher: newRequest.teacher,
      type: newRequest.type,
      hardness: newRequest.hardness,
      priority: Number(newRequest.priority) || 1,
      createdAt: new Date().toISOString(),
      ...(newRequest.hardness === 'SOFT' ? { weight: Number(newRequest.weight) || 40 } : {}),
      ...(newRequest.note.trim() ? { note: newRequest.note.trim() } : {}),
    };

    const scope = {};
    if (newRequest.scopeDivision) scope.division = newRequest.scopeDivision;
    if (newRequest.scopeCourse) scope.course = newRequest.scopeCourse;
    if (Object.keys(scope).length) reqObj.scope = scope;

    if (['ONLY_DAYS', 'AVOID_DAYS'].includes(newRequest.type) && newRequest.days.length) {
      reqObj.days = [...newRequest.days];
    }
    if (['ONLY_PERIODS', 'AVOID_PERIODS'].includes(newRequest.type) && newRequest.periods.length) {
      reqObj.periods = [...newRequest.periods];
      if (newRequest.days.length) reqObj.days = [...newRequest.days];
    }
    if (['ONLY_SLOTS', 'AVOID_SLOTS'].includes(newRequest.type) && newRequest.slotsText.trim()) {
      reqObj.slots = newRequest.slotsText
        .split(',')
        .map((pair) => pair.trim())
        .filter(Boolean)
        .map((pair) => {
          const [day, period] = pair.split(':').map((x) => x.trim());
          return day && period ? { day, period } : null;
        })
        .filter(Boolean);
    }
    if (['MAX_PER_DAY', 'MAX_CONSECUTIVE'].includes(newRequest.type)) {
      reqObj.value = Number(newRequest.value) || 1;
      if (newRequest.type === 'MAX_PER_DAY') reqObj.unit = newRequest.unit;
    }

    updateInput((prev) => ({ ...prev, requests: [...(prev.requests || []), reqObj] }));
    setNewRequest({
      id: '',
      teacher: '',
      type: 'FIRST_PERIOD',
      hardness: 'HARD',
      priority: requests.length + 2,
      weight: 40,
      scopeDivision: '',
      scopeCourse: '',
      days: [],
      periods: [],
      slotsText: '',
      value: 3,
      unit: 'sessions',
      note: '',
    });
  };

  const selectedReqMeta = CONSTRAINT_TYPES.find((c) => c.value === newRequest.type);

  const totalWeeklySessions = courses.reduce((acc, c) => acc + (Number(c.sessionsPerWeek) || 0), 0);

  return (
    <div className="space-y-6">
      {/* Action Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              Timetable Solver Input & Constraints
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Prepare data matching the <code className="bg-slate-100 px-1 rounded">timetable-solver</code> schema. Generates up to 3 distinct timetable versions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Load Sample Dataset
            </button>
            {onPreviewSample && (
              <button
                type="button"
                onClick={onPreviewSample}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-amber-50 text-amber-800 border border-dashed border-amber-400 hover:bg-amber-100"
                title="Temporary: load 3 clash-free sample versions without calling the backend"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Preview Output (Temp)
              </button>
            )}
            <button
              type="button"
              onClick={handleDownloadInputJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Export Input
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleRunGenerate}
              disabled={isGenerating}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 shadow-sm"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {isGenerating ? 'Solving...' : 'Generate Timetables'}
            </button>
          </div>
        </div>

        {/* Live Dataset Summary Pills */}
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center">
          {[
            { label: 'Days', value: days.length },
            { label: 'Periods/Day', value: teachablePeriods.length },
            { label: 'Divisions', value: divisions.length },
            { label: 'Rooms/Labs', value: rooms.length },
            { label: 'Teachers', value: teachers.length },
            { label: 'Courses', value: courses.length },
            { label: 'Sessions / Reqs', value: `${totalWeeklySessions} / ${requests.length}` },
          ].map((stat) => (
            <div key={stat.label} className="bg-slate-50 rounded-lg py-2 px-2 border border-slate-100">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">{stat.label}</p>
              <p className="text-sm font-bold text-slate-800">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Alerts */}
        {errorMessage && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
        {statusMessage && !errorMessage && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
        {validationIssues.length > 0 && (
          <div className="mt-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900">
            <p className="font-semibold mb-1.5 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" />
              Fix {validationIssues.length} issue(s) before solving:
            </p>
            <ul className="list-disc list-inside space-y-0.5 text-xs">
              {validationIssues.map((iss, idx) => (
                <li key={idx}>
                  <code className="bg-amber-100 px-1 rounded">{iss.path || 'input'}</code>: {iss.message}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Section Navigation */}
      <div className="flex flex-wrap gap-1.5">
        {SECTION_TABS.map((t) => {
          const Icon = t.icon;
          const active = section === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
              {t.id === 'requests' && facultyInbox.length > 0 && (
                <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  active ? 'bg-amber-400 text-slate-900' : 'bg-amber-100 text-amber-800'
                }`}>
                  {facultyInbox.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Section Content */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        {/* TIME GRID */}
        {section === 'timeGrid' && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2">
                Dataset Name (optional)
              </label>
              <input
                type="text"
                value={input.meta?.name || ''}
                onChange={(e) => updateInput((p) => ({ ...p, meta: { ...p.meta, name: e.target.value } }))}
                placeholder="e.g. CE Semester 6 (Divisions A & B)"
                className="w-full max-w-md border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2">
                Working Days
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((d) => {
                  const selected = days.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDay(d)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        selected
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2">
                Periods & Breaks ({periods.length})
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {periods.map((p) => (
                  <div
                    key={p.id}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs ${
                      p.isBreak
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <span className="font-semibold">{p.id}</span>
                    {p.label && p.label !== p.id && <span className="text-slate-500">({p.label})</span>}
                    {p.isBreak && <span className="text-[10px] font-bold uppercase">BREAK</span>}
                    <button type="button" onClick={() => removePeriod(p.id)} className="text-slate-400 hover:text-rose-600">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="ID (e.g. P8)"
                  value={newPeriod.id}
                  onChange={(e) => setNewPeriod({ ...newPeriod, id: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-32"
                />
                <input
                  type="text"
                  placeholder="Label (e.g. Period 8)"
                  value={newPeriod.label}
                  onChange={(e) => setNewPeriod({ ...newPeriod, label: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm w-44"
                />
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={newPeriod.isBreak}
                    onChange={(e) => setNewPeriod({ ...newPeriod, isBreak: e.target.checked })}
                  />
                  Is Break
                </label>
                <button
                  type="button"
                  onClick={addPeriod}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Period
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2">
                Blocked Slots (e.g. Half-day Saturday)
              </label>
              <div className="space-y-1.5 mb-3">
                {(input.timeGrid?.blocked || []).map((b, i) => (
                  <div key={i} className="inline-flex items-center gap-2 mr-2 px-3 py-1 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                    <span className="font-semibold">{b.day}:</span> {(b.periods || []).join(', ')}
                    <button
                      type="button"
                      onClick={() =>
                        updateInput((p) => ({
                          ...p,
                          timeGrid: { ...p.timeGrid, blocked: (p.timeGrid.blocked || []).filter((_, idx) => idx !== i) },
                        }))
                      }
                      className="text-rose-500 hover:text-rose-800"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={newBlocked.day}
                  onChange={(e) => setNewBlocked({ ...newBlocked, day: e.target.value })}
                  className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                >
                  {days.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <div className="flex flex-wrap gap-1">
                  {teachablePeriods.map((p) => {
                    const checked = newBlocked.periods.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          setNewBlocked((prev) => ({
                            ...prev,
                            periods: checked ? prev.periods.filter((x) => x !== p.id) : [...prev.periods, p.id],
                          }))
                        }
                        className={`px-2 py-1 rounded text-[11px] border ${
                          checked ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {p.id}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={addBlocked}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg"
                >
                  <Plus className="w-3.5 h-3.5" /> Block Slots
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DIVISIONS & BATCHES */}
        {section === 'divisions' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <input placeholder="ID (CE-6-A)" value={newDivision.id} onChange={(e) => setNewDivision({ ...newDivision, id: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
              <input placeholder="Branch" value={newDivision.branch} onChange={(e) => setNewDivision({ ...newDivision, branch: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
              <input type="number" placeholder="Sem" value={newDivision.semester} onChange={(e) => setNewDivision({ ...newDivision, semester: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
              <input placeholder="Name (A)" value={newDivision.name} onChange={(e) => setNewDivision({ ...newDivision, name: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
              <input placeholder="Batches (B1, B2)" value={newDivision.batchNames} onChange={(e) => setNewDivision({ ...newDivision, batchNames: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
              <button type="button" onClick={addDivision} className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded hover:bg-indigo-700">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {divisions.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No divisions added yet. Add a division or click "Load Sample Dataset".</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {divisions.map((d) => (
                  <div key={d.id} className="border border-slate-200 rounded-lg p-3.5 flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-slate-900">
                        {d.id} <span className="text-xs font-normal text-slate-500">({d.branch} Sem {d.semester} · Div {d.name})</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Strength: {d.strength || '—'} {d.homeRoom ? `· Home room: ${d.homeRoom}` : ''}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(d.batches || []).map((b) => (
                          <span key={b.id} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded text-[11px] font-mono">
                            {b.name}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateInput((p) => ({ ...p, divisions: p.divisions.filter((x) => x.id !== d.id) }))}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ROOMS & LABS */}
        {section === 'rooms' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <input placeholder="ID (C-6A / LAB1)" value={newRoom.id} onChange={(e) => setNewRoom({ ...newRoom, id: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
              <select value={newRoom.type} onChange={(e) => setNewRoom({ ...newRoom, type: e.target.value, maxConcurrent: e.target.value === 'LAB' ? 2 : 1 })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs">
                {ROOM_TYPES.map((rt) => <option key={rt} value={rt}>{rt}</option>)}
              </select>
              <input type="number" placeholder="Capacity" value={newRoom.capacity} onChange={(e) => setNewRoom({ ...newRoom, capacity: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
              <input type="number" placeholder="Max Concurrent" value={newRoom.maxConcurrent} onChange={(e) => setNewRoom({ ...newRoom, maxConcurrent: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
              <button type="button" onClick={addRoom} className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded hover:bg-indigo-700">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
            {rooms.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No rooms or labs added yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {rooms.map((r) => (
                  <div key={r.id} className="border border-slate-200 rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-slate-900">{r.id}</p>
                      <p className="text-xs text-slate-500">
                        {r.type} · Cap {r.capacity || '—'} · Concurrent {r.maxConcurrent ?? (r.type === 'LAB' ? 2 : 1)}
                      </p>
                    </div>
                    <button type="button" onClick={() => updateInput((p) => ({ ...p, rooms: p.rooms.filter((x) => x.id !== r.id) }))} className="text-slate-400 hover:text-rose-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TEACHERS */}
        {section === 'teachers' && (
          <div className="space-y-4">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2.5">
              {/* Department -> Pending Faculty Dropdown (from backend) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={newTeacher.department}
                  onChange={(e) => handleTeacherDepartmentChange(e.target.value)}
                  className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                >
                  <option value="">Select Department (loads pending faculty)</option>
                  {departments.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
                </select>
                <select
                  value=""
                  disabled={!newTeacher.department || loadingDeptFaculty}
                  onChange={(e) => {
                    const selected = pendingDeptFaculty.find((f) => (f.facultyId || f.faculty_id) === e.target.value);
                    if (selected) {
                      setNewTeacher((prev) => ({
                        ...prev,
                        id: selected.facultyId || selected.faculty_id,
                        name: selected.name || selected.full_name || '',
                        department: selected.department || prev.department,
                      }));
                    }
                  }}
                  className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white disabled:bg-slate-100"
                >
                  <option value="">
                    {!newTeacher.department
                      ? 'Select a department first...'
                      : loadingDeptFaculty
                        ? 'Loading faculty...'
                        : pendingDeptFaculty.length === 0
                          ? 'No pending faculty in this department'
                          : `Select pending faculty (${pendingDeptFaculty.length})`}
                  </option>
                  {pendingDeptFaculty.map((f) => {
                    const fid = f.facultyId || f.faculty_id;
                    return <option key={fid} value={fid}>{f.name} ({fid})</option>;
                  })}
                </select>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                <input placeholder="Faculty ID (FAC-001)" value={newTeacher.id} onChange={(e) => setNewTeacher({ ...newTeacher, id: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white" />
                <input placeholder="Name" value={newTeacher.name} onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white" />
                <input type="number" placeholder="Max/Day" value={newTeacher.maxPerDay} onChange={(e) => setNewTeacher({ ...newTeacher, maxPerDay: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white" />
                <input type="number" placeholder="Max/Week" value={newTeacher.maxPerWeek} onChange={(e) => setNewTeacher({ ...newTeacher, maxPerWeek: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white" />
                <input type="number" placeholder="Max Consec" value={newTeacher.maxConsecutive} onChange={(e) => setNewTeacher({ ...newTeacher, maxConsecutive: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white" />
                <button type="button" onClick={addTeacher} className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded hover:bg-indigo-700">
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>
            {teachers.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No teachers added yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {teachers.map((t) => (
                  <div key={t.id} className="border border-slate-200 rounded-lg p-3 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm text-slate-900">
                        {t.name || t.id} <span className="font-mono text-xs text-slate-400">({t.id})</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        Max/day: {t.maxPerDay ?? '—'} · Max/wk: {t.maxPerWeek ?? '—'} · Consec: {t.maxConsecutive ?? '—'}
                      </p>
                    </div>
                    <button type="button" onClick={() => updateInput((p) => ({ ...p, teachers: p.teachers.filter((x) => x.id !== t.id) }))} className="text-slate-400 hover:text-rose-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SUBJECTS & COURSES */}
        {section === 'courses' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2">
                Subjects (optional) ({subjects.length})
              </h3>
              <div className="flex flex-wrap gap-2 mb-2">
                {subjects.map((s) => (
                  <span key={s.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 rounded text-xs text-slate-800">
                    <strong>{s.id}</strong> {s.name && s.name !== s.id ? `— ${s.name}` : ''}
                    <button type="button" onClick={() => updateInput((p) => ({ ...p, subjects: p.subjects.filter((x) => x.id !== s.id) }))} className="text-slate-400 hover:text-rose-600">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <input placeholder="Subject ID (OS)" value={newSubject.id} onChange={(e) => setNewSubject({ ...newSubject, id: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs w-36" />
                <input placeholder="Subject Name" value={newSubject.name} onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs w-56" />
                <button type="button" onClick={addSubject} className="px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded">
                  Add Subject
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Courses ({courses.length})
              </h3>
              <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200 space-y-2.5">
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  <input placeholder="Course ID" value={newCourse.id} onChange={(e) => setNewCourse({ ...newCourse, id: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
                  <input placeholder="Subject ID" value={newCourse.subject} onChange={(e) => setNewCourse({ ...newCourse, subject: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
                  <select value={newCourse.kind} onChange={(e) => setNewCourse({ ...newCourse, kind: e.target.value, duration: e.target.value === 'LAB' ? 2 : 1 })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs">
                    {SESSION_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
                  </select>
                  <input type="number" min="1" placeholder="Sessions/Wk" value={newCourse.sessionsPerWeek} onChange={(e) => setNewCourse({ ...newCourse, sessionsPerWeek: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
                  <input type="number" min="1" placeholder="Duration" value={newCourse.duration} onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs" />
                  <button type="button" onClick={addCourse} className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded hover:bg-indigo-700">
                    <Plus className="w-3.5 h-3.5" /> Add Course
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="font-medium text-slate-600 mb-1">Audience (Divisions / Batches):</p>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                      {allAudienceOptions.length === 0 ? (
                        <span className="text-slate-400">Add divisions first</span>
                      ) : (
                        allAudienceOptions.map((opt) => {
                          const active = newCourse.audience.includes(opt.id);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                setNewCourse((p) => ({
                                  ...p,
                                  audience: active ? p.audience.filter((x) => x !== opt.id) : [...p.audience, opt.id],
                                }))
                              }
                              className={`px-2 py-0.5 rounded border ${
                                active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'
                              }`}
                            >
                              {opt.id}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="font-medium text-slate-600 mb-1">Teachers:</p>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                      {teachers.length === 0 ? (
                        <span className="text-slate-400">Add teachers first</span>
                      ) : (
                        teachers.map((t) => {
                          const active = newCourse.teachers.includes(t.id);
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() =>
                                setNewCourse((p) => ({
                                  ...p,
                                  teachers: active ? p.teachers.filter((x) => x !== t.id) : [...p.teachers, t.id],
                                }))
                              }
                              className={`px-2 py-0.5 rounded border ${
                                active ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'
                              }`}
                            >
                              {t.id}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {courses.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">No courses added yet.</p>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-96">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase sticky top-0 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2">Course ID</th>
                        <th className="px-3 py-2">Subject</th>
                        <th className="px-3 py-2">Kind</th>
                        <th className="px-3 py-2">Audience</th>
                        <th className="px-3 py-2">Teachers</th>
                        <th className="px-3 py-2">Wk × Dur</th>
                        <th className="px-3 py-2 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {courses.map((c) => (
                        <tr key={c.id}>
                          <td className="px-3 py-2 font-mono">{c.id}</td>
                          <td className="px-3 py-2">{c.subject || '—'}</td>
                          <td className="px-3 py-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              c.kind === 'LAB' ? 'bg-emerald-100 text-emerald-800' : c.kind === 'TUTORIAL' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                            }`}>
                              {c.kind}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-mono">{(c.audience || []).join(', ')}</td>
                          <td className="px-3 py-2 font-mono">{(c.teachers || []).join(', ')}</td>
                          <td className="px-3 py-2">{c.sessionsPerWeek} × {c.duration}</td>
                          <td className="px-3 py-2 text-right">
                            <button type="button" onClick={() => updateInput((p) => ({ ...p, courses: p.courses.filter((x) => x.id !== c.id) }))} className="text-slate-400 hover:text-rose-600">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* REQUESTS & PINS */}
        {section === 'requests' && (
          <div className="space-y-6">
            {/* Faculty Constraint Requests Inbox */}
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                    Submitted Faculty Requests Inbox ({facultyInbox.length})
                  </h3>
                  <p className="text-[11px] text-amber-800/80">
                    Constraints submitted directly by professors from their Faculty Dashboard.
                  </p>
                </div>
                {facultyInbox.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      updateInput((p) => {
                        const existingIds = new Set((p.requests || []).map((r) => r.id));
                        const toAdd = facultyInbox
                          .filter((r) => !existingIds.has(r.id))
                          .map((r) => ({
                            id: r.id,
                            teacher: r.teacher,
                            type: r.type,
                            hardness: r.hardness || 'HARD',
                            priority: r.priority ?? (p.requests?.length || 0) + 1,
                            createdAt: r.createdAt,
                            ...(r.scope ? { scope: r.scope } : {}),
                            ...(r.days ? { days: r.days } : {}),
                            ...(r.periods ? { periods: r.periods } : {}),
                            ...(r.slots ? { slots: r.slots } : {}),
                            ...(r.value !== undefined ? { value: r.value } : {}),
                            ...(r.unit ? { unit: r.unit } : {}),
                            ...(r.note ? { note: r.note } : {}),
                          }));
                        return { ...p, requests: [...(p.requests || []), ...toAdd] };
                      });
                      setJsonFeedback({ type: 'success', message: `Imported ${facultyInbox.length} faculty request(s) into the solver.` });
                    }}
                    className="px-3 py-1.5 text-xs font-semibold bg-amber-600 text-white rounded-lg hover:bg-amber-700"
                  >
                    Import All into Solver
                  </button>
                )}
              </div>
              {facultyInbox.length === 0 ? (
                <p className="text-xs text-amber-800/70">No new constraint requests submitted by teachers yet.</p>
              ) : (
                <div className="space-y-2 mt-2">
                  {facultyInbox.map((fr) => {
                    const alreadyAdded = requests.some((r) => r.id === fr.id);
                    return (
                      <div key={fr.id} className="bg-white border border-amber-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-semibold text-slate-900">{fr.teacherName || fr.teacher}</span>
                          <span className="mx-1.5 text-slate-400">({fr.teacher})</span>
                          <code className="bg-indigo-50 text-indigo-800 px-1.5 py-0.5 rounded">{fr.type}</code>
                          <span className={`ml-1.5 px-1.5 py-0.5 rounded font-medium ${fr.hardness === 'SOFT' ? 'bg-sky-100 text-sky-800' : 'bg-rose-100 text-rose-800'}`}>
                            {fr.hardness || 'HARD'}
                          </span>
                          {fr.note && <p className="text-slate-500 mt-0.5">{fr.note}</p>}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={alreadyAdded}
                            onClick={() =>
                              updateInput((p) => ({
                                ...p,
                                requests: [
                                  ...(p.requests || []),
                                  {
                                    id: fr.id,
                                    teacher: fr.teacher,
                                    type: fr.type,
                                    hardness: fr.hardness || 'HARD',
                                    priority: fr.priority ?? (p.requests?.length || 0) + 1,
                                    createdAt: fr.createdAt,
                                    ...(fr.scope ? { scope: fr.scope } : {}),
                                    ...(fr.days ? { days: fr.days } : {}),
                                    ...(fr.periods ? { periods: fr.periods } : {}),
                                    ...(fr.slots ? { slots: fr.slots } : {}),
                                    ...(fr.value !== undefined ? { value: fr.value } : {}),
                                    ...(fr.unit ? { unit: fr.unit } : {}),
                                    ...(fr.note ? { note: fr.note } : {}),
                                  },
                                ],
                              }))
                            }
                            className={`px-2.5 py-1 rounded text-xs font-medium ${
                              alreadyAdded
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                            }`}
                          >
                            {alreadyAdded ? 'Added' : 'Add to Solver'}
                          </button>
                          {onDismissFacultyRequest && (
                            <button
                              type="button"
                              onClick={() => onDismissFacultyRequest(fr.id)}
                              className="p-1 text-slate-400 hover:text-rose-600"
                              title="Dismiss"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2">
                Teacher Requests ({requests.length})
              </h3>
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3 mb-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select value={newRequest.teacher} onChange={(e) => setNewRequest({ ...newRequest, teacher: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white">
                    <option value="">Select Teacher *</option>
                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name || t.id} ({t.id})</option>)}
                  </select>
                  <select value={newRequest.type} onChange={(e) => setNewRequest({ ...newRequest, type: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white">
                    {CONSTRAINT_TYPES.map((ct) => <option key={ct.value} value={ct.value}>{ct.label} ({ct.value})</option>)}
                  </select>
                  <select value={newRequest.hardness} onChange={(e) => setNewRequest({ ...newRequest, hardness: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white">
                    {HARDNESS_OPTIONS.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                  <input type="number" placeholder="Priority (lower = first)" value={newRequest.priority} onChange={(e) => setNewRequest({ ...newRequest, priority: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white" />
                </div>
                {selectedReqMeta?.description && (
                  <p className="text-[11px] text-slate-500">{selectedReqMeta.description}</p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select value={newRequest.scopeDivision} onChange={(e) => setNewRequest({ ...newRequest, scopeDivision: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white">
                    <option value="">Any Division (optional scope)</option>
                    {divisions.map((d) => <option key={d.id} value={d.id}>{d.id}</option>)}
                  </select>
                  <select value={newRequest.scopeCourse} onChange={(e) => setNewRequest({ ...newRequest, scopeCourse: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white">
                    <option value="">Any Course (optional scope)</option>
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
                  </select>
                  <input placeholder="Note (optional)" value={newRequest.note} onChange={(e) => setNewRequest({ ...newRequest, note: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white" />
                </div>

                {selectedReqMeta?.requires === 'slots' && (
                  <input
                    placeholder="Slots as DAY:PERIOD comma-separated (e.g. MON:P1, WED:P2)"
                    value={newRequest.slotsText}
                    onChange={(e) => setNewRequest({ ...newRequest, slotsText: e.target.value })}
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                  />
                )}
                {(selectedReqMeta?.requires === 'days' || selectedReqMeta?.requires === 'periods') && (
                  <div className="flex flex-wrap gap-3 text-xs">
                    {days.map((d) => {
                      const on = newRequest.days.includes(d);
                      return (
                        <button key={d} type="button" onClick={() => setNewRequest((p) => ({ ...p, days: on ? p.days.filter((x) => x !== d) : [...p.days, d] }))} className={`px-2 py-0.5 rounded border ${on ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}>
                          {d}
                        </button>
                      );
                    })}
                    {selectedReqMeta?.requires === 'periods' && teachablePeriods.map((pr) => {
                      const on = newRequest.periods.includes(pr.id);
                      return (
                        <button key={pr.id} type="button" onClick={() => setNewRequest((p) => ({ ...p, periods: on ? p.periods.filter((x) => x !== pr.id) : [...p.periods, pr.id] }))} className={`px-2 py-0.5 rounded border ${on ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-200'}`}>
                          {pr.id}
                        </button>
                      );
                    })}
                  </div>
                )}
                {selectedReqMeta?.requires === 'value' && (
                  <div className="flex items-center gap-2 text-xs">
                    <input type="number" min="1" value={newRequest.value} onChange={(e) => setNewRequest({ ...newRequest, value: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 w-24 bg-white" />
                    {newRequest.type === 'MAX_PER_DAY' && (
                      <select value={newRequest.unit} onChange={(e) => setNewRequest({ ...newRequest, unit: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 bg-white">
                        <option value="sessions">sessions</option>
                        <option value="periods">periods</option>
                      </select>
                    )}
                  </div>
                )}
                <button type="button" onClick={addRequest} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded hover:bg-indigo-700">
                  <Plus className="w-3.5 h-3.5" /> Add Request
                </button>
              </div>

              {requests.length > 0 && (
                <div className="space-y-2">
                  {requests.map((r, i) => (
                    <div key={r.id || i} className="border border-slate-200 rounded-lg p-3 flex items-start justify-between gap-2 text-xs">
                      <div>
                        <span className="font-semibold text-slate-900">{r.teacher}</span>
                        <span className="mx-1.5 text-slate-400">·</span>
                        <code className="bg-indigo-50 text-indigo-800 px-1.5 py-0.5 rounded">{r.type}</code>
                        <span className={`ml-1.5 px-1.5 py-0.5 rounded font-medium ${r.hardness === 'SOFT' ? 'bg-sky-100 text-sky-800' : 'bg-rose-100 text-rose-800'}`}>
                          {r.hardness || 'HARD'}
                        </span>
                        {r.priority !== undefined && <span className="ml-1.5 text-slate-500">priority {r.priority}</span>}
                        {r.note && <p className="text-slate-500 mt-1">{r.note}</p>}
                      </div>
                      <button type="button" onClick={() => updateInput((p) => ({ ...p, requests: p.requests.filter((_, idx) => idx !== i) }))} className="text-slate-400 hover:text-rose-600">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600 mb-2 flex items-center gap-1.5">
                <Pin className="w-3.5 h-3.5" /> Pinned Sessions ({pins.length})
              </h3>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <select value={newPin.course} onChange={(e) => setNewPin({ ...newPin, course: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs">
                  <option value="">Select Course</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.id}</option>)}
                </select>
                <input type="number" min="0" value={newPin.index} onChange={(e) => setNewPin({ ...newPin, index: e.target.value })} className="border border-slate-300 rounded px-2 py-1.5 text-xs w-16" title="Session index" />
                <select value={newPin.day} onChange={(e) => setNewPin({ ...newPin, day: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs">
                  {days.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <select value={newPin.period} onChange={(e) => setNewPin({ ...newPin, period: e.target.value })} className="border border-slate-300 rounded px-2.5 py-1.5 text-xs">
                  {teachablePeriods.map((p) => <option key={p.id} value={p.id}>{p.id}</option>)}
                </select>
                <button type="button" onClick={addPin} className="px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded">
                  Add Pin
                </button>
              </div>
              {pins.map((pin, idx) => (
                <span key={idx} className="inline-flex items-center gap-1.5 mr-2 mt-1 px-2.5 py-1 bg-slate-100 rounded text-xs font-mono">
                  {pin.course}#{pin.index} → {pin.day} {pin.period}
                  <button type="button" onClick={() => updateInput((p) => ({ ...p, pins: p.pins.filter((_, i) => i !== idx) }))} className="text-slate-400 hover:text-rose-600">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* JSON IMPORT / EXPORT & ENDPOINT SETTINGS */}
        {section === 'json' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Solver Backend Endpoint (POST)
                </label>
                <input
                  type="text"
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                  placeholder="http://localhost:8000/api/timetables"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono bg-white"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Matches <code className="bg-slate-200/70 px-1 rounded">express-server.js</code> (<code className="bg-slate-200/70 px-1 rounded">POST /timetables</code>) or your Timely backend route.
                </p>
              </div>
              <div className="flex items-end">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2.5 w-full">
                  <input
                    type="checkbox"
                    checked={forceRegenerate}
                    onChange={(e) => setForceRegenerate(e.target.checked)}
                  />
                  Force fresh solve (adds <code className="bg-slate-100 px-1 rounded">?force=true</code> to bypass cache)
                </label>
              </div>
            </div>

            {jsonFeedback && (
              <div
                className={`p-3 rounded-lg text-xs border ${
                  jsonFeedback.type === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-800'
                    : jsonFeedback.type === 'warning'
                      ? 'bg-amber-50 border-amber-200 text-amber-800'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                {jsonFeedback.message}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                    <FileJson className="w-3.5 h-3.5" /> Paste Solver Input JSON
                  </label>
                  <button
                    type="button"
                    onClick={() => setRawJsonText(JSON.stringify(cleanSolverInput(input), null, 2))}
                    className="text-[11px] text-indigo-600 hover:underline"
                  >
                    Fill from current form
                  </button>
                </div>
                <textarea
                  rows={10}
                  value={rawJsonText}
                  onChange={(e) => setRawJsonText(e.target.value)}
                  placeholder='{"timeGrid": {...}, "rooms": [...], "teachers": [...], "divisions": [...], "courses": [...], "requests": [...]}'
                  className="w-full border border-slate-300 rounded-lg p-3 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={handleApplyInputJson}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                >
                  <Upload className="w-3.5 h-3.5" /> Apply Input JSON
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                  <FileJson className="w-3.5 h-3.5" /> Import Solver Output JSON (Preview All 3 Versions)
                </label>
                <textarea
                  rows={10}
                  value={resultJsonText}
                  onChange={(e) => setResultJsonText(e.target.value)}
                  placeholder='Paste output from generateTimetable() or GET /timetables/:key...'
                  className="w-full border border-slate-300 rounded-lg p-3 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={handleImportResultJson}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <Upload className="w-3.5 h-3.5" /> Preview Output JSON
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TimetableGenerator;
