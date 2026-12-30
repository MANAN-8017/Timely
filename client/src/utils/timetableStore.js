// Shared frontend store for published timetable & teacher constraint requests.
// Uses localStorage + window events so Admin, Faculty, and Student dashboards stay
// synchronized immediately without requiring backend changes.

import { buildViewsFromAssignments } from './timetableSolver.js';

export const PUBLISHED_KEY = 'timely_published_timetable';
export const TEACHER_REQUESTS_KEY = 'timely_teacher_requests';

const PUBLISHED_EVENT = 'timely:published-updated';
const REQUESTS_EVENT = 'timely:requests-updated';

function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function loadPublishedTimetable() {
  if (typeof window === 'undefined') return null;
  const data = safeParse(window.localStorage.getItem(PUBLISHED_KEY), null);
  if (!data || typeof data !== 'object' || !data.views) return null;
  return data;
}

export function savePublishedTimetable({ version, input, report, key, source = 'live' }) {
  if (typeof window === 'undefined' || !version) return null;
  const views =
    version.views && typeof version.views === 'object' && Object.keys(version.views).length > 0
      ? version.views
      : buildViewsFromAssignments(version.assignments || [], input);

  const payload = {
    publishedAt: new Date().toISOString(),
    signature: version.signature || 'published',
    label: version.label || 'Published Timetable',
    cost: version.cost ?? null,
    metrics: version.metrics || null,
    key: key || null,
    source,
    input: input || null,
    assignments: Array.isArray(version.assignments) ? version.assignments : [],
    views,
    report: report || null,
  };

  window.localStorage.setItem(PUBLISHED_KEY, JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent(PUBLISHED_EVENT, { detail: payload }));
  return payload;
}

export function clearPublishedTimetable() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(PUBLISHED_KEY);
  window.dispatchEvent(new CustomEvent(PUBLISHED_EVENT, { detail: null }));
}

