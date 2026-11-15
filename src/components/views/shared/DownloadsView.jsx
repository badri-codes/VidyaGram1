// VidyaGram - Offline Downloads & Low-Data Vault
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  DownloadCloud, 
  Trash2, 
  HardDrive, 
  Wifi, 
  WifiOff, 
  FileText, 
  Video, 
  CheckCircle2, 
  AlertTriangle, 
  Zap, 
  Info,
  BookOpen
} from 'lucide-react';

export const DownloadsView = () => {
  const { 
    downloads, 
    removeDownload, 
    lowDataMode, 
    setLowDataMode, 
    simulateOffline, 
    setSimulateOffline,
    t 
  } = useApp();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <DownloadCloud className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Offline Downloads & Storage Vault</h1>
            <p className="text-sm text-slate-500">Access saved notes, lessons, and recordings without active mobile data</p>
          </div>
        </div>

        {/* Offline Simulation Toggle */}
        <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-xl border border-slate-200">
          {simulateOffline ? <WifiOff className="w-4 h-4 text-red-600" /> : <Wifi className="w-4 h-4 text-emerald-600" />}
          <div className="text-xs">
            <div className="font-semibold text-slate-800">Simulate Offline Mode</div>
            <div className="text-[10px] text-slate-500">Test app with zero internet connection</div>
          </div>
          <button
            onClick={() => setSimulateOffline(!simulateOffline)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
              simulateOffline ? 'bg-red-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="bg-white w-4 h-4 rounded-full shadow-md" />
          </button>
        </div>
      </div>

      {/* Connectivity & Feature Matrix Alert */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-emerald-950 text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Works 100% Offline (Zero Data Required):</span>
          </div>
          <ul className="space-y-1 text-emerald-900 pl-6 list-disc">
            <li>Downloaded Revision Notes, NCERT Chapters & Formulas</li>
            <li>Saved Video & Audio Recordings</li>
            <li>Offline Interactive Virtual Labs (Lightweight Mode)</li>
            <li>Digital Library downloaded storybooks</li>
            <li>Personal gradebook & attendance history review</li>
          </ul>
        </div>

        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-950 text-sm">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Requires Active Internet Connection:</span>
          </div>
          <ul className="space-y-1 text-amber-900 pl-6 list-disc">
            <li>Live Zoom Classes & In-Meeting Video Streaming</li>
            <li>Cloud AI Tutor (VidyaMitra) real-time query queries</li>
            <li>Real-time attendance syncing to parent SMS gateway</li>
            <li>Submitting new online assessments for live server grading</li>
          </ul>
        </div>
      </div>

      {/* Low-Data Mode Settings Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-800">Low-Data Saver Mode</h3>
              <p className="text-xs text-slate-500">Optimizes streaming, disables autoplay, and uses lightweight vectors</p>
            </div>
          </div>

          <button
            onClick={() => setLowDataMode(!lowDataMode)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              lowDataMode ? 'bg-amber-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {lowDataMode ? 'Mode Active (Saving Data)' : 'Enable Low-Data Mode'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <strong className="text-slate-800 block mb-0.5">Video Autoplay:</strong>
            Disabled across all recorded class views
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <strong className="text-slate-800 block mb-0.5">Audio-Only Option:</strong>
            Saves 80% bandwidth on recorded lectures
          </div>
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <strong className="text-slate-800 block mb-0.5">Download Transparency:</strong>
            Explicit file sizes displayed before every download
          </div>
        </div>
      </div>

      {/* Storage Vault Used */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-base text-slate-800">Local Device Storage Usage</h3>
          </div>
          <span className="text-xs font-mono text-slate-500 font-semibold">
            {downloads.length} files saved ({downloads.length > 0 ? '42.6 MB' : '0 MB'} used)
          </span>
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: '8%' }} />
          </div>
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>42.6 MB used by VidyaGram</span>
            <span>4.2 GB device capacity remaining</span>
          </div>
        </div>

        {/* Saved Files List */}
        <div className="space-y-3 pt-2">
          {downloads.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No files saved offline yet. Click "Save Offline" on any lesson, book, or recording.
            </div>
          ) : (
            downloads.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-white rounded-lg border text-indigo-600">
                    {item.type === 'Recording' ? <Video className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                  </span>
                  <div>
                    <h4 className="font-bold text-xs text-slate-800">{item.title}</h4>
                    <span className="text-[11px] text-slate-400">
                      {item.type} · Saved on {item.savedAt} · Size: <span className="font-mono text-slate-600">{item.size}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Offline Ready
                  </span>
                  <button
                    onClick={() => removeDownload(item.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Remove from Offline Storage"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
