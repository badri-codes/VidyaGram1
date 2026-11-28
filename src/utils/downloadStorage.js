function sizeInMB(download) {
  const raw = download?.sizeMB ?? download?.size ?? 1.5;
  if (typeof raw === 'number') return Number.isFinite(raw) && raw > 0 ? raw : 0;
  const value = String(raw).trim();
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return /\bGB\b/i.test(value) ? parsed * 1024 : parsed;
}

export function calculateStorageStats(downloads, maxQuotaMB = 500) {
  const items = Array.isArray(downloads) ? downloads : [];
  const quota = Math.max(0, Number(maxQuotaMB) || 0);
  const totalUsedMB = items.reduce((total, download) => total + sizeInMB(download), 0);
  return {
    totalUsedMB,
    maxQuotaMB: quota,
    freeMB: Math.max(0, quota - totalUsedMB),
    usedPct: quota > 0 ? Math.min(100, (totalUsedMB / quota) * 100) : 0,
    completedCount: items.filter((download) => Boolean(download?.completed)).length,
    totalCount: items.length,
  };
}

export function partitionDownloads(downloads) {
  const items = Array.isArray(downloads) ? downloads : [];
  return {
    completed: items.filter((download) => Boolean(download?.completed)),
    pending: items.filter((download) => !download?.completed),
  };
}
