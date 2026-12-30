// Contract constants and helpers matching timetable-solver/src/config/enums.js,
// defaults.js, validate.js, generate.js, views/buildViews.js, and cache/service.js.

export const DAYS_OF_WEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

export const SESSION_KINDS = ['LECTURE', 'LAB', 'TUTORIAL'];

export const HARDNESS_OPTIONS = ['HARD', 'SOFT'];

export const ROOM_TYPES = ['CLASSROOM', 'LAB'];

export const CONSTRAINT_TYPES = [
  { value: 'FIRST_PERIOD', label: 'First Period', group: 'Positive', description: 'Session starts at the first teachable period of the day.' },
  { value: 'LAST_PERIOD', label: 'Last Period', group: 'Positive', description: 'Session ends at the last teachable period of the day.' },
  { value: 'ONLY_SLOTS', label: 'Only Specific Slots', group: 'Positive', requires: 'slots', description: 'Only allowed in the specified (day, period) slots.' },
  { value: 'ONLY_PERIODS', label: 'Only Specific Periods', group: 'Positive', requires: 'periods', description: 'Only allowed in the specified periods (optionally filtered by days).' },
  { value: 'ONLY_DAYS', label: 'Only Specific Days', group: 'Positive', requires: 'days', description: 'Only allowed on the specified days.' },
  { value: 'NOT_FIRST_PERIOD', label: 'Not First Period', group: 'Negative', description: 'Session must not start at the first teachable period.' },
  { value: 'NOT_LAST_PERIOD', label: 'Not Last Period', group: 'Negative', description: 'Session must not end at the last teachable period.' },
  { value: 'AVOID_SLOTS', label: 'Avoid Specific Slots', group: 'Negative', requires: 'slots', description: 'Never placed in the specified (day, period) slots.' },
  { value: 'AVOID_PERIODS', label: 'Avoid Specific Periods', group: 'Negative', requires: 'periods', description: 'Never placed in the specified periods (optionally filtered by days).' },
  { value: 'AVOID_DAYS', label: 'Avoid Specific Days', group: 'Negative', requires: 'days', description: 'Never placed on the specified days.' },
  { value: 'MAX_PER_DAY', label: 'Max Per Day', group: 'Limits', requires: 'value', description: 'At most N sessions (or periods) per day for this teacher.' },
  { value: 'MAX_CONSECUTIVE', label: 'Max Consecutive', group: 'Limits', requires: 'value', description: 'At most N back-to-back periods per day.' },
  { value: 'COMPACT_DAYS', label: 'Compact Days (Always Soft)', group: 'Preference', description: 'Prefer no free gaps between sessions.' },
];

