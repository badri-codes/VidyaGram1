import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { LAB_MISSIONS } from '../../data/labMissions.js';
import { playChime } from '../../utils/labSound.js';
import { useApp } from '../../context/AppContext';

const EMPTY_MISSIONS = [];

export function LabMissionBar({ labId, state = {}, soundMuted = false, onToggleSound, lowDataMode = false }) {
  const { t } = useApp();
  const missions = LAB_MISSIONS[labId] || EMPTY_MISSIONS;
  const [solvedIds, setSolvedIds] = useState([]);
  const [missionIndex, setMissionIndex] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const previousLabId = useRef(labId);
  const solvedNow = useMemo(() => missions.filter((mission) => mission.check(state)).map((mission) => mission.id), [missions, state]);
  const solvedIdSet = new Set(solvedNow);
  const soundedIds = useRef(new Set());

  useEffect(() => {
    const newlySolved = solvedNow.filter((id) => !soundedIds.current.has(id));
    newlySolved.forEach((id) => soundedIds.current.add(id));
    if (newlySolved.length) playChime({ muted: soundMuted, lowDataMode });
  }, [labId, lowDataMode, soundMuted, solvedNow]);

  useEffect(() => {
    if (previousLabId.current !== labId) {
      previousLabId.current = labId;
      setSolvedIds([]);
      setMissionIndex(0);
      soundedIds.current = new Set();
    }
  }, [labId]);

  if (!missions.length) return null;
  const mission = missions[missionIndex % missions.length];
  const solved = solvedIdSet.has(mission.id) || solvedIds.includes(mission.id);

  return (
    <section className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-3 py-2 text-sm text-[var(--vg-ink-primary)]" aria-label="Lab mini challenge">
      <button type="button" onClick={() => setCollapsed((value) => !value)} className="shrink-0 text-xs font-semibold text-[var(--vg-ink-secondary)] min-h-[32px]" aria-expanded={!collapsed}>
        {collapsed ? `${t('lab_challenge')} +` : `${t('lab_challenge')} −`}
      </button>
      {!collapsed && <>
        <span className="min-w-0 flex-1 break-words">{mission.prompt}</span>
        {solved ? <>
          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">{t('lab_solved')}</span>
          <button type="button" onClick={() => setMissionIndex((index) => (index + 1) % missions.length)} className="shrink-0 text-xs font-semibold text-[var(--vg-accent-ink)]">{t('lab_next_mission')}</button>
        </> : <span className="text-xs text-[var(--vg-ink-secondary)] break-words">{mission.hint}</span>}
      </>}
      <button type="button" onClick={onToggleSound} aria-label={soundMuted ? 'Turn lab sounds on' : 'Turn lab sounds off'} aria-pressed={!soundMuted} className="ml-auto inline-flex min-h-7 min-w-7 items-center justify-center rounded-md text-[var(--vg-accent)] hover:bg-[var(--vg-surface-elevated)]">
        {soundMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>
    </section>
  );
}

export function LabReadoutStrip({ items = [] }) {
  return <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 font-mono-data tabular-nums text-xs text-[var(--vg-ink-secondary)]" aria-label="Lab readings">
    {items.map((item, index) => <span key={`${item.label}-${index}`} className="min-w-0 whitespace-nowrap">
      {index > 0 && <span className="mr-3 text-[var(--vg-ink-secondary)]">•</span>}
      <span>{item.label}: </span><strong className={item.accent ? 'text-[var(--vg-accent-ink)]' : 'text-[var(--vg-ink-primary)]'}>{item.value}</strong>
    </span>)}
  </div>;
}

export function LabPresetsRow({ presets = [], onSelect }) {
  const { t } = useApp();
  if (!presets.length) return null;
  return <div className="flex flex-wrap items-center gap-2">
    <span className="text-xs font-semibold text-[var(--vg-ink-secondary)]">{t('lab_what_if')}</span>
    {presets.map((preset) => <button key={preset.id} type="button" onClick={() => onSelect?.(preset.values)} className="min-h-[36px] rounded-full border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] px-3 py-1 text-xs font-medium text-[var(--vg-ink-primary)] hover:border-[var(--vg-accent)] hover:text-[var(--vg-accent-ink)]">
      {preset.label}
    </button>)}
  </div>;
}
