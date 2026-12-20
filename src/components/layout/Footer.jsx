// VidyaGram - Responsive Application Footer with Working Links, Clickable Helpline & Dynamic Year
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../context/AppContext';
import { Phone, Mail, GraduationCap } from 'lucide-react';

const COPYRIGHT_YEAR = new Date().getFullYear();

export const Footer = ({ compact = false }) => {
  const { openInfoModal, schoolSettings, goToRoleHome, isAuthenticated, t } = useApp();

  const year = COPYRIGHT_YEAR;
  const schoolName = schoolSettings?.schoolName || 'GHS Rampur 01';
  const helplinePhone = schoolSettings?.helplinePhone || '+918023456789';
  const helplineDisplay = schoolSettings?.helplineDisplay || '+91 80 2345 6789';
  const supportEmail = schoolSettings?.supportEmail || 'support@vidyagram.edu.in';

  return (
    <footer
      className={`border-t border-slate-200/80 dark:border-white/10 bg-white/75 dark:bg-[#141D2E]/85 text-xs text-[#475569] dark:text-slate-300 ${
        compact ? 'mt-6 py-4 rounded-2xl px-4' : 'mt-8 pt-6 pb-28 md:pb-8'
      }`}
    >
      <div className={`${compact ? '' : 'max-w-7xl mx-auto px-4 sm:px-6'} space-y-4`}>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-center md:text-left">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={goToRoleHome}
                className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white flex items-center justify-center shrink-0 hover:opacity-90 active:scale-95 transition-transform"
                aria-label="Go to VidyaGram home"
              >
                <GraduationCap className="w-4 h-4" />
              </button>
            ) : (
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] text-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" />
              </span>
            )}
            <div>
              <div className="font-semibold text-[#0F172A] dark:text-slate-100">
                © {year} VidyaGram · {schoolName} Digital Initiative
              </div>
              <div className="text-[11px] opacity-85">Built by Team AROHA for Rural Government Schools</div>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-semibold">
            <button
              type="button"
              onClick={() => openInfoModal?.('about')}
              className="hover:text-[#1D4ED8] dark:hover:text-blue-300 min-h-[32px]"
            >
              {t('footer_about', 'About VidyaGram')}
            </button>
            <button
              type="button"
              onClick={() => openInfoModal?.('offline')}
              className="hover:text-[#1D4ED8] dark:hover:text-blue-300 min-h-[32px]"
            >
              {t('footer_offline_guide', 'Offline Guide')}
            </button>
            <button
              type="button"
              onClick={() => openInfoModal?.('privacy')}
              className="hover:text-[#1D4ED8] dark:hover:text-blue-300 min-h-[32px]"
            >
              {t('footer_privacy', 'Privacy & Safety')}
            </button>
          </nav>
        </div>

        <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 flex flex-wrap items-center justify-center md:justify-between gap-3 text-[11px] font-semibold">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={`tel:${helplinePhone}`}
              className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-300 hover:underline min-h-[32px]"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{helplineDisplay}</span>
            </a>
            <a
              href={`mailto:${supportEmail}`}
              className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-300 hover:underline min-h-[32px] break-all"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{supportEmail}</span>
            </a>
          </div>
          <span className="opacity-75">English · हिन्दी · ಕನ್ನಡ</span>
        </div>
      </div>
    </footer>
  );
};