export const REQUEST_STATUS_META = {
  APPLIED: { label: 'Applied', className: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  PARTIAL: { label: 'Partial (Fair Split)', className: 'bg-amber-100 text-amber-800 border-amber-200' },
  DENIED: { label: 'Denied', className: 'bg-rose-100 text-rose-800 border-rose-200' },
  SOFT: { label: 'Soft Preference', className: 'bg-sky-100 text-sky-800 border-sky-200' },
  RELAXED: { label: 'Relaxed to Soft', className: 'bg-orange-100 text-orange-800 border-orange-200' },
  IGNORED: { label: 'Ignored (No Match)', className: 'bg-slate-100 text-slate-700 border-slate-200' },
};

export const DEFAULT_SOLVER_OPTIONS = {
  seed: 1,
  timeLimitMs: 30000,
  results: {
    count: 3,
    minDifference: 0.05,
  },
  improve: {
    enabled: true,
    timeLimitMs: 6000,
  },
  relaxation: {
    enabled: true,
    maxRounds: 12,
  },
  claims: {
    enabled: true,
    reserve: true,
  },
};

export function createEmptyInput() {
  return {
    meta: { name: '' },
    timeGrid: {
      days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
      periods: [
        { id: 'P1', label: 'Period 1' },
        { id: 'P2', label: 'Period 2' },
        { id: 'P3', label: 'Period 3' },
        { id: 'P4', label: 'Period 4' },
        { id: 'LUNCH', label: 'Lunch', isBreak: true },
        { id: 'P5', label: 'Period 5' },
        { id: 'P6', label: 'Period 6' },
        { id: 'P7', label: 'Period 7' },
      ],
      blocked: [],
    },
    rooms: [],
    teachers: [],
    subjects: [],
    divisions: [],
    courses: [],
    pins: [],
    requests: [],
  };
}

/**
 * Sample input mirroring timetable-solver/examples/sample-input.js
 * with two contested FIRST_PERIOD requests (fair split demo).
 */
export function createSampleInput() {
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const periods = [
    { id: 'P1', label: 'Period 1' },
    { id: 'P2', label: 'Period 2' },
    { id: 'P3', label: 'Period 3' },
    { id: 'P4', label: 'Period 4' },
    { id: 'LUNCH', label: 'Lunch', isBreak: true },
    { id: 'P5', label: 'Period 5' },
    { id: 'P6', label: 'Period 6' },
    { id: 'P7', label: 'Period 7' },
  ];

  const subjects = [
    { id: 'S6-OS', name: 'Operating Systems' },
    { id: 'S6-CN', name: 'Computer Networks' },
    { id: 'S6-DBMS', name: 'Database Systems' },
    { id: 'S6-SE', name: 'Software Engineering' },
    { id: 'S6-AI', name: 'Artificial Intelligence' },
    { id: 'S6-CD', name: 'Compiler Design' },
    { id: 'S6-OSL', name: 'OS Lab' },
    { id: 'S6-CNL', name: 'CN Lab' },
    { id: 'S6-DBMSL', name: 'DBMS Lab' },
  ];

  const teachers = [
    { id: 'T1', name: 'Prof. CRC', maxPerDay: 5, maxPerWeek: 20, maxConsecutive: 3, unavailable: [] },
    { id: 'T2', name: 'Prof. MTM', maxPerDay: 5, maxPerWeek: 20, maxConsecutive: 3, unavailable: [] },
    { id: 'T3', name: 'Dr. Shah', maxPerDay: 5, maxPerWeek: 20, maxConsecutive: 3, unavailable: [] },
    { id: 'T4', name: 'Prof. Patel', maxPerDay: 5, maxPerWeek: 20, maxConsecutive: 3, unavailable: [] },
    { id: 'T5', name: 'Dr. Mehta', maxPerDay: 5, maxPerWeek: 20, maxConsecutive: 3, unavailable: [] },
    { id: 'T6', name: 'Prof. Joshi', maxPerDay: 5, maxPerWeek: 20, maxConsecutive: 3, unavailable: [] },
    { id: 'T7', name: 'Prof. Desai', maxPerDay: 6, maxPerWeek: 22, maxConsecutive: 4, unavailable: [] },
    { id: 'T8', name: 'Prof. Nair', maxPerDay: 6, maxPerWeek: 22, maxConsecutive: 4, unavailable: [] },
  ];

  const rooms = [
    { id: 'C-6A', type: 'CLASSROOM', capacity: 80 },
    { id: 'C-6B', type: 'CLASSROOM', capacity: 80 },
    { id: 'LAB1', type: 'LAB', capacity: 40, maxConcurrent: 2 },
    { id: 'LAB2', type: 'LAB', capacity: 40, maxConcurrent: 2 },
    { id: 'LAB3', type: 'LAB', capacity: 40, maxConcurrent: 2 },
  ];

  const divisions = [
    {
      id: 'CE-6-A',
      branch: 'CE',
      semester: 6,
      name: 'A',
      strength: 72,
      homeRoom: 'C-6A',
      batches: [
        { id: 'CE-6-A-A1', name: 'A1', strength: 18 },
        { id: 'CE-6-A-A2', name: 'A2', strength: 18 },
        { id: 'CE-6-A-A3', name: 'A3', strength: 18 },
        { id: 'CE-6-A-A4', name: 'A4', strength: 18 },
      ],
    },
    {
      id: 'CE-6-B',
      branch: 'CE',
      semester: 6,
      name: 'B',
      strength: 72,
      homeRoom: 'C-6B',
      batches: [
        { id: 'CE-6-B-B1', name: 'B1', strength: 18 },
        { id: 'CE-6-B-B2', name: 'B2', strength: 18 },
        { id: 'CE-6-B-B3', name: 'B3', strength: 18 },
        { id: 'CE-6-B-B4', name: 'B4', strength: 18 },
      ],
    },
  ];

  const lectureDefs = [
    { subject: 'S6-OS', sessionsPerWeek: 4 },
    { subject: 'S6-CN', sessionsPerWeek: 4 },
    { subject: 'S6-DBMS', sessionsPerWeek: 4 },
    { subject: 'S6-SE', sessionsPerWeek: 3 },
    { subject: 'S6-AI', sessionsPerWeek: 3 },
    { subject: 'S6-CD', sessionsPerWeek: 3 },
  ];
  const labDefs = ['S6-OSL', 'S6-CNL', 'S6-DBMSL'];

  const courses = [];
  let cursor = 0;
  const nextTeacher = () => teachers[cursor++ % teachers.length].id;

  divisions.forEach((div) => {
    lectureDefs.forEach((lec, idx) => {
      courses.push({
        id: `${div.id}-${lec.subject}`,
        subject: lec.subject,
        kind: 'LECTURE',
        audience: [div.id],
        teachers: [div.id === 'CE-6-B' && idx < 2 ? teachers[idx].id : nextTeacher()],
        sessionsPerWeek: lec.sessionsPerWeek,
        duration: 1,
      });
    });

    labDefs.forEach((labSubj) => {
      div.batches.forEach((batch) => {
        courses.push({
          id: `${batch.id}-${labSubj}`,
          subject: labSubj,
          kind: 'LAB',
          audience: [batch.id],
          teachers: [nextTeacher()],
          sessionsPerWeek: 1,
          duration: 2,
        });
      });
    });
  });

  return {
    meta: { name: 'CE Semester 6 (Divisions A & B)' },
    timeGrid: {
      days,
      periods,
      blocked: [{ day: 'SAT', periods: ['P5', 'P6', 'P7'] }],
    },
    rooms,
    teachers,
    subjects,
    divisions,
    courses,
    pins: [],
    requests: [
      {
        id: 'r-crc-first',
        teacher: 'T1',
        type: 'FIRST_PERIOD',
        hardness: 'HARD',
        priority: 1,
        createdAt: '2026-06-01T09:00:00Z',
        scope: { division: 'CE-6-B', course: 'CE-6-B-S6-OS' },
        note: 'Prof. CRC prefers first period for OS (Div B)',
      },
      {
        id: 'r-mtm-first',
        teacher: 'T2',
        type: 'FIRST_PERIOD',
        hardness: 'HARD',
        priority: 2,
        createdAt: '2026-06-01T09:05:00Z',
        scope: { division: 'CE-6-B', course: 'CE-6-B-S6-CN' },
        note: 'Prof. MTM also prefers first period for CN (Div B) — contested fair split',
      },
    ],
  };
}

/**
 * Strip empty optional fields before sending to the backend so validateInput passes cleanly.
 */
export function cleanSolverInput(input) {
  if (!input || typeof input !== 'object') return null;

  const cleanUnavailable = (list) =>
    (Array.isArray(list) ? list : [])
      .filter((u) => u && (u.day || (Array.isArray(u.periods) && u.periods.length)))
      .map((u) => {
        const entry = {};
        if (u.day) entry.day = u.day;
        if (Array.isArray(u.periods) && u.periods.length) entry.periods = u.periods;
        return entry;
      });

  return {
    ...(input.meta?.name ? { meta: { name: input.meta.name.trim() } } : {}),
    timeGrid: {
      days: (input.timeGrid?.days || []).filter(Boolean),
      periods: (input.timeGrid?.periods || [])
        .filter((p) => p && String(p.id || '').trim())
        .map((p) => ({
          id: String(p.id).trim(),
          ...(p.label ? { label: String(p.label).trim() } : {}),
          ...(p.isBreak ? { isBreak: true } : {}),
        })),
      ...((input.timeGrid?.blocked || []).length
        ? { blocked: cleanUnavailable(input.timeGrid.blocked) }
        : {}),
    },
    rooms: (input.rooms || [])
      .filter((r) => r && String(r.id || '').trim())
      .map((r) => ({
        id: String(r.id).trim(),
        type: r.type || 'CLASSROOM',
        ...(r.name ? { name: String(r.name).trim() } : {}),
        ...(Number(r.capacity) > 0 ? { capacity: Number(r.capacity) } : {}),
        ...(Number(r.maxConcurrent) > 0 ? { maxConcurrent: Number(r.maxConcurrent) } : {}),
        ...(cleanUnavailable(r.unavailable).length ? { unavailable: cleanUnavailable(r.unavailable) } : {}),
      })),
    teachers: (input.teachers || [])
      .filter((t) => t && String(t.id || '').trim())
      .map((t) => ({
        id: String(t.id).trim(),
        ...(t.name ? { name: String(t.name).trim() } : {}),
        ...(Number.isInteger(Number(t.maxPerDay)) && Number(t.maxPerDay) >= 1
          ? { maxPerDay: Number(t.maxPerDay) }
          : {}),
        ...(Number.isInteger(Number(t.maxPerWeek)) && Number(t.maxPerWeek) >= 1
          ? { maxPerWeek: Number(t.maxPerWeek) }
          : {}),
        ...(Number.isInteger(Number(t.maxConsecutive)) && Number(t.maxConsecutive) >= 1
          ? { maxConsecutive: Number(t.maxConsecutive) }
          : {}),
        ...(cleanUnavailable(t.unavailable).length ? { unavailable: cleanUnavailable(t.unavailable) } : {}),
      })),
    subjects: (input.subjects || [])
      .filter((s) => s && String(s.id || '').trim())
      .map((s) => ({
        id: String(s.id).trim(),
        ...(s.name ? { name: String(s.name).trim() } : {}),
      })),
    divisions: (input.divisions || [])
      .filter((d) => d && String(d.id || '').trim())
      .map((d) => ({
        id: String(d.id).trim(),
        ...(d.branch ? { branch: String(d.branch).trim() } : {}),
        ...(d.semester !== undefined && d.semester !== '' ? { semester: Number(d.semester) || d.semester } : {}),
        name: String(d.name || d.id).trim(),
        ...(Number(d.strength) > 0 ? { strength: Number(d.strength) } : {}),
        ...(d.homeRoom ? { homeRoom: String(d.homeRoom).trim() } : {}),
        ...(cleanUnavailable(d.unavailable).length ? { unavailable: cleanUnavailable(d.unavailable) } : {}),
        ...(Array.isArray(d.batches) && d.batches.length
          ? {
              batches: d.batches
                .filter((b) => b && String(b.id || '').trim())
                .map((b) => ({
                  id: String(b.id).trim(),
                  name: String(b.name || b.id).trim(),
                  ...(Number(b.strength) > 0 ? { strength: Number(b.strength) } : {}),
                })),
            }
          : {}),
      })),
    courses: (input.courses || [])
      .filter((c) => c && String(c.id || '').trim())
      .map((c) => ({
        id: String(c.id).trim(),
        ...(c.subject ? { subject: String(c.subject).trim() } : {}),
        kind: c.kind || 'LECTURE',
        audience: (c.audience || []).filter(Boolean),
        teachers: (c.teachers || []).filter(Boolean),
        sessionsPerWeek: Number(c.sessionsPerWeek) || 1,
        duration: Number(c.duration) || 1,
        ...(c.roomType ? { roomType: c.roomType } : {}),
        ...(Array.isArray(c.roomIds) && c.roomIds.length ? { roomIds: c.roomIds } : {}),
        ...(c.maxPerDay !== undefined && c.maxPerDay !== '' && c.maxPerDay !== null
          ? { maxPerDay: Number(c.maxPerDay) }
          : {}),
        ...(Array.isArray(c.allowedDays) && c.allowedDays.length ? { allowedDays: c.allowedDays } : {}),
        ...(Array.isArray(c.allowedPeriods) && c.allowedPeriods.length ? { allowedPeriods: c.allowedPeriods } : {}),
        ...(Array.isArray(c.preferredPeriods) && c.preferredPeriods.length
          ? { preferredPeriods: c.preferredPeriods }
          : {}),
      })),
    pins: (input.pins || [])
      .filter((p) => p && p.course && p.day && p.period)
      .map((p) => ({
        course: String(p.course).trim(),
        index: Number.isInteger(Number(p.index)) ? Number(p.index) : 0,
        day: p.day,
        period: p.period,
      })),
    requests: (input.requests || [])
      .filter((r) => r && r.teacher && r.type)
      .map((r) => {
        const cleanScope = {};
        if (r.scope && typeof r.scope === 'object') {
          Object.entries(r.scope).forEach(([k, v]) => {
            if (v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0)) {
              cleanScope[k] = k === 'semester' ? Number(v) || v : v;
            }
          });
        }
        return {
          ...(r.id ? { id: String(r.id).trim() } : {}),
          teacher: r.teacher,
          type: r.type,
          hardness: r.hardness || 'HARD',
          ...(r.priority !== undefined && r.priority !== '' && r.priority !== null
            ? { priority: Number(r.priority) }
            : {}),
          ...(r.weight !== undefined && r.weight !== '' && r.weight !== null ? { weight: Number(r.weight) } : {}),
          ...(r.createdAt ? { createdAt: r.createdAt } : {}),
          ...(Object.keys(cleanScope).length ? { scope: cleanScope } : {}),
          ...(Array.isArray(r.days) && r.days.length ? { days: r.days } : {}),
          ...(Array.isArray(r.periods) && r.periods.length ? { periods: r.periods } : {}),
          ...(Array.isArray(r.slots) && r.slots.length ? { slots: r.slots } : {}),
          ...(r.value !== undefined && r.value !== '' && r.value !== null ? { value: Number(r.value) } : {}),
          ...(r.unit ? { unit: r.unit } : {}),
          ...(r.note ? { note: String(r.note).trim() } : {}),
        };
      }),
  };
}

