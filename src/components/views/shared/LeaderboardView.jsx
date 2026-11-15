// VidyaGram - Gamification Badges & Privacy-Preserving Leaderboard
// Created by Team AROHA

import React from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Award, 
  Trophy, 
  Medal, 
  Star, 
  ShieldCheck, 
  Lock, 
  Flame, 
  Sparkles,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';

export const LeaderboardView = () => {
  const { 
    badges, 
    leaderboardEnabled, 
    setLeaderboardEnabled, 
    activeRole, 
    currentUser, 
    t 
  } = useApp();

  // Privacy-preserving leaderboard showing student initials and points earned through activities, NEVER individual exam marks!
  const leaderboardData = [
    { rank: 1, handle: 'A.P. (Roll 01)', points: 1420, badgesCount: 6, streak: 18, isUser: false },
    { rank: 2, handle: 'R.G. (Rahul Gowda - You)', points: 1280, badgesCount: 4, streak: 14, isUser: true },
    { rank: 3, handle: 'B.K. (Roll 03)', points: 1190, badgesCount: 5, streak: 12, isUser: false },
    { rank: 4, handle: 'S.M. (Roll 20)', points: 1040, badgesCount: 3, streak: 9, isUser: false },
    { rank: 5, handle: 'M.K. (Roll 08)', points: 980, badgesCount: 4, streak: 11, isUser: false },
    { rank: 6, handle: 'T.A. (Roll 21)', points: 910, badgesCount: 2, streak: 6, isUser: false },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <Trophy className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Learning Milestones & Class Leaderboard</h1>
            <p className="text-sm text-slate-500">Earn recognition for attendance, quiz participation, and virtual lab explorations</p>
          </div>
        </div>

        {/* Teacher control to toggle leaderboard */}
        {activeRole === 'teacher' && (
          <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-xl border border-slate-200 text-xs">
            <span className="font-semibold text-slate-700">Class Leaderboard:</span>
            <button
              onClick={() => setLeaderboardEnabled(!leaderboardEnabled)}
              className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1 ${
                leaderboardEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'
              }`}
            >
              {leaderboardEnabled ? 'Active ✓' : 'Hidden for Class ✗'}
            </button>
          </div>
        )}
      </div>

      {/* Earned Badges Showcase */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-base text-slate-800">Your Achievement Badges ({badges.length})</h3>
          </div>
          <span className="text-xs text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full font-bold">
            Total Points: {currentUser.totalPoints || 1280} pts
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((b) => (
            <div
              key={b.id}
              className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 flex flex-col justify-between hover:scale-[1.02] transition-transform"
            >
              <div>
                <div className="text-3xl mb-2">{b.icon}</div>
                <h4 className="font-bold text-sm text-slate-800">{b.name}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{b.description}</p>
              </div>
              <span className="text-[10px] text-amber-800 mt-3 font-medium">Earned on {b.earnedDate}</span>
            </div>
          ))}

          {/* Locked Badge Preview */}
          <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 opacity-70 flex flex-col justify-between">
            <div>
              <div className="text-3xl mb-2 text-slate-400">🔒</div>
              <h4 className="font-bold text-sm text-slate-600">Master Inquirer</h4>
              <p className="text-xs text-slate-500 mt-1">Ask 5 insightful science doubts answered by teacher</p>
            </div>
            <span className="text-[10px] text-slate-400 mt-3">Locked (3/5 completed)</span>
          </div>
        </div>
      </div>

      {/* Class Leaderboard */}
      {leaderboardEnabled ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-800">Class 9-B Learning Engagement Board</h3>
              <p className="text-xs text-slate-500">Points earned via attendance, quiz submissions & library reading</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Privacy Guard: Private marks are never displayed</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-semibold uppercase">
                <tr>
                  <th className="py-2.5 px-4">Rank</th>
                  <th className="py-2.5 px-4">Student</th>
                  <th className="py-2.5 px-4">Engagement Points</th>
                  <th className="py-2.5 px-4">Badges</th>
                  <th className="py-2.5 px-4">Study Streak</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {leaderboardData.map((row) => (
                  <tr 
                    key={row.rank}
                    className={`transition-colors ${
                      row.isUser ? 'bg-amber-50/70 font-semibold text-slate-900 ring-1 ring-amber-400' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <td className="py-3 px-4">
                      {row.rank === 1 ? '🥇 #1' : row.rank === 2 ? '🥈 #2' : row.rank === 3 ? '🥉 #3' : `#${row.rank}`}
                    </td>
                    <td className="py-3 px-4 font-mono font-medium">
                      {row.handle}
                    </td>
                    <td className="py-3 px-4 font-bold text-amber-700">
                      {row.points} pts
                    </td>
                    <td className="py-3 px-4">
                      {row.badgesCount} badges
                    </td>
                    <td className="py-3 px-4">
                      <span className="flex items-center gap-1 text-orange-600 font-semibold">
                        <Flame className="w-3.5 h-3.5 fill-current" /> {row.streak} Days
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-slate-100 border border-slate-300 p-8 rounded-2xl text-center text-slate-500 text-xs">
          Leaderboard participation is currently paused by Smt. Savitha Sharma to focus on offline revision.
        </div>
      )}
    </div>
  );
};