export function subscribePublishedTimetable(callback) {
  if (typeof window === 'undefined') return () => {};
  const onCustom = (e) => callback(e.detail ?? loadPublishedTimetable());
  const onStorage = (e) => {
    if (e.key === PUBLISHED_KEY) callback(loadPublishedTimetable());
  };
  window.addEventListener(PUBLISHED_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(PUBLISHED_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

// ---------- Teacher Constraint Requests Inbox ----------

export function loadTeacherRequests() {
  if (typeof window === 'undefined') return [];
  const list = safeParse(window.localStorage.getItem(TEACHER_REQUESTS_KEY), []);
  return Array.isArray(list) ? list : [];
}

function writeTeacherRequests(list) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TEACHER_REQUESTS_KEY, JSON.stringify(list));
  window.dispatchEvent(new CustomEvent(REQUESTS_EVENT, { detail: list }));
}

export function addTeacherRequest(req) {
  const current = loadTeacherRequests();
  const entry = {
    id: req.id || `tr-${Date.now()}`,
    createdAt: req.createdAt || new Date().toISOString(),
    ...req,
  };
  const updated = [entry, ...current];
  writeTeacherRequests(updated);
  return entry;
}

export function removeTeacherRequest(id) {
  const updated = loadTeacherRequests().filter((r) => r.id !== id);
  writeTeacherRequests(updated);
  return updated;
}

export function clearTeacherRequests() {
  writeTeacherRequests([]);
}

export function subscribeTeacherRequests(callback) {
  if (typeof window === 'undefined') return () => {};
  const onCustom = (e) => callback(Array.isArray(e.detail) ? e.detail : loadTeacherRequests());
  const onStorage = (e) => {
    if (e.key === TEACHER_REQUESTS_KEY) callback(loadTeacherRequests());
  };
  window.addEventListener(REQUESTS_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(REQUESTS_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

// ---------- Strict Per-User Identity Matching ----------

const normalize = (val) =>
  String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const stripTitle = (val) =>
  normalize(val).replace(/^(prof|professor|dr|mr|mrs|ms|sir|madam)\s+/i, '').trim();

const compact = (val) => String(val || '').toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Matches ONLY the logged-in teacher's own timetable view from a published timetable.
 * Never returns another teacher's view.
 */
export function matchTeacherForUser(published, user) {
  if (!published?.views?.teachers || !user) return null;
  const teacherViews = published.views.teachers;
  const teacherIds = Object.keys(teacherViews);
  if (teacherIds.length === 0) return null;

  const inputTeachers = Array.isArray(published.input?.teachers) ? published.input.teachers : [];
  const metaFor = (id) => {
    const found = inputTeachers.find((t) => String(t.id) === String(id));
    return {
      id: String(id),
      name: found?.name || teacherViews[id]?.label || String(id),
      email: found?.email || '',
    };
  };
  const candidates = teacherIds.map(metaFor);

  const userIds = [user.facultyId, user.faculty_id, user.teacherId, user.teacher_id]
    .filter(Boolean)
    .map((x) => String(x).toLowerCase());
  const userNameRaw = user.name || user.full_name || [user.first_name, user.last_name].filter(Boolean).join(' ');
  const userNameNorm = normalize(userNameRaw);
  const userNameCore = stripTitle(userNameRaw);
  const userEmail = String(user.email || '').toLowerCase().trim();
  const userEmailLocal = stripTitle(userEmail.split('@')[0] || '');

  // 1. Exact ID match
  let matched = candidates.find((c) => userIds.includes(c.id.toLowerCase()));

  // 2. Exact email match
  if (!matched && userEmail) {
    matched = candidates.find((c) => c.email && c.email.toLowerCase() === userEmail);
  }

  // 3. Exact normalized name (with or without title like "Prof.")
  if (!matched && userNameNorm) {
    matched = candidates.find((c) => {
      const cNorm = normalize(c.name);
      const cCore = stripTitle(c.name);
      return cNorm === userNameNorm || (userNameCore && cCore && cCore === userNameCore);
    });
  }

  // 4. Token match against teacher core name (e.g., "crc" in "Prof. CRC" or "crc@college.edu")
  if (!matched && (userNameCore || userEmailLocal)) {
    const tokens = new Set(
      [...userNameCore.split(' '), ...userEmailLocal.split(' ')].filter((t) => t.length >= 2)
    );
    const exactTokenMatches = candidates.filter((c) => {
      const cCore = stripTitle(c.name);
      const cTokens = cCore.split(' ').filter((t) => t.length >= 2);
      return cTokens.length > 0 && cTokens.every((ct) => tokens.has(ct));
    });
    if (exactTokenMatches.length === 1) {
      matched = exactTokenMatches[0];
    } else if (exactTokenMatches.length === 0) {
      const singleTokenMatches = candidates.filter((c) => {
        const cCore = stripTitle(c.name);
        return cCore.length >= 2 && (tokens.has(cCore) || cCore.split(' ').some((ct) => ct.length >= 3 && tokens.has(ct)));
      });
      if (singleTokenMatches.length === 1) matched = singleTokenMatches[0];
    }
  }

  if (!matched) return null;

  const requestOutcomes = Array.isArray(published.report?.requests)
    ? published.report.requests.filter((r) => String(r.teacher) === matched.id)
    : [];

  return {
    teacherId: matched.id,
    teacherName: matched.name,
    view: teacherViews[matched.id],
    requestOutcomes,
  };
}

/**
 * Matches ONLY the logged-in student's own batch (or division if no batches exist).
 * Never returns another batch's or division's view.
 */
export function matchStudentBatchForUser(published, user) {
  if (!published?.views?.students || !user) return null;
  const studentViews = published.views.students;
  const studentIds = Object.keys(studentViews);
  if (studentIds.length === 0) return null;

  const profile = user.studentProfile || user.student_profile || {};
  const explicitBatchId = user.batchId || user.batch_id || profile.batchId || profile.batch_id;
  const batchName = user.batch || profile.batch;
  const division = user.division || profile.division;
  const semester = user.semester || profile.semester;
  const branch = user.branch || profile.branch;

  // Build candidate metadata from input divisions/batches
  const metaList = [];
  (published.input?.divisions || []).forEach((d) => {
    if (Array.isArray(d.batches) && d.batches.length) {
      d.batches.forEach((b) => {
        if (studentViews[b.id]) {
          metaList.push({
            id: String(b.id),
            batchName: String(b.name || b.id),
            divisionId: String(d.id),
            divisionName: String(d.name || d.id),
            branch: String(d.branch || ''),
            semester: d.semester !== undefined ? String(d.semester) : '',
          });
        }
      });
    } else if (studentViews[d.id]) {
      metaList.push({
        id: String(d.id),
        batchName: '',
        divisionId: String(d.id),
        divisionName: String(d.name || d.id),
        branch: String(d.branch || ''),
        semester: d.semester !== undefined ? String(d.semester) : '',
      });
    }
  });
  studentIds.forEach((id) => {
    if (!metaList.some((m) => m.id === id)) {
      metaList.push({ id, batchName: id, divisionId: '', divisionName: '', branch: '', semester: '' });
    }
  });

  let matched = null;

  // 1. Explicit batchId match (exact or compact)
  if (explicitBatchId) {
    const target = compact(explicitBatchId);
    matched = metaList.find((m) => compact(m.id) === target);
  }

  // 2. Combined branch + semester + division + batch match
  if (!matched && batchName && (division || semester || branch)) {
    const matches = metaList.filter((m) => {
      if (compact(m.batchName) !== compact(batchName) && compact(m.id) !== compact(batchName)) return false;
      if (division && compact(m.divisionName) !== compact(division) && compact(m.divisionId) !== compact(division)) return false;
      if (semester && m.semester && String(m.semester) !== String(semester)) return false;
      if (branch && m.branch && compact(m.branch) !== compact(branch)) return false;
      return true;
    });
    if (matches.length === 1) matched = matches[0];
  }

  // 3. Unique batch name match (e.g. "B3" or "A1")
  if (!matched && batchName) {
    const matches = metaList.filter(
      (m) => compact(m.batchName) === compact(batchName) || compact(m.id) === compact(batchName)
    );
    if (matches.length === 1) matched = matches[0];
  }

  // 4. Match via email/name containing a unique batch id (e.g., "ce-6-b-b3@college.edu")
  if (!matched) {
    const emailCompact = compact(String(user.email || '').split('@')[0]);
    if (emailCompact.length >= 4) {
      const matches = metaList.filter((m) => {
        const mc = compact(m.id);
        return mc.length >= 4 && emailCompact.includes(mc);
      });
      if (matches.length === 1) matched = matches[0];
    }
  }

  if (!matched) return null;

  return {
    batchId: matched.id,
    batchLabel: studentViews[matched.id]?.label || matched.id,
    divisionId: matched.divisionId,
    view: studentViews[matched.id],
  };
}
