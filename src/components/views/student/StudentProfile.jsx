// VidyaGram - Profile & Settings View (4-Theme Appearance Selector, iOS Toggles, Multi-Account Aware)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import { SectionHeadingStrip } from '../../ui/SectionHeadingStrip';
import {
  ShieldCheck,
  Check,
  Save,
  Lock,
  Palette,
  Globe,
  Phone,
  Mail,
} from 'lucide-react';

const THEME_OPTIONS = [
  {
    id: 'true-black',
    name: 'True Black',
    desc: 'OLED dark · Crisp iOS Blue',
    canvas: '#000000',
    surface: '#1C1C1E',
    accent: '#0A84FF',
    text: '#FFFFFF',
  },
  {
    id: 'clean-light',
    name: 'Clean Light',
    desc: 'iOS neutral · Bright clarity',
    canvas: '#F2F2F7',
    surface: '#FFFFFF',
    accent: '#007AFF',
    text: '#000000',
  },
  {
    id: 'warm-chalk',
    name: 'Warm Chalk',
    desc: 'Soft paper · Outdoor daylight',
    canvas: '#FAF8F5',
    surface: '#FFFFFF',
    accent: '#15803D',
    text: '#1C1917',
  },
  {
    id: 'deep-forest',
    name: 'Deep Forest',
    desc: 'Dark charcoal · Calm sage',
    canvas: '#0D1110',
    surface: '#151C1A',
    accent: '#10B981',
    text: '#F2F7F5',
  },
];

function IOSSwitch({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <div className="text-sm font-semibold text-[var(--vg-ink-primary)]">{label}</div>
        {description && (
          <div className="text-xs text-[var(--vg-ink-secondary)] mt-0.5">{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative w-12 h-7 rounded-full transition-colors duration-200 shrink-0 ${
          checked ? 'bg-[#30D158]' : 'bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <span
          className={`block w-6 h-6 rounded-full bg-white shadow-sm transform transition-transform duration-200 mt-0.5 ${
            checked ? 'translate-x-5.5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export const StudentProfile = () => {
  const {
    currentUser,
    language,
    setLanguage,
    updateCurrentUserEmail,
    lowDataMode,
    setLowDataMode,
    simulateOffline,
    setSimulateOffline,
    colorTheme,
    setColorTheme,
    showToast,
    schoolSettings,
  } = useApp();

  const [draftLang, setDraftLang] = useState(null);
  const [draftEmails, setDraftEmails] = useState({});

  const preferredLang = draftLang ?? language;
  const emailInput = draftEmails[currentUser.id] ?? (currentUser.email || '');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setLanguage(preferredLang);
    if (emailInput) updateCurrentUserEmail(emailInput);
    setDraftLang(null);
    showToast?.('Settings saved.');
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Compact Profile Heading */}
      <header className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--vg-border-hairline)]">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-14 h-14 rounded-full bg-[var(--vg-surface-elevated)] text-2xl flex items-center justify-center shrink-0">
            {currentUser.avatar}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-extrabold text-[var(--vg-ink-primary)] truncate">
              {currentUser.name}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--vg-ink-secondary)] truncate">
              {currentUser.className}
              {currentUser.section ? ` · Sec ${currentUser.section}` : ''} · {currentUser.school}
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200 text-xs font-semibold shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" /> Saved Locally
        </span>
      </header>

      {/* APPEARANCE / 4-THEME SELECTOR */}
      <section className="space-y-3">
        <SectionHeadingStrip
          title="Appearance"
          icon={Palette}
          tone="blue"
          right={
            <span className="text-xs font-semibold text-[var(--vg-ink-secondary)] capitalize">
              {THEME_OPTIONS.find((opt) => opt.id === colorTheme)?.name || 'True Black'}
            </span>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Color theme">
          {THEME_OPTIONS.map((opt) => {
            const active = colorTheme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setColorTheme?.(opt.id);
                  showToast?.(`Theme switched to ${opt.name}.`);
                }}
                className={`p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all active:scale-[0.98] ${
                  active
                    ? 'border-[var(--vg-accent)] bg-[var(--vg-accent-soft)]'
                    : 'border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] hover:bg-[var(--vg-surface-elevated)]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {/* Live Visual Swatch */}
                  <span
                    className="w-12 h-12 rounded-xl border border-black/15 dark:border-white/15 shrink-0 flex flex-col justify-between p-1.5"
                    style={{ backgroundColor: opt.canvas }}
                    aria-hidden="true"
                  >
                    <span
                      className="w-full h-3 rounded-sm"
                      style={{ backgroundColor: opt.surface }}
                    />
                    <span className="flex items-center justify-between">
                      <span
                        className="w-4 h-1.5 rounded-full"
                        style={{ backgroundColor: opt.text, opacity: 0.85 }}
                      />
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: opt.accent }}
                      />
                    </span>
                  </span>

                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-[var(--vg-ink-primary)] truncate">
                      {opt.name}
                    </div>
                    <div className="text-xs text-[var(--vg-ink-secondary)] truncate">{opt.desc}</div>
                  </div>
                </div>

                {active && (
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: opt.accent }}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* LANGUAGE & CONNECTIVITY */}
      <section className="space-y-3">
        <SectionHeadingStrip title="Language & Data" icon={Globe} tone="emerald" />

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <label className="font-semibold text-[var(--vg-ink-primary)] block mb-1.5">
                App Language
              </label>
              <select
                value={preferredLang}
                onChange={(e) => setDraftLang(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-[var(--vg-ink-primary)] block mb-1.5">
                Contact Email
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) =>
                  setDraftEmails((prev) => ({ ...prev, [currentUser.id]: e.target.value }))
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[var(--vg-border-hairline)] bg-[var(--vg-surface)] text-[var(--vg-ink-primary)]"
              />
            </div>
          </div>

          <div className="divide-y divide-[var(--vg-border-hairline)] border-y border-[var(--vg-border-hairline)]">
            <IOSSwitch
              checked={lowDataMode}
              onChange={setLowDataMode}
              label="Low-Data Mode"
              description="Simplifies animations and saves bandwidth on 2G/3G networks."
            />
            <IOSSwitch
              checked={simulateOffline}
              onChange={setSimulateOffline}
              label="Offline Mode Preview"
              description="Use saved local lessons and offline fallbacks."
            />
          </div>

          <Button type="submit" size="md" leftIcon={Save}>
            Save Settings
          </Button>
        </form>
      </section>

      {/* PRIVACY & HELP */}
      <section className="space-y-3">
        <SectionHeadingStrip title="Privacy & School Help" icon={Lock} tone="slate" />
        <p className="font-reading text-sm text-[var(--vg-ink-secondary)] leading-relaxed">
          Each family member stores lessons, quiz progress, attendance logs, and offline files locally on this device. Private exam marks are never shown publicly.
        </p>
        <div className="pt-1 flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold">
          <a
            href={`tel:${schoolSettings?.helplinePhone || '+918023456789'}`}
            className="inline-flex items-center gap-1.5 text-[var(--vg-accent-ink)] hover:underline"
          >
            <Phone className="w-4 h-4 shrink-0" />
            <span>{schoolSettings?.helplineDisplay || '+91 80 2345 6789'}</span>
          </a>
          <a
            href={`mailto:${schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}`}
            className="inline-flex items-center gap-1.5 text-[var(--vg-accent-ink)] hover:underline break-all"
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>{schoolSettings?.supportEmail || 'support@vidyagram.edu.in'}</span>
          </a>
        </div>
      </section>
    </div>
  );
};
