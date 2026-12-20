// VidyaGram - Branded iOS-Clay 404 Not Found Page
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import { ArrowLeft, Home, Compass, Phone, Mail } from 'lucide-react';

export const NotFoundView = () => {
  const { language, goBack, goToRoleHome, clearNotFound, schoolSettings, t } = useApp();

  const copyMap = {
    en: {
      code: '404',
      title: 'Page Not Found',
      subtitle:
        'We could not find that classroom or link. It may have moved, or the web address may be mistyped.',
      goBack: 'Go Back',
      returnHome: 'Return to Dashboard',
      help: 'Need help? Contact the school helpline:',
    },
    hi: {
      code: '404',
      title: 'पेज नहीं मिला',
      subtitle:
        'यह कक्षा या लिंक अभी उपलब्ध नहीं है। हो सकता है पता बदल गया हो या टाइपिंग में गलती हुई हो।',
      goBack: 'वापस जाएँ',
      returnHome: 'डैशबोर्ड पर लौटें',
      help: 'सहायता चाहिए? स्कूल हेल्पलाइन से संपर्क करें:',
    },
    kn: {
      code: '404',
      title: 'ಪುಟ ಕಂಡುಬಂದಿಲ್ಲ',
      subtitle:
        'ಈ ತರಗತಿ ಅಥವಾ ಲಿಂಕ್ ಲಭ್ಯವಿಲ್ಲ. ವಿಳಾಸ ಬದಲಾಗಿರಬಹುದು ಅಥವಾ ತಪ್ಪಾಗಿ ನಮೂದಿಸಿರಬಹುದು.',
      goBack: 'ಹಿಂದಕ್ಕೆ ಹೋಗಿ',
      returnHome: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ',
      help: 'ಸಹಾಯ ಬೇಕೇ? ಶಾಲಾ ಸಹಾಯವಾಣಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ:',
    },
  };

  const copy = copyMap[language] || copyMap.en;
  const helplinePhone = schoolSettings?.helplinePhone || '+918023456789';
  const helplineDisplay = schoolSettings?.helplineDisplay || '+91 80 2345 6789';
  const supportEmail = schoolSettings?.supportEmail || 'support@vidyagram.edu.in';

  const handleBack = () => {
    if (typeof clearNotFound === 'function') clearNotFound();
    if (window.history.length > 1) {
      window.history.back();
    } else if (typeof goBack === 'function') {
      goBack();
    }
  };

  const handleReturn = () => {
    if (typeof clearNotFound === 'function') clearNotFound();
    if (typeof goToRoleHome === 'function') goToRoleHome();
  };

  return (
    <div className="min-h-[68vh] flex items-center justify-center px-3 py-8">
      <div className="clay-card ios-glass-strong max-w-lg w-full p-6 sm:p-8 text-center space-y-5 vg-sheet-enter">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-[#1D4ED8] to-[#5B21B6] text-white flex items-center justify-center shadow-[0_16px_32px_-10px_rgba(29,78,216,0.45)]">
          <Compass className="w-10 h-10" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="inline-block font-mono-data text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full bg-blue-100 text-[#1E3A8A] dark:bg-blue-950 dark:text-blue-200">
            Error {copy.code}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] dark:text-slate-50">
            {t('not_found_title', copy.title)}
          </h1>
          <p className="font-reading text-sm sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed">
            {t('not_found_desc', copy.subtitle)}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            leftIcon={ArrowLeft}
            onClick={handleBack}
            className="min-h-[46px]"
          >
            {t('not_found_back', copy.goBack)}
          </Button>
          <Button
            type="button"
            size="lg"
            leftIcon={Home}
            onClick={handleReturn}
            className="min-h-[46px]"
          >
            {t('not_found_home', copy.returnHome)}
          </Button>
        </div>

        <div className="pt-4 border-t border-slate-200/70 dark:border-white/10 space-y-2 text-xs text-[#475569] dark:text-slate-300">
          <p>{copy.help}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 font-semibold">
            <a
              href={`tel:${helplinePhone}`}
              className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-300 hover:underline min-h-[36px]"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{helplineDisplay}</span>
            </a>
            <a
              href={`mailto:${supportEmail}`}
              className="inline-flex items-center gap-1.5 text-[#1D4ED8] dark:text-blue-300 hover:underline min-h-[36px] break-all"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{supportEmail}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
