import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, AlertTriangle, XCircle, Clock, Users, GraduationCap, Building2, LayoutGrid, Sparkles, FileJson, RefreshCw, Columns3 } from 'lucide-react';
import TimetableGrid from '../TimetableGrid.jsx';
import SolverReportPanel from './SolverReportPanel.jsx';

const AUDIENCE_TABS = [
  { id: 'master', label: 'Master (Divisions)', icon: LayoutGrid },
  { id: 'students', label: 'Students (Batches)', icon: GraduationCap },
  { id: 'teachers', label: 'Teachers', icon: Users },
  { id: 'rooms', label: 'Rooms & Labs', icon: Building2 },
];

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function TimetableViewer({ normalized, onPickVersion, onFetchFullEntry, pickingIndex, onGoToGenerator }) {
  const [selectedVersionIdx, setSelectedVersionIdx] = useState(0);
  const [audienceKind, setAudienceKind] = useState('master');
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [showCompareTable, setShowCompareTable] = useState(true);

  const versions = useMemo(() => normalized?.versions || [], [normalized]);
  const safeVersionIdx = selectedVersionIdx < versions.length ? selectedVersionIdx : 0;
  const activeVersion = versions[safeVersionIdx] || null;

  const audienceMap = useMemo(() => {
    const views = activeVersion?.views;
    if (!views || typeof views !== 'object') return {};
    return views[audienceKind] && typeof views[audienceKind] === 'object'
      ? views[audienceKind]
      : {};
  }, [activeVersion, audienceKind]);

  const entityIds = useMemo(() => Object.keys(audienceMap), [audienceMap]);
  const activeEntityId = entityIds.includes(selectedEntityId) ? selectedEntityId : entityIds[0] || '';
  const activeView = activeEntityId ? audienceMap[activeEntityId] : null;

  if (!normalized) {
    return (
      <div className="tm-card p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">No Timetables Generated Yet</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
          Configure your time grid, divisions, rooms, teachers, courses, and teacher requests in the Generator tab to solve and compare up to 3 timetable versions.
        </p>
        {onGoToGenerator && (
          <button
            type="button"
            onClick={onGoToGenerator}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 shadow-sm transition-colors"
          >
            <Calendar className="w-4 h-4" />
            Open Generator
          </button>
        )}
      </div>
    );
  }

  if (normalized.status !== 'SOLVED' || versions.length === 0) {
    const statusConfig = {
      INVALID_INPUT: {
        title: 'Invalid Dataset or Constraints',
        icon: XCircle,
        wrapper: 'bg-rose-50 border-rose-200 border-l-4 border-l-rose-600',
        text: 'text-rose-900',
        sub: 'text-rose-700',
      },
      INFEASIBLE: {
        title: 'No Feasible Timetable Found',
        icon: AlertTriangle,
        wrapper: 'bg-amber-50 border-amber-200 border-l-4 border-l-amber-500',
        text: 'text-amber-900',
        sub: 'text-amber-800',
      },
      TIMEOUT: {
        title: 'Solver Timed Out',
        icon: Clock,
        wrapper: 'bg-orange-50 border-orange-200 border-l-4 border-l-orange-500',
        text: 'text-orange-900',
        sub: 'text-orange-800',
      },
      EMPTY: {
        title: 'No Timetable Data Returned',
        icon: AlertTriangle,
        wrapper: 'bg-slate-50 border-slate-200 border-l-4 border-l-slate-500',
        text: 'text-slate-900',
        sub: 'text-slate-600',
      },
    };
    const cfg = statusConfig[normalized.status] || statusConfig.EMPTY;
    const StatusIcon = cfg.icon;

    return (
      <div className="space-y-6">
        <div className={`rounded-2xl border p-6 shadow-sm ${cfg.wrapper}`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <StatusIcon className={`w-6 h-6 mt-0.5 shrink-0 ${cfg.text}`} />
              <div>
                <h3 className={`text-lg font-bold ${cfg.text}`}>{cfg.title}</h3>
                <p className={`text-sm mt-1 ${cfg.sub}`}>
                  {normalized.message || 'The solver did not return any timetable versions.'}
                </p>
              </div>
            </div>
            {onGoToGenerator && (
              <button
                type="button"
                onClick={onGoToGenerator}
                className="px-4 py-2 text-sm font-semibold bg-white border border-slate-300 text-slate-800 rounded-xl hover:bg-slate-50 shadow-sm"
              >
                Adjust Constraints &amp; Retry
              </button>
            )}
          </div>
        </div>
        <SolverReportPanel normalized={normalized} onGoToGenerator={onGoToGenerator} />
      </div>
    );
  }

  const handleExportJSON = () => {
    triggerDownload(
      JSON.stringify(activeVersion || normalized, null, 2),
      `timetable_${activeVersion?.signature || 'result'}.json`,
      'application/json'
    );
  };

  const isPicked = (v) =>
    normalized.pickedSignature && v.signature === normalized.pickedSignature;

  return (
    <div className="space-y-6">
      {/* Version Comparison & Selector Container */}
      <div className="tm-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">
                Generated Timetable Versions ({versions.length})
              </h2>
              {normalized.fromCache && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                  From Cache
                </span>
              )}
              {normalized.key && (
                <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                  key: {normalized.key.slice(0, 12)}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Compare every distinct solution side by side and publish the best schedule to Faculty &amp; Student dashboards.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCompareTable((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              <Columns3 className="w-3.5 h-3.5" />
              {showCompareTable ? 'Hide Comparison' : 'Compare Versions'}
            </button>
            <button
              type="button"
              onClick={handleExportJSON}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm"
            >
              <FileJson className="w-3.5 h-3.5" />
              Export JSON
            </button>
          </div>
        </div>

        {/* Version Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {versions.map((v, idx) => {
            const active = idx === safeVersionIdx;
            const picked = isPicked(v);
            const m = v.metrics;
            return (
              <div
                key={`${v.signature}-${idx}`}
                onClick={() => setSelectedVersionIdx(idx)}
                className={`cursor-pointer rounded-2xl border overflow-hidden transition-all ${
                  active
                    ? 'border-blue-500 ring-2 ring-blue-100 bg-white shadow-md'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
                }`}
              >
                <div
                  className={`h-1.5 w-full ${
                    picked ? 'bg-emerald-500' : active ? 'bg-blue-600' : idx === 0 ? 'bg-blue-400' : 'bg-slate-200'
                  }`}
                />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-slate-900">{v.label}</span>
                        {idx === 0 && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                            <Sparkles className="w-2.5 h-2.5" />
                            TOP
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">sig: {v.signature}</p>
                    </div>
                    {picked && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Published
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 my-3 text-center">
                    <div className="bg-slate-50 rounded-xl border border-slate-100 py-2 px-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Cost</p>
                      <p className="text-base font-extrabold text-slate-900 tm-tabular">
                        {v.cost !== null ? Number(v.cost).toFixed(1) : '—'}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-xl border border-slate-100 py-2 px-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Stu Gaps</p>
                      <p className="text-base font-extrabold text-slate-900 tm-tabular">{m?.studentGaps ?? '—'}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl border border-slate-100 py-2 px-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Tch Gaps</p>
                      <p className="text-base font-extrabold text-slate-900 tm-tabular">{m?.teacherGaps ?? '—'}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-medium text-slate-500">
                      {Array.isArray(v.assignments) ? `${v.assignments.length} sessions` : v.hasSchedule ? 'Schedule ready' : 'Summary only'}
                    </span>
                    {onPickVersion && (
                      <button
                        type="button"
                        disabled={picked || pickingIndex === idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          onPickVersion(idx, v);
                        }}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                          picked
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm disabled:opacity-50'
                        }`}
                      >
                        {pickingIndex === idx ? 'Publishing...' : picked ? 'Live' : 'Publish This'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary-Only Prompt */}
        {normalized.summaryOnly && !activeVersion?.hasSchedule && (
          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-blue-900">
              The backend returned a cache summary without the full session assignments. Load the full entry to inspect all {versions.length} grids.
            </p>
            {onFetchFullEntry && normalized.key && (
              <button
                type="button"
                onClick={() => onFetchFullEntry(normalized.key)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Load Full Entry
              </button>
            )}
          </div>
        )}

        {/* Side-by-Side Comparison Table */}
        {showCompareTable && versions.length > 0 && (
          <div className="mt-5 overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-bold">Quality Metric</th>
                  {versions.map((v, idx) => (
                    <th key={idx} className="px-4 py-3 font-bold">
                      {v.label}
                      {isPicked(v) ? ' ★' : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                <tr>
                  <td className="px-4 py-2.5 font-medium text-slate-700">Signature</td>
                  {versions.map((v, idx) => (
                    <td key={idx} className="px-4 py-2.5 font-mono text-slate-500">{v.signature}</td>
                  ))}
                </tr>
                <tr className="bg-slate-50/40">
                  <td className="px-4 py-2.5 font-medium text-slate-700">Total Soft Cost (lower is better)</td>
                  {versions.map((v, idx) => (
                    <td key={idx} className="px-4 py-2.5 font-bold text-blue-700 tm-tabular">
                      {v.cost !== null ? Number(v.cost).toFixed(2) : '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-slate-700">Student Gaps (per week)</td>
                  {versions.map((v, idx) => (
                    <td key={idx} className="px-4 py-2.5 text-slate-700 tm-tabular">{v.metrics?.studentGaps ?? '—'}</td>
                  ))}
                </tr>
                <tr className="bg-slate-50/40">
                  <td className="px-4 py-2.5 font-medium text-slate-700">Student Leading Free Periods</td>
                  {versions.map((v, idx) => (
                    <td key={idx} className="px-4 py-2.5 text-slate-700 tm-tabular">
                      {v.metrics?.studentLeadingFreePeriods ?? '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-slate-700">Teacher Gaps (per week)</td>
                  {versions.map((v, idx) => (
                    <td key={idx} className="px-4 py-2.5 text-slate-700 tm-tabular">{v.metrics?.teacherGaps ?? '—'}</td>
                  ))}
                </tr>
                <tr className="bg-slate-50/40">
                  <td className="px-4 py-2.5 font-medium text-slate-700">Teacher Campus Days</td>
                  {versions.map((v, idx) => (
                    <td key={idx} className="px-4 py-2.5 text-slate-700 tm-tabular">{v.metrics?.teacherDays ?? '—'}</td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-slate-700">Same-Day Course Repeats</td>
                  {versions.map((v, idx) => (
                    <td key={idx} className="px-4 py-2.5 text-slate-700 tm-tabular">{v.metrics?.sameDayRepeats ?? '—'}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audience Controls Bar */}
      <div className="tm-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="tm-segmented flex flex-wrap items-center gap-1">
          {AUDIENCE_TABS.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = audienceKind === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setAudienceKind(tab.id);
                  setSelectedEntityId('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="entity-select" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Viewing:
          </label>
          <select
            id="entity-select"
            value={activeEntityId}
            onChange={(e) => setSelectedEntityId(e.target.value)}
            disabled={entityIds.length === 0}
            className="text-sm font-medium border border-slate-300 rounded-xl px-3.5 py-2 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
          >
            {entityIds.length === 0 ? (
              <option value="">No entries available</option>
            ) : (
              entityIds.map((id) => (
                <option key={id} value={id}>
                  {audienceMap[id]?.label || id} ({id})
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Shared Modern Grid */}
      {!activeView ? (
        <div className="tm-card p-10 text-center text-sm text-slate-500">
          No <strong>{audienceKind}</strong> schedule grid is available for{' '}
          <strong>{activeVersion?.label || 'this version'}</strong>.
        </div>
      ) : (
        <TimetableGrid
          view={activeView}
          title={`${activeVersion.label} — ${activeView.label || activeView.id}`}
          subtitle="Click any session card to inspect teachers, rooms, batches, and duration."
          filenamePrefix={`${activeVersion?.signature || 'timetable'}_${audienceKind}`}
        />
      )}
    </div>
  );
}

export default TimetableViewer;
