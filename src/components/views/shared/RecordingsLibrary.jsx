// VidyaGram - Recorded Lessons & Low-Data Audio Replay (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { speakText, stopSpeech } from '../../../services/speech';
import { Button } from '../../ui/Button';
import { Play, Search, Download, User, Headphones, Video, Volume2 } from 'lucide-react';

export const RecordingsLibrary = () => {
  const { recordings, addDownload, lowDataMode, language } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [activePlayback, setActivePlayback] = useState(null);
  const [audioOnlyMode, setAudioOnlyMode] = useState(lowDataMode);

  const filtered = recordings.filter((rec) => {
    const matchesSearch =
      rec.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.chapter.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = subjectFilter === 'all' || rec.subject === subjectFilter;
    return matchesSearch && matchesSubject;
  });

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="p-3 rounded-2xl bg-blue-100 text-[#1D4ED8] shrink-0">
            <Video className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Recorded Classes</h1>
            <p className="text-xs sm:text-sm text-[#475569]">Replay offline or switch to audio-only to save data</p>
          </div>
        </div>
        {lowDataMode && (
          <span className="clay-amber px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto">
            <Headphones className="w-4 h-4" /> Audio Mode Active
          </span>
        )}
      </div>

      <div className="clay-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search lesson or chapter..."
            className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm rounded-2xl border border-slate-200 bg-[#F4F6F9]"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full text-xs sm:text-sm py-2.5 px-3 rounded-2xl border border-slate-200 bg-white"
          >
            <option value="all">All Subjects</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Science">Science</option>
            <option value="EVS">EVS</option>
          </select>
        </div>
      </div>

      {activePlayback && (
        <div className="clay-card p-5 space-y-4 bg-slate-900 text-white">
          <div className="flex items-center justify-between gap-2 border-b border-slate-700 pb-3">
            <div>
              <span className="text-xs text-blue-300 font-bold uppercase">{activePlayback.subject}</span>
              <h2 className="font-display text-base sm:text-lg font-bold text-white">{activePlayback.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setActivePlayback(null);
              }}
              className="bg-slate-800 px-3 py-1.5 rounded-xl text-xs font-bold text-white"
            >
              ✕ Close
            </button>
          </div>

          {audioOnlyMode || lowDataMode ? (
            <div className="p-6 rounded-2xl bg-slate-800 text-center space-y-3">
              <Headphones className="w-10 h-10 text-blue-300 mx-auto" />
              <div className="font-bold text-sm">Low-Data Audio Summary ({activePlayback.audioOnlySize})</div>
              <p className="font-reading text-xs sm:text-sm text-slate-200 max-w-lg mx-auto">{activePlayback.summary}</p>
              <Button
                size="sm"
                leftIcon={Volume2}
                onClick={() => speakText(`${activePlayback.title}. ${activePlayback.summary}`, language)}
              >
                Listen Summary Aloud
              </Button>
            </div>
          ) : (
            <video controls className="w-full rounded-2xl max-h-[340px] bg-black">
              <source src={activePlayback.videoUrl} type="video/mp4" />
            </video>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => setAudioOnlyMode(!audioOnlyMode)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 text-white font-semibold flex items-center gap-1.5"
            >
              <Headphones className="w-3.5 h-3.5" />
              {audioOnlyMode ? 'Audio-Only Active' : `Switch to Audio (${activePlayback.audioOnlySize})`}
            </button>
            {activePlayback.allowDownload && (
              <Button
                size="sm"
                leftIcon={Download}
                onClick={() => addDownload({ title: activePlayback.title, type: 'Recording', size: activePlayback.fileSize })}
              >
                Save Offline ({activePlayback.fileSize})
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((rec) => (
          <div key={rec.id} className="clay-card overflow-hidden flex flex-col justify-between">
            <div>
              <div className="bg-gradient-to-br from-[#1D4ED8] to-[#1E3A8A] p-5 text-white flex items-center justify-between">
                <span className="text-4xl">{rec.thumbnail}</span>
                <button
                  type="button"
                  onClick={() => setActivePlayback(rec)}
                  className="clay-pill w-12 h-12 bg-white text-[#1D4ED8] flex items-center justify-center"
                  aria-label={`Play ${rec.title}`}
                >
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </button>
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#1E3A8A] bg-blue-100 px-2.5 py-0.5 rounded-full">{rec.subject}</span>
                  <span className="font-mono-data text-[#475569] font-semibold">{rec.duration}</span>
                </div>
                <h3 className="font-display font-bold text-base text-[#0F172A]">{rec.title}</h3>
                <p className="text-xs text-[#475569]">{rec.chapter}</p>
                <div className="text-xs text-[#475569] flex items-center gap-1 pt-1">
                  <User className="w-3.5 h-3.5" /> {rec.teacher}
                </div>
              </div>
            </div>
            <div className="px-5 py-3.5 bg-[#F4F6F9] border-t border-slate-200/70 flex items-center justify-between text-xs">
              <span className="font-mono-data font-bold text-[#475569]">{rec.fileSize}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakText(`${rec.title}. ${rec.summary}`, language)}
                  className="p-1.5 rounded-full bg-white text-[#1D4ED8] border border-slate-200"
                  title="Listen summary"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => addDownload({ title: rec.title, type: 'Recording', size: rec.fileSize })}
                  className="text-[#1D4ED8] font-bold flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Save
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
