// VidyaGram - Offline Downloads & Phone Storage Manager (iOS Tactile Clay)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { calculateStorageStats } from '../../../utils/downloadStorage';
import { Button } from '../../ui/Button';
import {
  DownloadCloud,
  Trash2,
  HardDrive,
  Wifi,
  WifiOff,
  FileText,
  Video,
  CheckCircle2,
  Zap,
  Headphones,
  BookOpen,
} from 'lucide-react';

export const DownloadsView = () => {
  const {
    currentUser,
    downloads,
    removeDownload,
    toggleDownloadCompleted,
    clearCompletedDownloads,
    lowDataMode,
    setLowDataMode,
    simulateOffline,
    setSimulateOffline,
    t,
  } = useApp();

  const stats = calculateStorageStats(downloads, 500);
  const displayPct = Math.max(stats.totalCount > 0 ? 2 : 0, Math.round(stats.usedPct));

  const iconForType = (type) => {
    if (type === 'Recording') return <Video className="w-4 h-4 text-[#1D4ED8]" />;
    if (type === 'Audio') return <Headphones className="w-4 h-4 text-[var(--vg-accent-ink)]" />;
    if (type === 'Book') return <BookOpen className="w-4 h-4 text-[#C2410C]" />;
    return <FileText className="w-4 h-4 text-[#0F766E]" />;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="p-3 rounded-2xl bg-blue-100 text-[#1D4ED8] shrink-0">
            <DownloadCloud className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">{t('nav_downloads')}</h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              {currentUser.name}’s offline lessons & storage manager
            </p>
          </div>
        </div>

        {/* Connectivity & Low-Data Controls */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSimulateOffline(!simulateOffline)}
            className={`clay-pill px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 border ${
              simulateOffline
                ? 'bg-rose-100 text-rose-900 border-rose-200'
                : 'bg-[#F4F6F9] text-[#475569] border-slate-200'
            }`}
          >
            {simulateOffline ? <WifiOff className="w-4 h-4 text-rose-700" /> : <Wifi className="w-4 h-4 text-[#0F766E]" />}
            <span>{simulateOffline ? 'Offline Test: ON' : 'Test Offline Mode'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLowDataMode(!lowDataMode)}
            className={`clay-pill px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 border ${
              lowDataMode
                ? 'bg-amber-100 text-[#7C2D12] border-amber-200'
                : 'bg-[#F4F6F9] text-[#475569] border-slate-200'
            }`}
          >
            <Zap className="w-4 h-4 text-[#C2410C]" />
            <span>{lowDataMode ? 'Low-Data: ON' : 'Low-Data: OFF'}</span>
          </button>
        </div>
      </div>

      {/* Visual Phone Storage Meter */}
      <div className="clay-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-[#1D4ED8]" />
            <h2 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">{t('phone_storage')}</h2>
          </div>
          <span className="font-mono-data text-xs font-bold text-[#0F172A]">
            {stats.totalUsedMB.toFixed(1)} MB / {stats.maxQuotaMB} MB ({stats.totalCount} items)
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="w-full h-3.5 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#0F766E] transition-all duration-300"
              style={{ width: `${displayPct}%` }}
            />
          </div>
          <div className="font-mono-data flex justify-between text-[11px] font-semibold text-[#475569]">
            <span>{stats.totalUsedMB.toFixed(1)} MB used by VidyaGram</span>
            <span>{stats.freeMB.toFixed(1)} MB free in quota</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70">
          <span className="text-xs text-[#475569] font-medium">
            <span className="font-mono-data font-bold text-[#0F172A]">{stats.completedCount}</span> completed {stats.completedCount === 1 ? 'lesson' : 'lessons'} can be cleared anytime.
          </span>
          <Button
            variant="danger"
            size="sm"
            leftIcon={Trash2}
            onClick={clearCompletedDownloads}
            disabled={stats.completedCount === 0}
          >
            {t('downloads_clear_done', t('clear_completed_downloads'))}
          </Button>
        </div>
      </div>

      {/* Offline Downloads List */}
      <div className="clay-card p-5 space-y-3">
        <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Saved Offline Files</h3>

        {downloads.length === 0 ? (
          <div className="text-center py-8 text-xs sm:text-sm text-[#475569]">
            No offline files saved yet. Tap Save on any lesson, recording, or storybook in Learn.
          </div>
        ) : (
          <div className="space-y-3">
            {downloads.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#F4F6F9] border border-slate-200/80"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="p-2.5 rounded-2xl bg-white shadow-2xs shrink-0">
                    {iconForType(item.type)}
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-display font-bold text-sm sm:text-base text-[#0F172A] truncate">{item.title}</h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] mt-0.5">
                      <span>{item.type}</span>
                      <span>·</span>
                      <span className="font-mono-data font-bold text-[#1D4ED8]">{item.size}</span>
                      <span>·</span>
                      <span className="font-mono-data">Saved {item.savedAt}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-[#064E3B] px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E]" />
                    {t('offline_ready')}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleDownloadCompleted(item.id)}
                    className={`clay-pill px-3 py-1 text-[11px] font-bold border ${
                      item.completed
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-white text-[#0F172A] border-slate-200'
                    }`}
                  >
                    {item.completed ? 'Completed ✓' : 'Mark Done'}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeDownload(item.id)}
                    className="p-2 rounded-xl bg-white text-[#475569] hover:text-rose-700 hover:bg-rose-50 border border-slate-200"
                    title="Delete download"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
