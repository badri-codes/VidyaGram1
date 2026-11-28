// VidyaGram - Badges & Privacy-Preserving Class Engagement Board (iOS Tactile Clay)
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { Award, Trophy, ShieldCheck, Flame } from 'lucide-react';

export const LeaderboardView = () => {
  const { badges, leaderboardEnabled, setLeaderboardEnabled, activeRole, currentUser } = useApp();

  const initials = currentUser.name
    .split(' ')
    .map((p) => p[0])
    .join('.')
    .toUpperCase();

  const leaderboardData = [
    { rank: 1, handle: 'A.V. (Roll 01)', points: 1420, badgesCount: 5, streak: 18, isUser: false },
    { rank: 2, handle: `${initials}. (${currentUser.name} - You)`, points: currentUser.totalPoints || 1280, badgesCount: badges.length, streak: currentUser.streakDays || 10, isUser: true },
    { rank: 3, handle: 'D.P. (Roll 02)', points: 1120, badgesCount: 4, streak: 12, isUser: false },
    { rank: 4, handle: 'R.K. (Roll 15)', points: 960, badgesCount: 3, streak: 8, isUser: false },
  ];

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="p-3 rounded-2xl bg-amber-100 text-[#C2410C] shrink-0">
            <Trophy className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Badges & Engagement</h1>
            <p className="text-xs sm:text-sm text-[#475569]">Recognizes reading streaks, labs, and quiz practice</p>
          </div>
        </div>

        {activeRole === 'teacher' && (
          <button
            type="button"
            onClick={() => setLeaderboardEnabled(!leaderboardEnabled)}
            className={`clay-pill px-4 py-2 text-xs font-bold ${
              leaderboardEnabled ? 'bg-[#0F766E] text-white' : 'bg-slate-200 text-[#0F172A]'
            }`}
          >
            {leaderboardEnabled ? 'Board Visible ✓' : 'Board Hidden'}
          </button>
        )}
      </div>

      <div className="clay-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#C2410C]" />
            <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Earned Badges ({badges.length})</h3>
          </div>
          <span className="font-mono-data clay-pill bg-amber-100 text-[#7C2D12] px-3 py-1 text-xs font-bold">
            {currentUser.totalPoints || 100} pts
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {badges.map((b) => (
            <div key={b.id} className="clay-amber p-4 flex flex-col justify-between gap-2">
              <div>
                <div className="text-3xl mb-1.5">{b.icon}</div>
                <h4 className="font-display font-bold text-sm">{b.name}</h4>
                <p className="text-xs opacity-85 mt-0.5">{b.description}</p>
              </div>
              <span className="font-mono-data text-[11px] font-semibold opacity-75">Earned {b.earnedDate}</span>
            </div>
          ))}
        </div>
      </div>

      {leaderboardEnabled && (
        <div className="clay-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">Class Engagement Board</h3>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#064E3B] bg-emerald-50 px-3 py-1 rounded-full">
              <ShieldCheck className="w-4 h-4" /> Exam marks are never displayed
            </span>
          </div>

          <div className="space-y-2.5">
            {leaderboardData.map((row) => (
              <div
                key={row.rank}
                className={`p-3.5 rounded-2xl flex items-center justify-between gap-2 text-xs sm:text-sm ${
                  row.isUser ? 'clay-sky font-bold' : 'bg-[#F4F6F9] text-[#0F172A] font-medium'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono-data font-bold shrink-0">#{row.rank}</span>
                  <span className="truncate">{row.handle}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0 font-mono-data">
                  <span className="text-[#C2410C] font-bold">{row.points} pts</span>
                  <span className="flex items-center gap-1 text-rose-700 font-bold">
                    <Flame className="w-3.5 h-3.5 fill-current" /> {row.streak}d
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