/**
 * Lightweight client-side pre-validation mirroring timetable-solver/src/config/validate.js.
 */
export function validateSolverInput(input) {
  const issues = [];
  if (!input || typeof input !== 'object') {
    return { ok: false, issues: [{ path: '', message: 'Input dataset is empty or null.' }] };
  }

  const days = input.timeGrid?.days || [];
  const periods = input.timeGrid?.periods || [];
  if (!Array.isArray(days) || days.length === 0) {
    issues.push({ path: 'timeGrid.days', message: 'Select at least one working day.' });
  }
  const teachablePeriods = periods.filter((p) => p && !p.isBreak);
  if (teachablePeriods.length === 0) {
    issues.push({ path: 'timeGrid.periods', message: 'Add at least one non-break period.' });
  }

  if (!Array.isArray(input.teachers) || input.teachers.length === 0) {
    issues.push({ path: 'teachers', message: 'Add at least one teacher.' });
  }
  if (!Array.isArray(input.divisions) || input.divisions.length === 0) {
    issues.push({ path: 'divisions', message: 'Add at least one division.' });
  }
  if (!Array.isArray(input.courses) || input.courses.length === 0) {
    issues.push({ path: 'courses', message: 'Add at least one course.' });
  }

  const teacherIds = new Set((input.teachers || []).map((t) => String(t.id)));
  const audienceIds = new Set();
  (input.divisions || []).forEach((d) => {
    audienceIds.add(String(d.id));
    (d.batches || []).forEach((b) => audienceIds.add(String(b.id)));
  });

  (input.courses || []).forEach((c, idx) => {
    if (!c.audience || c.audience.length === 0) {
      issues.push({ path: `courses[${idx}].audience`, message: `Course "${c.id}" needs at least one division or batch.` });
    } else {
      c.audience.forEach((a) => {
        if (!audienceIds.has(String(a))) {
          issues.push({ path: `courses[${idx}].audience`, message: `Unknown audience "${a}" in course "${c.id}".` });
        }
      });
    }
    if (!c.teachers || c.teachers.length === 0) {
      issues.push({ path: `courses[${idx}].teachers`, message: `Course "${c.id}" needs at least one teacher.` });
    } else {
      c.teachers.forEach((t) => {
        if (!teacherIds.has(String(t))) {
          issues.push({ path: `courses[${idx}].teachers`, message: `Unknown teacher "${t}" in course "${c.id}".` });
        }
      });
    }
    if (!Number.isInteger(Number(c.sessionsPerWeek)) || Number(c.sessionsPerWeek) < 1) {
      issues.push({ path: `courses[${idx}].sessionsPerWeek`, message: `Course "${c.id}" must have sessionsPerWeek >= 1.` });
    }
  });

  (input.requests || []).forEach((r, idx) => {
    if (!teacherIds.has(String(r.teacher))) {
      issues.push({ path: `requests[${idx}].teacher`, message: `Request #${idx + 1} references unknown teacher "${r.teacher}".` });
    }
    if (['ONLY_SLOTS', 'AVOID_SLOTS'].includes(r.type) && (!r.slots || r.slots.length === 0)) {
      issues.push({ path: `requests[${idx}].slots`, message: `${r.type} requires at least one (day, period) slot.` });
    }
    if (['ONLY_PERIODS', 'AVOID_PERIODS'].includes(r.type) && (!r.periods || r.periods.length === 0)) {
      issues.push({ path: `requests[${idx}].periods`, message: `${r.type} requires at least one period.` });
    }
    if (['ONLY_DAYS', 'AVOID_DAYS'].includes(r.type) && (!r.days || r.days.length === 0)) {
      issues.push({ path: `requests[${idx}].days`, message: `${r.type} requires at least one day.` });
    }
    if (['MAX_PER_DAY', 'MAX_CONSECUTIVE'].includes(r.type) && (!Number.isInteger(Number(r.value)) || Number(r.value) < 1)) {
      issues.push({ path: `requests[${idx}].value`, message: `${r.type} requires an integer value >= 1.` });
    }
  });

  return { ok: issues.length === 0, issues };
}

