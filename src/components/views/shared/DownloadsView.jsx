// VidyaGram - Offline Downloads & Phone Storage Manager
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
  const hasCompleted = stats.completedCount > 0;

  const iconForType = (type) => {
    if (type === 'Recording') return <Video className="w-4 h-4 text-[var(--vg-accent-ink)]" />;
    if (type === 'Audio') return <Headphones className="w-4 h-4 text-[var(--vg-accent-ink)]" />;
    if (type === 'Book') return <BookOpen className="w-4 h-4 text-amber-700 dark:text-amber-300" />;
    return <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />;
  };

  return (
    <div className="space-y-5 pb-8 min-w-0">
      {/* Header */}
      <div className="clay-card p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="p-3 rounded-2xl bg-[var(--vg-accent-soft)] text-[var(--vg-accent-ink)] shrink-0">
            <DownloadCloud className="w-6 h-6" />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[var(--vg-ink-primary)] break-words">
              {t('nav_downloads')}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--vg-ink-secondary)] break-words">
              {currentUser.name} · {t('downloads_subtitle')}
            </p>
          </div>
        </div>

        {/* Connectivity & Low-Data Controls */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSimulateOffline(!simulateOffline)}
            className={`clay-pill min-h-[44px] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 border ${
              simulateOffline
                ? 'bg-rose-100 text-rose-900 border-rose-300 dark:bg-rose-500/20 dark:text-rose-200 dark:border-rose-500/40'
                : 'bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-primary)] border-[var(--vg-border-hairline)]'
            }`}
          >
            {simulateOffline ? (
              <WifiOff className="w-4 h-4 text-rose-700 dark:text-rose-300 shrink-0" />
            ) : (
              <Wifi className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
            )}
            <span>{simulateOffline ? t('offline_test_on') : t('offline_test_off')}</span>
          </button>

          <button
            type="button"
            onClick={() => setLowDataMode(!lowDataMode)}
            className={`clay-pill min-h-[44px] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 border ${
              lowDataMode
                ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/40'
                : 'bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-primary)] border-[var(--vg-border-hairline)]'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
            <span>{lowDataMode ? t('low_data_on') : t('low_data_off')}</span>
          </button>
        </div>
      </div>

      {/* Visual Phone Storage Meter */}
      <div className="clay-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <HardDrive className="w-5 h-5 text-[var(--vg-accent-ink)] shrink-0" />
            <h2 className="font-display font-bold text-base sm:text-lg text-[var(--vg-ink-primary)]">
              {t('phone_storage')}
            </h2>
          </div>
          <span className="font-mono-data tabular-nums text-xs font-bold text-[var(--vg-ink-primary)]">
            {stats.totalUsedMB.toFixed(1)} MB / {stats.maxQuotaMB} MB ({stats.totalCount} {t('storage_items')})
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="w-full h-3.5 rounded-full bg-[var(--vg-surface-elevated)] overflow-hidden border border-[var(--vg-border-hairline)]">
            <div
              className="h-full rounded-full bg-[var(--vg-accent)] transition-all duration-300"
              style={{ width: `${displayPct}%` }}
            />
          </div>
          <div className="font-mono-data tabular-nums flex flex-wrap justify-between gap-2 text-[11px] font-semibold text-[var(--vg-ink-secondary)]">
            <span>
              {stats.totalUsedMB.toFixed(1)} MB {t('storage_used_by')}
            </span>
            <span>
              {stats.freeMB.toFixed(1)} MB {t('storage_free_quota')}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--vg-border-hairline)]">
          <span className="text-xs text-[var(--vg-ink-secondary)] font-medium min-w-0">
            {hasCompleted ? (
              <>
                <span className="font-mono-data tabular-nums font-bold text-[var(--vg-ink-primary)]">
                  {stats.completedCount}
                </span>{' '}
                {stats.completedCount === 1
                  ? t('completed_lesson_singular')
                  : t('completed_lesson_plural')}
              </>
            ) : (
              t('all_clear_hint')
            )}
          </span>

          <Button
            variant={hasCompleted ? 'danger' : 'secondary'}
            size="sm"
            leftIcon={Trash2}
            onClick={clearCompletedDownloads}
            disabled={!hasCompleted}
            className="min-h-[44px]"
          >
            {hasCompleted
              ? t('clear_completed_downloads')
              : t('no_completed_downloads')}
          </Button>
        </div>
      </div>

      {/* Offline Downloads List */}
      <div className="clay-card p-4 sm:p-5 space-y-3">
        <h3 className="font-display font-bold text-base sm:text-lg text-[var(--vg-ink-primary)]">
          {t('saved_offline_files')}
        </h3>

        {downloads.length === 0 ? (
          <div className="text-center py-8 text-xs sm:text-sm text-[var(--vg-ink-secondary)]">
            {t('no_downloads')}
          </div>
        ) : (
          <div className="divide-y divide-[var(--vg-border-hairline)]">
            {downloads.map((item) => (
              <div
                key={item.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="p-2.5 rounded-xl bg-[var(--vg-surface-elevated)] shrink-0">
                    {iconForType(item.type)}
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-display font-bold text-sm sm:text-base text-[var(--vg-ink-primary)] break-words">
                      {item.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--vg-ink-secondary)] mt-0.5">
                      <span>{item.type}</span>
                      <span>·</span>
                      <span className="font-mono-data tabular-nums font-bold text-[var(--vg-accent-ink)]">
                        {item.size}
                      </span>
                      <span>·</span>
                      <span className="font-mono-data tabular-nums">
                        {t('saved_on')} {item.savedAt}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200 px-2.5 py-1.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                    {t('offline_ready')}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleDownloadCompleted(item.id)}
                    className={`clay-pill min-h-[44px] px-3.5 py-1.5 text-xs font-bold border ${
                      item.completed
                        ? 'vg-bg-accent border-[var(--vg-accent)]'
                        : 'bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-primary)] border-[var(--vg-border-hairline)]'
                    }`}
                  >
                    {item.completed ? t('download_completed') : t('mark_done')}
                  </button>

                  <button
                    type="button"
                    onClick={() => removeDownload(item.id)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[var(--vg-surface-elevated)] text-[var(--vg-ink-secondary)] hover:text-rose-700 dark:hover:text-rose-300 border border-[var(--vg-border-hairline)]"
                    title={t('delete_download')}
                    aria-label={`${t('delete_download')} ${item.title}`}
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
