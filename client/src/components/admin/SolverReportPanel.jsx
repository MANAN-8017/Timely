import React from 'react';
import { AlertTriangle, CheckCircle2, XCircle, Clock, Info, ShieldCheck, Sparkles, Activity } from 'lucide-react';
import { REQUEST_STATUS_META } from '../../utils/timetableSolver.js';

export function SolverReportPanel({ normalized, onGoToGenerator }) {
  if (!normalized) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
        <Info className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-800 mb-1">No Solver Report Available</h3>
        <p className="text-sm text-slate-500 mb-4">
          Run the timetable generator or import a solver response to inspect constraint reports, relaxations, and diagnostics.
        </p>
        {onGoToGenerator && (
          <button
            type="button"
            onClick={onGoToGenerator}
            className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Go to Generator
          </button>
        )}
      </div>
    );
  }

  const report = normalized.report || {};
  const requests = Array.isArray(report.requests) ? report.requests : [];
  const relaxations = Array.isArray(report.relaxations) ? report.relaxations : [];
  const warnings = Array.isArray(report.warnings) ? report.warnings : [];
  const diagnostics = report.diagnostics || null;
  const diagErrors = Array.isArray(diagnostics?.errors) ? diagnostics.errors : [];
  const diagWarnings = Array.isArray(diagnostics?.warnings) ? diagnostics.warnings : [];
  const hotspots = Array.isArray(diagnostics?.hotspots) ? diagnostics.hotspots : [];
  const verification = report.verification || null;
  const stats = normalized.stats || null;
  const lns = Array.isArray(stats?.lns) ? stats.lns : [];

  return (
    <div className="space-y-6">
      {/* Validation Issues */}
      {Array.isArray(normalized.issues) && normalized.issues.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-5">
          <div className="flex items-center gap-2 text-rose-800 font-semibold mb-3">
            <XCircle className="w-5 h-5" />
            Input Validation Issues ({normalized.issues.length})
          </div>
          <ul className="space-y-2 text-sm text-rose-700">
            {normalized.issues.map((issue, idx) => (
              <li key={idx} className="flex items-start gap-2 bg-white/70 rounded-lg p-2.5 border border-rose-100">
                <code className="text-xs font-mono bg-rose-100 text-rose-900 px-1.5 py-0.5 rounded shrink-0">
                  {issue.path || 'input'}
                </code>
                <span>{issue.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Diagnostics Errors (Infeasible / Timeout) */}
      {(diagErrors.length > 0 || hotspots.length > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-amber-900 font-semibold">
            <AlertTriangle className="w-5 h-5" />
            Solver Diagnostics
          </div>

          {diagErrors.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                Capacity & Hard Constraint Proofs
              </p>
              {diagErrors.map((err, idx) => (
                <div key={idx} className="bg-white rounded-lg p-3 border border-amber-200 flex items-start gap-2.5 text-sm">
                  <code className="text-xs font-mono bg-rose-100 text-rose-800 px-2 py-0.5 rounded shrink-0">
                    {err.code || 'ERROR'}
                  </code>
                  <span className="text-slate-700">{err.message}</span>
                </div>
              ))}
            </div>
          )}

          {hotspots.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                Most Contested Sessions (Hotspots)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {hotspots.map((h, idx) => (
                  <div key={idx} className="bg-white rounded-lg px-3 py-2 border border-amber-200 flex items-center justify-between text-sm">
                    <span className="text-slate-700 truncate pr-2">{h.session}</span>
                    <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded shrink-0">
                      {h.failures} fails
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Verification + Stats */}
      {(verification || stats) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {verification && (
            <div
              className={`rounded-xl border p-5 ${
                verification.ok
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold mb-2">
                <ShieldCheck
                  className={`w-5 h-5 ${verification.ok ? 'text-emerald-700' : 'text-rose-700'}`}
                />
                <span className={verification.ok ? 'text-emerald-900' : 'text-rose-900'}>
                  Independent Verification: {verification.ok ? 'Passed' : 'Violations Found'}
                </span>
              </div>
              {verification.ok ? (
                <p className="text-sm text-emerald-800">
                  Every hard constraint (no clashes, exact weekly hours, valid rooms, breaks, and limits) was re-checked and passed.
                </p>
              ) : (
                <ul className="space-y-1 text-sm text-rose-800 list-disc list-inside">
                  {(verification.violations || []).map((v, idx) => (
                    <li key={idx}>{typeof v === 'string' ? v : JSON.stringify(v)}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {stats && (
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center gap-2 font-semibold text-slate-900 mb-3">
                <Activity className="w-5 h-5 text-indigo-600" />
                Solver Run Stats
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div className="bg-slate-50 rounded-lg p-2.5">
                  <p className="text-xs text-slate-500">Sessions</p>
                  <p className="font-semibold text-slate-900">{stats.sessions ?? '—'}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-2.5">
                  <p className="text-xs text-slate-500">Time</p>
                  <p className="font-semibold text-slate-900">
                    {stats.timeMs !== undefined ? `${stats.timeMs} ms` : '—'}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-lg p-2.5">
                  <p className="text-xs text-slate-500">Nodes</p>
                  <p className="font-semibold text-slate-900">{stats.nodes ?? '—'}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-2.5">
                  <p className="text-xs text-slate-500">Attempts</p>
                  <p className="font-semibold text-slate-900">{stats.attempts ?? '—'}</p>
                </div>
              </div>
              {lns.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                  <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    Local Search Optimization (LNS)
                  </p>
                  {lns.map((run, idx) => (
                    <div key={idx} className="text-xs text-slate-600 flex items-center justify-between">
                      <span>Version #{(run.attempt ?? idx) + 1}</span>
                      {run.error ? (
                        <span className="text-rose-600">{run.error}</span>
                      ) : (
                        <span>
                          cost {run.initialCost} → <strong>{run.finalCost}</strong> ({run.iterations} iters, {run.improvements} wins)
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Warnings */}
      {(warnings.length > 0 || diagWarnings.length > 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm font-semibold text-amber-900 mb-2 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            Warnings
          </p>
          <ul className="space-y-1 text-sm text-amber-800 list-disc list-inside">
            {warnings.map((w, idx) => (
              <li key={`w-${idx}`}>{typeof w === 'string' ? w : w.message}</li>
            ))}
            {diagWarnings.map((w, idx) => (
              <li key={`dw-${idx}`}>{typeof w === 'string' ? w : w.message}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Relaxations */}
      {relaxations.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-5">
          <div className="flex items-center gap-2 font-semibold text-orange-900 mb-2">
            <Clock className="w-5 h-5" />
            Relaxed Teacher Requests ({relaxations.length})
          </div>
          <p className="text-xs text-orange-800 mb-3">
            These hard requests were automatically demoted to soft preferences so a valid timetable could still be produced.
          </p>
          <div className="space-y-2">
            {relaxations.map((rel, idx) => (
              <div key={idx} className="bg-white rounded-lg p-3 border border-orange-200 text-sm flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-slate-900">{rel.request}</span>
                  <span className="text-slate-500 mx-1.5">•</span>
                  <span className="text-slate-700">Teacher {rel.teacher}</span>
                  <span className="ml-2 text-xs font-mono bg-orange-100 text-orange-800 px-1.5 py-0.5 rounded">
                    {rel.type}
                  </span>
                </div>
                <span className="text-xs text-orange-700">{rel.reason}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Teacher Requests Outcome Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Teacher Requests Report</h3>
            <p className="text-xs text-slate-500">
              Outcome for every submitted teacher request (including fair-split contested slots).
            </p>
          </div>
          <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full">
            {requests.length} total
          </span>
        </div>

        {requests.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            No teacher requests were included in this solve.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Teacher</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Hardness</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Sessions</th>
                  <th className="px-4 py-3">Granted / Placed / Satisfied</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r, idx) => {
                  const meta = REQUEST_STATUS_META[r.status] || {
                    label: r.status || 'Unknown',
                    className: 'bg-slate-100 text-slate-700 border-slate-200',
                  };
                  return (
                    <tr key={r.id || idx} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{r.id || `#${idx + 1}`}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{r.teacher}</td>
                      <td className="px-4 py-3 font-mono text-xs text-indigo-700">{r.type}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{r.hardness}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${meta.className}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{r.sessions ?? '—'}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {[
                          r.granted !== null && r.granted !== undefined ? `G:${Array.isArray(r.granted) ? r.granted.length : r.granted}` : null,
                          r.placed !== null && r.placed !== undefined ? `P:${r.placed}` : null,
                          r.satisfied !== null && r.satisfied !== undefined ? `S:${r.satisfied === true ? 'Yes' : r.satisfied === false ? 'No' : r.satisfied}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ') || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 max-w-xs">{r.reason || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Clean Fallback if report is completely empty */}
      {requests.length === 0 &&
        relaxations.length === 0 &&
        warnings.length === 0 &&
        diagErrors.length === 0 &&
        diagWarnings.length === 0 &&
        hotspots.length === 0 &&
        !verification &&
        !stats &&
        (!normalized.issues || normalized.issues.length === 0) && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-center text-sm text-slate-600 flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-slate-400" />
            No additional report or diagnostic details were provided by the backend.
          </div>
        )}
    </div>
  );
}

export default SolverReportPanel;