/**
 * Client-side mirror of timetable-solver/src/views/buildViews.js.
 * Builds master (division), students (batch), teachers, and rooms grid views
 * directly from flat assignments so all 3 versions are viewable even when the
 * backend only attaches `views` to `best` or returns `allResults`.
 */
export function buildViewsFromAssignments(assignments, input) {
  if (!Array.isArray(assignments) || assignments.length === 0) {
    return { master: {}, students: {}, teachers: {}, rooms: {} };
  }

  const inputDays = input?.timeGrid?.days;
  const inputPeriods = input?.timeGrid?.periods;

  const days = Array.isArray(inputDays) && inputDays.length
    ? [...inputDays]
    : [...new Set(assignments.map((a) => a.day).filter(Boolean))];

  const periods = Array.isArray(inputPeriods) && inputPeriods.length
    ? inputPeriods.map((p) => ({
        id: String(p.id),
        label: p.label || String(p.id),
        isBreak: Boolean(p.isBreak),
      }))
    : [...new Set(assignments.map((a) => a.period).filter(Boolean))].map((pid) => ({
        id: String(pid),
        label: String(pid),
        isBreak: false,
      }));

  const dayIndexMap = new Map(days.map((d, i) => [d, i]));
  const periodIndexMap = new Map(periods.map((p, i) => [p.id, i]));

  const makeEmptyView = (id, label) => ({
    id,
    label: label || id,
    days,
    periods,
    grid: days.map(() => periods.map(() => [])),
  });

  const divisionMap = new Map((input?.divisions || []).map((d) => [String(d.id), d]));
  const teacherMap = new Map((input?.teachers || []).map((t) => [String(t.id), t]));
  const roomMap = new Map((input?.rooms || []).map((r) => [String(r.id), r]));
  const batchToDiv = new Map();
  const batchNameMap = new Map();

  (input?.divisions || []).forEach((d) => {
    if (Array.isArray(d.batches) && d.batches.length) {
      d.batches.forEach((b) => {
        batchToDiv.set(String(b.id), String(d.id));
        batchNameMap.set(String(b.id), b.name || String(b.id));
      });
    } else {
      batchToDiv.set(String(d.id), String(d.id));
      batchNameMap.set(String(d.id), d.name || String(d.id));
    }
  });

  const master = {};
  const students = {};
  const teachers = {};
  const rooms = {};

  const ensureView = (bucket, id, label) => {
    if (!id) return null;
    const key = String(id);
    if (!bucket[key]) bucket[key] = makeEmptyView(key, label || key);
    return bucket[key];
  };

  (input?.divisions || []).forEach((d) => {
    const label = [d.branch, d.semester !== undefined ? `Sem ${d.semester}` : '', `Div ${d.name || d.id}`]
      .filter(Boolean)
      .join(' ');
    ensureView(master, d.id, label);
    if (Array.isArray(d.batches) && d.batches.length) {
      d.batches.forEach((b) => ensureView(students, b.id, `${d.name || d.id} / ${b.name || b.id}`));
    } else {
      ensureView(students, d.id, `Div ${d.name || d.id}`);
    }
  });
  (input?.teachers || []).forEach((t) => ensureView(teachers, t.id, t.name || t.id));
  (input?.rooms || []).forEach((r) => ensureView(rooms, r.id, r.name || r.id));

  const place = (view, a, extra) => {
    if (!view) return;
    const di = typeof a.dayIndex === 'number' ? a.dayIndex : dayIndexMap.get(a.day);
    const pi = typeof a.periodIndex === 'number' ? a.periodIndex : periodIndexMap.get(a.period);
    if (di === undefined || pi === undefined || di < 0 || pi < 0 || di >= days.length) return;
    const dur = Math.max(1, Number(a.duration) || 1);
    for (let k = 0; k < dur; k++) {
      if (pi + k >= periods.length) break;
      view.grid[di][pi + k].push({
        session: a.session,
        course: a.course,
        subject: a.subject || a.course,
        kind: a.kind || 'LECTURE',
        teachers: Array.isArray(a.teachers) ? a.teachers : [],
        rooms: Array.isArray(a.rooms) ? a.rooms : [],
        duration: dur,
        isStart: k === 0,
        offset: k,
        ...extra,
      });
    }
  };

  assignments.forEach((a) => {
    if (!a) return;
    const aud = Array.isArray(a.audience) ? a.audience : [];
    const byDiv = new Map();

    aud.forEach((atomId) => {
      const divId = batchToDiv.get(String(atomId)) || (Array.isArray(a.divisions) ? a.divisions[0] : null);
      if (divId) {
        if (!byDiv.has(divId)) byDiv.set(divId, []);
        byDiv.get(divId).push(String(atomId));
      }
      const parentDiv = divId ? divisionMap.get(divId) : null;
      const studentLabel = parentDiv && batchNameMap.get(String(atomId))
        ? `${parentDiv.name || parentDiv.id} / ${batchNameMap.get(String(atomId))}`
        : String(atomId);
      place(ensureView(students, atomId, studentLabel), a, {});
    });

    if (byDiv.size === 0 && Array.isArray(a.divisions)) {
      a.divisions.forEach((divId) => {
        const d = divisionMap.get(String(divId));
        const label = d
          ? [d.branch, d.semester !== undefined ? `Sem ${d.semester}` : '', `Div ${d.name || d.id}`].filter(Boolean).join(' ')
          : String(divId);
        place(ensureView(master, divId, label), a, { batches: 'ALL' });
      });
    } else {
      byDiv.forEach((list, divId) => {
        const d = divisionMap.get(String(divId));
        const totalAtoms = d && Array.isArray(d.batches) && d.batches.length ? d.batches.length : 1;
        const whole = list.length >= totalAtoms;
        const label = d
          ? [d.branch, d.semester !== undefined ? `Sem ${d.semester}` : '', `Div ${d.name || d.id}`].filter(Boolean).join(' ')
          : String(divId);
        place(ensureView(master, divId, label), a, {
          batches: whole ? 'ALL' : list.map((id) => batchNameMap.get(id) || id),
        });
      });
    }

    (a.teachers || []).forEach((tid) => {
      const t = teacherMap.get(String(tid));
      place(ensureView(teachers, tid, t?.name || String(tid)), a, { audience: aud });
    });

    (a.rooms || []).forEach((rid) => {
      const r = roomMap.get(String(rid));
      place(ensureView(rooms, rid, r?.name || String(rid)), a, { audience: aud });
    });
  });

  return { master, students, teachers, rooms };
}

