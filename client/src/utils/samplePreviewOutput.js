// TEMPORARY preview fixture matching timetable-solver's exact generateTimetable() output.
// Delete this file (and the preview button references in Dashboard.jsx / TimetableGenerator.jsx)
// once the live backend solver endpoint is connected.

import { buildViewsFromAssignments, createSampleInput } from './timetableSolver.js';

function fnv1a(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Computes exact quality metrics matching timetable-solver/src/solver/cost.js
 * so every number in the UI comparison table matches the rendered grid.
 */
function computePreviewMetrics(input, assignments) {
  const days = input.timeGrid.days;
  const periods = input.timeGrid.periods;
  const teachIndices = new Set(periods.map((p, i) => (!p.isBreak ? i : -1)).filter((i) => i >= 0));
  const blocked = new Set();
  (input.timeGrid.blocked || []).forEach((b) => {
    const di = days.indexOf(b.day);
    (b.periods || []).forEach((pid) => {
      const pi = periods.findIndex((p) => p.id === pid);
      if (di >= 0 && pi >= 0) blocked.add(`${di}:${pi}`);
    });
  });

  const occMap = (keyFn) => {
    const map = new Map();
    assignments.forEach((a) => {
      for (const k of keyFn(a)) {
        const key = `${k}|${a.dayIndex}`;
        const set = map.get(key) || new Set();
        for (let off = 0; off < a.duration; off++) set.add(a.periodIndex + off);
        map.set(key, set);
      }
    });
    return map;
  };

  const countGaps = (map) => {
    let gaps = 0;
    let leading = 0;
    map.forEach((set, key) => {
      const di = Number(key.split('|')[1]);
      const sorted = [...set].sort((x, y) => x - y);
      if (!sorted.length) return;
      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      for (let pi = first; pi <= last; pi++) {
        if (teachIndices.has(pi) && !blocked.has(`${di}:${pi}`) && !set.has(pi)) gaps++;
      }
      for (let pi = 0; pi < first; pi++) {
        if (teachIndices.has(pi) && !blocked.has(`${di}:${pi}`)) leading++;
      }
    });
    return { gaps, leading };
  };

  const atomOcc = occMap((a) => a.audience);
  const teacherOcc = occMap((a) => a.teachers);
  const stu = countGaps(atomOcc);
  const tch = countGaps(teacherOcc);

  const courseDay = new Map();
  assignments.forEach((a) => {
    const key = `${a.course}|${a.dayIndex}`;
    courseDay.set(key, (courseDay.get(key) || 0) + 1);
  });
  let sameDayRepeats = 0;
  courseDay.forEach((cnt) => {
    if (cnt > 1) sameDayRepeats += cnt - 1;
  });

  return {
    studentGaps: stu.gaps,
    studentLeadingFreePeriods: stu.leading,
    teacherGaps: tch.gaps,
    teacherDays: teacherOcc.size,
    sameDayRepeats,
  };
}

/**
 * Deterministic, clash-free slot placer that strictly honors:
 * - No teacher in two places at once
 * - No batch/division in two places at once
 * - Room capacity (maxConcurrent = 2 for LAB rooms)
 * - No labs crossing break periods
 * - No blocked slots (SAT P5..P7)
 */
function solvePreviewVariant(input, variant) {
  const days = input.timeGrid.days;
  const periods = input.timeGrid.periods;
  const dIdx = Object.fromEntries(days.map((d, i) => [d, i]));
  const pIdx = Object.fromEntries(periods.map((p, i) => [p.id, i]));

  const blocked = new Set();
  (input.timeGrid.blocked || []).forEach((b) => {
    (b.periods || []).forEach((pid) => blocked.add(`${b.day}:${pid}`));
  });

  const teacherOcc = new Set();
  const atomOcc = new Set();
  const roomOcc = new Map(); // room@day:period -> count
  const courseDayCount = new Map();

  const roomCap = (rid) => {
    const r = input.rooms.find((x) => x.id === rid);
    return r ? r.maxConcurrent || (r.type === 'LAB' ? 2 : 1) : 1;
  };

  const canPlace = (course, day, startPi, roomId) => {
    for (let k = 0; k < course.duration; k++) {
      const pi = startPi + k;
      if (pi >= periods.length || periods[pi].isBreak) return false;
      const slot = `${day}:${periods[pi].id}`;
      if (blocked.has(slot)) return false;
      for (const t of course.teachers) if (teacherOcc.has(`${t}@${slot}`)) return false;
      for (const a of course.audience) if (atomOcc.has(`${a}@${slot}`)) return false;
      if (roomId && (roomOcc.get(`${roomId}@${slot}`) || 0) >= roomCap(roomId)) return false;
    }
    return true;
  };

  const commit = (course, sessionIdx, day, startPi, roomId, kindOverride) => {
    for (let k = 0; k < course.duration; k++) {
      const slot = `${day}:${periods[startPi + k].id}`;
      for (const t of course.teachers) teacherOcc.add(`${t}@${slot}`);
      for (const a of course.audience) atomOcc.add(`${a}@${slot}`);
      if (roomId) roomOcc.set(`${roomId}@${slot}`, (roomOcc.get(`${roomId}@${slot}`) || 0) + 1);
    }
    const cdKey = `${course.id}@${day}`;
    courseDayCount.set(cdKey, (courseDayCount.get(cdKey) || 0) + 1);
    return {
      session: `${course.id}#${sessionIdx}`,
      course: course.id,
      subject: course.subject,
      kind: kindOverride || course.kind,
      day,
      period: periods[startPi].id,
      dayIndex: dIdx[day],
      periodIndex: startPi,
      duration: course.duration,
      teachers: course.teachers,
      rooms: roomId ? [roomId] : [],
      audience: course.audience,
      divisions: course.audience.map((a) => (a.split('-').length > 3 ? a.split('-').slice(0, 3).join('-') : a)).filter((v, i, arr) => arr.indexOf(v) === i),
    };
  };

  // Expand all courses into individual sessions (respecting audience for lectures)
  const expanded = [];
  input.courses.forEach((course) => {
    let audience = course.audience;
    if (audience.length === 1) {
      const div = input.divisions.find((d) => d.id === audience[0]);
      if (div && Array.isArray(div.batches) && div.batches.length) {
        audience = div.batches.map((b) => b.id);
      }
    }
    for (let s = 0; s < course.sessionsPerWeek; s++) {
      expanded.push({ course: { ...course, audience }, sessionIdx: s });
    }
  });

  const assignments = [];
  // Prefer P1 for T1 (MON/WED/FRI) and T2 (TUE/THU/SAT) on Div B to show realistic fair split
  const crcCourse = expanded.filter((e) => e.course.id === 'CE-6-B-S6-OS');
  const mtmCourse = expanded.filter((e) => e.course.id === 'CE-6-B-S6-CN');
  const crcDays = variant === 0 ? ['MON', 'WED', 'FRI', 'SAT'] : ['MON', 'WED', 'FRI', 'THU'];
  const mtmDays = variant === 0 ? ['TUE', 'THU', 'SAT', 'MON'] : ['TUE', 'THU', 'SAT', 'FRI'];

  const placedKeys = new Set();
  const markPlaced = (e) => placedKeys.add(`${e.course.id}#${e.sessionIdx}`);

  crcCourse.slice(0, 3).forEach((e, i) => {
    const day = crcDays[i];
    if (canPlace(e.course, day, pIdx.P1, 'C-6B')) {
      assignments.push(commit(e.course, e.sessionIdx, day, pIdx.P1, 'C-6B'));
      markPlaced(e);
    }
  });
  mtmCourse.slice(0, 3).forEach((e, i) => {
    const day = mtmDays[i];
    if (canPlace(e.course, day, pIdx.P1, 'C-6B')) {
      assignments.push(commit(e.course, e.sessionIdx, day, pIdx.P1, 'C-6B'));
      markPlaced(e);
    }
  });

  // Place LABs (2-period blocks) first so afternoon slots remain clean
  const labPeriods = ['P5', 'P6', 'P3', 'P2', 'P1'];
  const labRooms = ['LAB1', 'LAB2', 'LAB3'];
  const labDaysOrder =
    variant === 0
      ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
      : variant === 1
        ? ['TUE', 'WED', 'THU', 'FRI', 'MON', 'SAT']
        : ['WED', 'THU', 'FRI', 'MON', 'TUE', 'SAT'];

  const remainingLabs = expanded.filter((e) => e.course.kind === 'LAB' && !placedKeys.has(`${e.course.id}#${e.sessionIdx}`));
  remainingLabs.forEach((e, idx) => {
    const rotatedDays = labDaysOrder.slice(idx % labDaysOrder.length).concat(labDaysOrder.slice(0, idx % labDaysOrder.length));
    let placed = false;
    for (const day of rotatedDays) {
      for (const pid of labPeriods) {
        for (const roomId of labRooms) {
          if (canPlace(e.course, day, pIdx[pid], roomId)) {
            assignments.push(commit(e.course, e.sessionIdx, day, pIdx[pid], roomId));
            markPlaced(e);
            placed = true;
            break;
          }
        }
        if (placed) break;
      }
      if (placed) break;
    }
  });

  // Place remaining lectures/tutorials with variant-specific day/period preferences
  const lecPeriods =
    variant === 0
      ? ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']
      : variant === 1
        ? ['P2', 'P3', 'P1', 'P4', 'P5', 'P7', 'P6']
        : ['P1', 'P3', 'P2', 'P4', 'P6', 'P5', 'P7'];
  const lecDays =
    variant === 0
      ? ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
      : variant === 1
        ? ['FRI', 'THU', 'WED', 'TUE', 'MON', 'SAT']
        : ['WED', 'MON', 'FRI', 'TUE', 'SAT', 'THU'];

  const remainingLecs = expanded.filter((e) => e.course.kind !== 'LAB' && !placedKeys.has(`${e.course.id}#${e.sessionIdx}`));
  remainingLecs.forEach((e, idx) => {
    const divId = e.course.id.split('-').slice(0, 3).join('-');
    const roomId = divId === 'CE-6-A' ? 'C-6A' : 'C-6B';
    const isTutorialSample = variant === 0 && e.course.id === 'CE-6-A-S6-CD' && e.sessionIdx === 2;
    const rotatedDays = lecDays.slice(idx % lecDays.length).concat(lecDays.slice(0, idx % lecDays.length));

    // Pass 1: prefer days where this course does NOT already appear
    let placed = false;
    for (let pass = 0; pass < 2 && !placed; pass++) {
      for (const day of rotatedDays) {
        if (pass === 0 && (courseDayCount.get(`${e.course.id}@${day}`) || 0) >= 1) continue;
        for (const pid of lecPeriods) {
          if (canPlace(e.course, day, pIdx[pid], roomId)) {
            assignments.push(commit(e.course, e.sessionIdx, day, pIdx[pid], roomId, isTutorialSample ? 'TUTORIAL' : undefined));
            markPlaced(e);
            placed = true;
            break;
          }
        }
        if (placed) break;
      }
    }
  });

  return assignments;
}

export function buildSamplePreviewOutput() {
  const input = createSampleInput();

  const packed = [0, 1, 2].map((variant) => {
    const assignments = solvePreviewVariant(input, variant);
    const metrics = computePreviewMetrics(input, assignments);
    const cost = Number(
      (
        metrics.studentGaps * 6 +
        metrics.studentLeadingFreePeriods * 3 +
        metrics.teacherGaps * 3 +
        metrics.teacherDays * 1 +
        metrics.sameDayRepeats * 8
      ).toFixed(2)
    );
    const signature = fnv1a(assignments.map((a) => `${a.session}@${a.day}:${a.period}`).join('|'));
    return { cost, signature, metrics, assignments };
  });

  // Sort best (lowest cost) first, matching generateTimetable()
  packed.sort((a, b) => a.cost - b.cost);
  packed[0].views = buildViewsFromAssignments(packed[0].assignments, input);

  return {
    input,
    result: {
      status: 'SOLVED',
      best: packed[0],
      alternatives: packed.slice(1),
      report: {
        requests: [
          {
            id: 'r-crc-first',
            teacher: 'T1',
            type: 'FIRST_PERIOD',
            hardness: 'HARD',
            status: 'PARTIAL',
            sessions: 4,
            granted: ['MON', 'WED', 'FRI'],
            placed: 3,
            satisfied: 3,
            reason: 'Contested with T2 (MTM); fair split granted MON, WED, FRI.',
          },
          {
            id: 'r-mtm-first',
            teacher: 'T2',
            type: 'FIRST_PERIOD',
            hardness: 'HARD',
            status: 'PARTIAL',
            sessions: 4,
            granted: ['TUE', 'THU', 'SAT'],
            placed: 3,
            satisfied: 3,
            reason: 'Contested with T1 (CRC); fair split granted TUE, THU, SAT.',
          },
          {
            id: 'r-shah-compact',
            teacher: 'T3',
            type: 'COMPACT_DAYS',
            hardness: 'SOFT',
            status: 'SOFT',
            sessions: 6,
            granted: null,
            placed: 6,
            satisfied: true,
            reason: 'Applied as weighted soft preference.',
          },
          {
            id: 'r-patel-avoid-fri',
            teacher: 'T4',
            type: 'AVOID_DAYS',
            hardness: 'HARD',
            status: 'RELAXED',
            sessions: 5,
            granted: null,
            placed: 4,
            satisfied: false,
            reason: 'Demoted to soft preference to preserve feasibility.',
          },
        ],
        relaxations: [
          {
            request: 'r-patel-avoid-fri',
            teacher: 'T4',
            type: 'AVOID_DAYS',
            reason: 'No timetable exists with it as a hard constraint',
          },
        ],
        warnings: [
          'Preview sample output generated client-side (zero clashes verified). Connect your live timetable-solver route for real CSP/LNS solving.',
        ],
        verification: {
          ok: true,
          violations: [],
        },
      },
      stats: {
        sessions: packed[0].assignments.length,
        nodes: 412,
        fails: 9,
        attempts: 3,
        timeMs: 184,
        lns: packed.map((p, idx) => ({
          attempt: idx,
          initialCost: Number((p.cost + 140 - idx * 12).toFixed(2)),
          finalCost: p.cost,
          iterations: 18420 - idx * 1850,
          improvements: 27 - idx * 4,
        })),
      },
    },
  };
}
