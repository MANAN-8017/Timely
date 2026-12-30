import React, { useEffect, useState } from 'react';
import { Calendar, Eye, FileText, LogOut, LayoutDashboard, FlaskConical, X, CheckCircle2 } from 'lucide-react';
import API from '../../services/api.js';
import { createSampleInput, normalizeSolverResponse } from '../../utils/timetableSolver.js';
import { savePublishedTimetable, loadPublishedTimetable, clearPublishedTimetable, loadTeacherRequests, removeTeacherRequest, subscribeTeacherRequests } from '../../utils/timetableStore.js';
// TEMPORARY preview fixture — remove this import and handlePreviewSample once backend is live
import { buildSamplePreviewOutput } from '../../utils/samplePreviewOutput.js';
import TimetableGenerator from './TimetableGenerator.jsx';
import TimetableViewer from '../../components/admin/TimetableViewer.jsx';
import SolverReportPanel from '../../components/admin/SolverReportPanel.jsx';

const AdminDashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('generator');
  const [solverInput, setSolverInput] = useState(() => createSampleInput());
  const [endpointUrl, setEndpointUrl] = useState(API.timetables);
  const [normalizedResult, setNormalizedResult] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pickingIndex, setPickingIndex] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [publishedMeta, setPublishedMeta] = useState(() => loadPublishedTimetable());
  const [facultyInbox, setFacultyInbox] = useState(() => loadTeacherRequests());

  useEffect(() => {
    return subscribeTeacherRequests((list) => setFacultyInbox(list));
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchFullEntry = async (key, fallbackInput) => {
    if (!key) return null;
    try {
      const response = await fetch(`${endpointUrl.replace(/\/+$/, '')}/${encodeURIComponent(key)}`, {
        method: 'GET',
        headers: getHeaders(),
      });
      if (!response.ok) return null;
      const entry = await response.json();
      const norm = normalizeSolverResponse(entry, fallbackInput || solverInput);
      setNormalizedResult(norm);
      return norm;
    } catch {
      return null;
    }
  };

  const handleGenerate = async (cleanedInput, { force = false } = {}) => {
    if (!cleanedInput) {
      setErrorMessage('Cannot solve an empty or null dataset. Please add time grid, divisions, teachers, and courses.');
      setNormalizedResult(normalizeSolverResponse(null, null));
      return;
    }

    setIsGenerating(true);
    setIsPreviewMode(false);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const url = `${endpointUrl.replace(/\/+$/, '')}${force ? '?force=true' : ''}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(cleanedInput),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await response.text();
        throw new Error(
          `Backend returned HTTP ${response.status} (non-JSON response). Make sure the timetable solver endpoint is connected at ${endpointUrl}.${text ? ` Details: ${text.slice(0, 120)}` : ''}`
        );
      }

      const rawData = await response.json();

      if (!rawData || (typeof rawData === 'object' && Object.keys(rawData).length === 0)) {
        const emptyNorm = normalizeSolverResponse(null, cleanedInput);
        setNormalizedResult(emptyNorm);
        setErrorMessage('Backend returned an empty/null dataset.');
        setActiveTab('view');
        return;
      }

      const normalized = normalizeSolverResponse(rawData, cleanedInput);

      // If express-server.js returned a cache summary (key + alternatives without assignments), fetch full entry
      if (normalized.summaryOnly && normalized.key) {
        const full = await fetchFullEntry(normalized.key, cleanedInput);
        if (full && full.versions.length > 0) {
          setStatusMessage(
            `Solved successfully! Loaded ${full.versions.length} timetable version(s)${full.fromCache ? ' (from cache)' : ''}.`
          );
          setActiveTab('view');
          return;
        }
      }

      setNormalizedResult(normalized);

      if (normalized.status === 'SOLVED' && normalized.versions.length > 0) {
        setStatusMessage(
          `Solved successfully! Received ${normalized.versions.length} timetable version(s).`
        );
        setActiveTab('view');
      } else if (normalized.status === 'INVALID_INPUT') {
        setErrorMessage(normalized.message || 'Input validation failed on the backend.');
        setActiveTab('report');
      } else if (normalized.status === 'INFEASIBLE' || normalized.status === 'TIMEOUT') {
        setErrorMessage(normalized.message);
        setActiveTab('view');
      } else {
        setErrorMessage(
          response.ok
            ? normalized.message || 'Backend returned no timetable versions.'
            : rawData.message || rawData.error || `Request failed with HTTP ${response.status}.`
        );
        setActiveTab('view');
      }
    } catch (err) {
      console.error('Timetable generation error:', err);
      setErrorMessage(
        err.message ||
          `Unable to reach solver backend at ${endpointUrl}. Ensure the server is running and connected to timetable-solver.`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePickVersion = async (index, version) => {
    setPickingIndex(index);
    setErrorMessage('');
    try {
      // If backend returned a cache key (TimetableService / express-server), persist selection on server
      if (normalizedResult?.key) {
        const response = await fetch(
          `${endpointUrl.replace(/\/+$/, '')}/${encodeURIComponent(normalizedResult.key)}/pick`,
          {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ index }),
          }
        );
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || data.message || `Failed to publish version (HTTP ${response.status}).`);
        }
      }
      // Persist published timetable for Faculty & Student dashboards (strictly filtered per user)
      const saved = savePublishedTimetable({
        version,
        input: solverInput,
        report: normalizedResult?.report || null,
        key: normalizedResult?.key || null,
        source: isPreviewMode ? 'preview' : 'live',
      });
      setPublishedMeta(saved);
      setNormalizedResult((prev) =>
        prev ? { ...prev, pickedSignature: version.signature } : prev
      );
      setStatusMessage(
        `Published ${version.label} (sig: ${version.signature}). Faculty and Student dashboards will now show their respective timetables.`
      );
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setPickingIndex(null);
    }
  };

  const handleUnpublish = () => {
    clearPublishedTimetable();
    setPublishedMeta(null);
    setNormalizedResult((prev) => (prev ? { ...prev, pickedSignature: null } : prev));
    setStatusMessage('Unpublished timetable. Faculty and Student dashboards will show no active schedule.');
  };

  const handleDismissFacultyRequest = (id) => {
    setFacultyInbox(removeTeacherRequest(id));
  };

  const handleImportResult = (rawJson, inputSnapshot) => {
    setErrorMessage('');
    setIsPreviewMode(false);
    const normalized = normalizeSolverResponse(rawJson, inputSnapshot || solverInput);
    setNormalizedResult(normalized);
    if (normalized.status === 'SOLVED' && normalized.versions.length > 0) {
      setStatusMessage(`Loaded ${normalized.versions.length} timetable version(s) from imported JSON.`);
    } else {
      setErrorMessage(normalized.message || 'Imported JSON did not contain valid timetable versions.');
    }
    setActiveTab('view');
  };

  // TEMPORARY: loads a verified clash-free 3-version sample solver output
  const handlePreviewSample = () => {
    const { input, result } = buildSamplePreviewOutput();
    setSolverInput(input);
    setErrorMessage('');
    setNormalizedResult(normalizeSolverResponse(result, input));
    setIsPreviewMode(true);
    setStatusMessage(
      'Preview mode: displaying 3 clash-free sample timetable versions (66 sessions each, all 4 view types).'
    );
    setActiveTab('view');
  };

  const handleClearPreview = () => {
    setIsPreviewMode(false);
    setNormalizedResult(null);
    setStatusMessage('');
    setErrorMessage('');
  };

  const versionCount = normalizedResult?.versions?.length || 0;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Header */}
      <header className="bg-white/95 backdrop-blur border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-between items-center gap-3 py-3.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/25">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-slate-900 leading-tight tracking-tight">Timely Admin</h1>
                <p className="text-xs text-slate-500">
                  {user?.name || user?.email || 'Administrator'} · Timetable Workspace
                </p>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-2">
              <div className="tm-segmented flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('generator')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === 'generator'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  Generator
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('view')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === 'view'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Timetables
                  {versionCount > 0 && (
                    <span
                      className={`ml-0.5 px-1.5 py-0.2 text-[10px] font-bold rounded-full ${
                        activeTab === 'view' ? 'bg-white/25 text-white' : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {versionCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('report')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    activeTab === 'report'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  Report
                </button>
              </div>

              {/* TEMPORARY Preview Button */}
              <button
                type="button"
                onClick={handlePreviewSample}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-300 border-dashed rounded-xl hover:bg-amber-100 transition-colors"
                title="Temporary: preview how 3 solved timetable versions and all views look"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Preview
                <span className="px-1 py-0.2 text-[9px] font-bold uppercase rounded bg-amber-200 text-amber-900">
                  Temp
                </span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 rounded-xl hover:bg-rose-100 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {isPreviewMode && (
          <div className="mb-5 bg-amber-50 border border-dashed border-amber-400 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-amber-900">
              <FlaskConical className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                <strong>Temporary Preview Mode:</strong> Showing 3 valid, clash-free sample versions (66 sessions each) across{' '}
                <strong>Master (2 divisions)</strong>, <strong>Students (8 batches)</strong>, <strong>Teachers (8)</strong>, and{' '}
                <strong>Rooms &amp; Labs (5)</strong>.
              </span>
            </div>
            <button
              type="button"
              onClick={handleClearPreview}
              className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-md bg-white border border-amber-300 text-amber-800 hover:bg-amber-100"
            >
              <X className="w-3.5 h-3.5" />
              Clear Preview
            </button>
          </div>
        )}

        {publishedMeta && (
          <div className="mb-5 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                <strong>Live Published:</strong> {publishedMeta.label} (<code className="text-xs font-mono bg-emerald-100 px-1 rounded">{publishedMeta.signature}</code>)
                {' · '}
                {Object.keys(publishedMeta.views?.teachers || {}).length} teacher views,{' '}
                {Object.keys(publishedMeta.views?.students || {}).length} student batch views
                {publishedMeta.source === 'preview' ? ' (from preview)' : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={handleUnpublish}
              className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100"
            >
              Unpublish
            </button>
          </div>
        )}

        {activeTab === 'generator' && (
          <TimetableGenerator
            solverInput={solverInput}
            setSolverInput={setSolverInput}
            endpointUrl={endpointUrl}
            setEndpointUrl={setEndpointUrl}
            isGenerating={isGenerating}
            errorMessage={errorMessage}
            statusMessage={statusMessage}
            onGenerate={handleGenerate}
            onImportResult={handleImportResult}
            onPreviewSample={handlePreviewSample}
            facultyInbox={facultyInbox}
            onDismissFacultyRequest={handleDismissFacultyRequest}
          />
        )}

        {activeTab === 'view' && (
          <TimetableViewer
            normalized={normalizedResult}
            onPickVersion={handlePickVersion}
            onFetchFullEntry={(key) => fetchFullEntry(key, solverInput)}
            pickingIndex={pickingIndex}
            onGoToGenerator={() => setActiveTab('generator')}
          />
        )}

        {activeTab === 'report' && (
          <SolverReportPanel
            normalized={normalizedResult}
            onGoToGenerator={() => setActiveTab('generator')}
          />
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
