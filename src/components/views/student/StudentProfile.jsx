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
    nameKey: 'theme_true_black',
    descKey: 'theme_true_black_desc',
    canvas: '#000000',
    surface: '#1C1C1E',
    accent: '#0A84FF',
    text: '#FFFFFF',
  },
  {
    id: 'clean-light',
    nameKey: 'theme_clean_light',
    descKey: 'theme_clean_light_desc',
    canvas: '#F4F6F9',
    surface: '#FFFFFF',
    accent: '#0066CC',
    text: '#0F172A',
  },
  {
    id: 'warm-chalk',
    nameKey: 'theme_warm_chalk',
    descKey: 'theme_warm_chalk_desc',
    canvas: '#F5F1E8',
    surface: '#FFFDF8',
    accent: '#0F52BA',
    text: '#1C1917',
  },
  {
    id: 'deep-forest',
    nameKey: 'theme_deep_forest',
    descKey: 'theme_deep_forest_desc',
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
    t,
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
          <ShieldCheck className="w-3.5 h-3.5" /> {t('saved_locally')}
        </span>
      </header>

      {/* APPEARANCE / 4-THEME SELECTOR */}
      <section className="space-y-3">
        <SectionHeadingStrip
          title={t('appearance')}
          icon={Palette}
          tone="blue"
          right={
            <span className="text-xs font-semibold text-[var(--vg-ink-secondary)]">
              {t(THEME_OPTIONS.find((opt) => opt.id === colorTheme)?.nameKey || 'theme_true_black')}
            </span>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label={t('appearance')}>
          {THEME_OPTIONS.map((opt) => {
            const active = colorTheme === opt.id;
            const optName = t(opt.nameKey);
            const optDesc = t(opt.descKey);
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setColorTheme?.(opt.id);
                  showToast?.(`${t('appearance')}: ${optName}`);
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
                      {optName}
                    </div>
                    <div className="text-xs text-[var(--vg-ink-secondary)] truncate">{optDesc}</div>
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
        <SectionHeadingStrip title={t('language_and_data')} icon={Globe} tone="emerald" />

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <label className="font-semibold text-[var(--vg-ink-primary)] block mb-1.5">
                {t('app_language')}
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
                {t('contact_email')}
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
              label={t('low_data_mode')}
              description={t('low_data_desc')}
            />
            <IOSSwitch
              checked={simulateOffline}
              onChange={setSimulateOffline}
              label={t('offline_preview')}
              description={t('offline_preview_desc')}
            />
          </div>

          <Button type="submit" size="md" leftIcon={Save}>
            {t('save_settings')}
          </Button>
        </form>
      </section>

      {/* PRIVACY & HELP */}
      <section className="space-y-3">
        <SectionHeadingStrip title={t('privacy_help_heading')} icon={Lock} tone="slate" />
        <p className="font-reading text-sm text-[var(--vg-ink-secondary)] leading-relaxed">
          {t('privacy_shared_desc')}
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