/**
 * Normalizes ANY valid response from timetable-solver into a unified structure:
 * - Shape A: raw `generateTimetable()` result ({ status, best, alternatives, report, stats, issues })
 * - Shape B: `TimetableService` cache entry ({ key, allResults, bestResult, pickedResult, report, stats })
 * - Shape C: `express-server.js` summary ({ key, fromCache, cost, metrics, requests, relaxations, alternatives })
 * - Null / empty / error payloads are handled safely without throwing.
 */
export function normalizeSolverResponse(raw, input) {
  if (!raw || typeof raw !== 'object') {
    return {
      status: 'EMPTY',
      key: null,
      fromCache: false,
      pickedSignature: null,
      versions: [],
      report: null,
      stats: null,
      issues: [],
      summaryOnly: false,
      message: 'Backend returned an empty or null dataset.',
    };
  }

  // Error or invalid input payload
  if (raw.status === 'INVALID_INPUT' || raw.error === 'INVALID_INPUT') {
    return {
      status: 'INVALID_INPUT',
      key: null,
      fromCache: false,
      pickedSignature: null,
      versions: [],
      report: null,
      stats: raw.stats || null,
      issues: Array.isArray(raw.issues) ? raw.issues : [],
      summaryOnly: false,
      message: 'The submitted dataset or constraints failed validation.',
    };
  }

  if (raw.status === 'INFEASIBLE' || raw.status === 'TIMEOUT') {
    return {
      status: raw.status,
      key: null,
      fromCache: false,
      pickedSignature: null,
      versions: [],
      report: raw.report || (raw.diagnostics ? { diagnostics: raw.diagnostics } : null),
      stats: raw.stats || null,
      issues: [],
      summaryOnly: false,
      message:
        raw.status === 'INFEASIBLE'
          ? 'No valid timetable exists with the current data and hard constraints.'
          : 'The solver timed out before finding a complete timetable.',
    };
  }

  const mapVersion = (item, idx) => {
    if (!item || typeof item !== 'object') return null;
    const assignments = Array.isArray(item.assignments) ? item.assignments : null;
    const hasEmbeddedViews = item.views && typeof item.views === 'object' && Object.keys(item.views).length > 0;
    const views = hasEmbeddedViews
      ? item.views
      : assignments
        ? buildViewsFromAssignments(assignments, input)
        : null;

    return {
      index: idx,
      label: idx === 0 ? 'Version 1 (Best)' : `Version ${idx + 1}`,
      signature: item.signature || `v${idx + 1}`,
      cost: item.cost ?? null,
      metrics: item.metrics || null,
      assignments,
      views,
      hasSchedule: Boolean(views || assignments),
    };
  };

  // Shape A: raw generateTimetable() response
  if (raw.status === 'SOLVED' || raw.best) {
    const rawList = [raw.best, ...(Array.isArray(raw.alternatives) ? raw.alternatives : [])].filter(Boolean);
    const versions = rawList.map(mapVersion).filter(Boolean);
    return {
      status: versions.length ? 'SOLVED' : 'EMPTY',
      key: raw.key || null,
      fromCache: Boolean(raw.fromCache),
      pickedSignature: raw.pickedResult?.signature || versions[0]?.signature || null,
      versions,
      report: raw.report || null,
      stats: raw.stats || null,
      issues: [],
      summaryOnly: false,
      message: versions.length ? null : 'Solver reported SOLVED, but returned no timetable versions.',
    };
  }

  // Shape B: TimetableService entry ({ allResults, bestResult, pickedResult })
  if (Array.isArray(raw.allResults) || raw.bestResult) {
    const rawList = Array.isArray(raw.allResults) && raw.allResults.length
      ? raw.allResults
      : [raw.bestResult].filter(Boolean);
    const versions = rawList.map(mapVersion).filter(Boolean);
    return {
      status: versions.length ? 'SOLVED' : 'EMPTY',
      key: raw.key || null,
      fromCache: Boolean(raw.fromCache),
      pickedSignature: raw.pickedResult?.signature || null,
      versions,
      report: raw.report || null,
      stats: raw.stats || null,
      issues: [],
      summaryOnly: false,
      message: versions.length ? null : 'Cached timetable entry contains no versions.',
    };
  }

  // Shape C: express-server.js POST /timetables summary
  if (raw.key && Array.isArray(raw.alternatives)) {
    const versions = raw.alternatives.map(mapVersion).filter(Boolean);
    return {
      status: versions.length ? 'SOLVED' : 'EMPTY',
      key: raw.key,
      fromCache: Boolean(raw.fromCache),
      pickedSignature: raw.picked || null,
      versions,
      report: {
        requests: raw.requests || [],
        relaxations: raw.relaxations || [],
      },
      stats: raw.stats || null,
      issues: [],
      summaryOnly: versions.some((v) => !v.hasSchedule),
      message: versions.length ? null : 'Backend returned a cache key with no timetable versions.',
    };
  }

  return {
    status: 'EMPTY',
    key: null,
    fromCache: false,
    pickedSignature: null,
    versions: [],
    report: null,
    stats: null,
    issues: [],
    summaryOnly: false,
    message: raw.message || raw.error || 'No recognizable timetable data was returned by the backend.',
  };
}

export function exportViewToCSV(view, versionLabel = 'Timetable') {
  if (!view || !Array.isArray(view.days) || !Array.isArray(view.periods)) return null;
  const esc = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = [[`${versionLabel} — ${view.label || view.id}`, ...view.days].map(esc).join(',')];

  view.periods.forEach((period, pi) => {
    const cells = view.days.map((_, di) => {
      if (period.isBreak) return 'BREAK';
      const entries = view.grid?.[di]?.[pi] || [];
      if (!entries.length) return '';
      return entries
        .map((e) => {
          const batches = Array.isArray(e.batches) ? `[${e.batches.join(',')}]` : '';
          const teachers = Array.isArray(e.teachers) && e.teachers.length ? ` (${e.teachers.join('/')})` : '';
          const rooms = Array.isArray(e.rooms) && e.rooms.length ? ` @${e.rooms.join('/')}` : '';
          const cont = e.isStart === false ? ' (cont.)' : '';
          return `${e.subject || e.course}${batches}${teachers}${rooms}${cont}`;
        })
        .join(' | ');
    });
    rows.push([period.label || period.id, ...cells].map(esc).join(','));
  });

  return rows.join('\n');
}
