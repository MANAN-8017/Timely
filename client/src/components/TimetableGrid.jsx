import React, { useState } from 'react';
import { Download, X, MapPin, User, Users, Clock, Coffee } from 'lucide-react';
import { exportViewToCSV } from '../utils/timetableSolver.js';

const KIND_CARD = {
  LECTURE: {
    box: 'bg-white border border-slate-200 border-l-4 border-l-blue-600 hover:border-blue-300 hover:shadow-md',
    pill: 'bg-blue-50 text-blue-700 border border-blue-200',
    dot: 'bg-blue-600',
  },
  LAB: {
    box: 'bg-white border border-slate-200 border-l-4 border-l-emerald-600 hover:border-emerald-300 hover:shadow-md',
    pill: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    dot: 'bg-emerald-600',
  },
  TUTORIAL: {
    box: 'bg-white border border-slate-200 border-l-4 border-l-amber-500 hover:border-amber-300 hover:shadow-md',
    pill: 'bg-amber-50 text-amber-800 border border-amber-200',
    dot: 'bg-amber-500',
  },
};

export function TimetableGrid({ view, title, subtitle, filenamePrefix = 'timetable' }) {
  const [selectedCell, setSelectedCell] = useState(null);

  if (!view || !Array.isArray(view.days) || !Array.isArray(view.periods)) {
    return null;
  }

  const handleExportCSV = () => {
    const csv = exportViewToCSV(view, title || view.label || view.id);
    if (!csv) return;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filenamePrefix}_${view.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="tm-card overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-white">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            {title || view.label || view.id}
          </h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
              Lecture
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" />
              Lab
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
              Tutorial
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse min-w-[780px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="w-28 px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider border-r border-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Period
                </span>
              </th>
              {view.days.map((day) => (
                <th
                  key={day}
                  className="px-3 py-3 text-center text-xs font-bold text-slate-700 uppercase tracking-wider border-r border-slate-200 last:border-r-0"
                >
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.periods.map((period, pi) => {
              if (period.isBreak) {
                return (
                  <tr key={period.id} className="tm-break-row border-b border-slate-200">
                    <td className="px-4 py-2.5 text-xs font-semibold text-slate-500 border-r border-slate-200">
                      {period.id}
                    </td>
                    <td
                      colSpan={view.days.length}
                      className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-500"
                    >
                      <span className="inline-flex items-center gap-2 bg-white/80 px-3 py-0.5 rounded-full border border-slate-200">
                        <Coffee className="w-3.5 h-3.5 text-amber-600" />
                        {period.label || 'Break'}
                      </span>
                    </td>
                  </tr>
                );
              }

              return (
                <tr key={period.id} className="border-b border-slate-200/90 last:border-b-0 align-top">
                  <td className="px-4 py-3 bg-slate-50/80 border-r border-slate-200">
                    <div className="text-xs font-bold text-slate-800">{period.id}</div>
                    {period.label && period.label !== period.id && (
                      <div className="text-[11px] text-slate-400 mt-0.5">{period.label}</div>
                    )}
                  </td>
                  {view.days.map((day, di) => {
                    const entries = view.grid?.[di]?.[pi] || [];
                    return (
                      <td
                        key={`${day}-${period.id}`}
                        className="p-2 border-r border-slate-100 last:border-r-0 min-w-[145px] bg-slate-50/20"
                      >
                        {entries.length === 0 ? (
                          <div className="h-[68px] rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-[11px] font-medium text-slate-300">
                            Free
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {entries.map((entry, ei) => {
                              const kind = entry.kind || 'LECTURE';
                              const style = KIND_CARD[kind] || KIND_CARD.LECTURE;
                              const audienceTag =
                                Array.isArray(entry.batches) && entry.batches.length
                                  ? entry.batches.join(', ')
                                  : Array.isArray(entry.audience) && entry.audience.length
                                    ? entry.audience.join(', ')
                                    : null;

                              return (
                                <button
                                  key={`${entry.session || entry.course}-${ei}`}
                                  type="button"
                                  onClick={() => setSelectedCell({ day, period, entry })}
                                  className={`w-full text-left rounded-xl p-2.5 transition-all cursor-pointer ${style.box} ${
                                    entry.isStart === false ? 'opacity-85 border-dashed' : ''
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1.5 mb-1">
                                    <span className="font-bold text-xs text-slate-900 truncate">
                                      {entry.subject || entry.course}
                                    </span>
                                    <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase shrink-0 ${style.pill}`}>
                                      {entry.isStart === false ? 'cont.' : kind.slice(0, 3)}
                                    </span>
                                  </div>
                                  {audienceTag && (
                                    <div className="text-[10px] font-medium text-slate-500 truncate mb-1 flex items-center gap-1">
                                      <Users className="w-2.5 h-2.5 shrink-0" />
                                      <span className="truncate">{audienceTag}</span>
                                    </div>
                                  )}
                                  <div className="flex items-center justify-between gap-1.5 text-[10px] text-slate-600 pt-1 border-t border-slate-100">
                                    <span className="inline-flex items-center gap-1 truncate font-medium">
                                      <User className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                                      <span className="truncate">{(entry.teachers || []).join(', ') || '—'}</span>
                                    </span>
                                    {(entry.rooms || []).length > 0 && (
                                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[9px] font-semibold shrink-0">
                                        <MapPin className="w-2.5 h-2.5" />
                                        {entry.rooms.join(', ')}
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Session Detail Modal */}
      {selectedCell && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedCell(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      (KIND_CARD[selectedCell.entry.kind] || KIND_CARD.LECTURE).dot
                    }`}
                  />
                  <h4 className="text-base font-bold text-slate-900">
                    {selectedCell.entry.subject || selectedCell.entry.course}
                  </h4>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedCell.day} · {selectedCell.period.label || selectedCell.period.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCell(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5">
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">Type &amp; Duration</dt>
                  <dd className="text-slate-900 font-semibold">
                    {selectedCell.entry.kind} · {selectedCell.entry.duration || 1} hr(s)
                  </dd>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">Room / Lab</dt>
                  <dd className="text-slate-900 font-semibold font-mono">
                    {(selectedCell.entry.rooms || []).join(', ') || 'Unassigned'}
                  </dd>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">Teachers</dt>
                  <dd className="text-slate-900 font-semibold">
                    {(selectedCell.entry.teachers || []).join(', ') || 'None'}
                  </dd>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">Audience / Batches</dt>
                  <dd className="text-slate-800 text-xs font-mono">
                    {Array.isArray(selectedCell.entry.audience) && selectedCell.entry.audience.length
                      ? selectedCell.entry.audience.join(', ')
                      : Array.isArray(selectedCell.entry.batches)
                        ? selectedCell.entry.batches.join(', ')
                        : selectedCell.entry.batches || '—'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TimetableGrid;
