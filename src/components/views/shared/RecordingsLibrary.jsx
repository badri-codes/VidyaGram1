// VidyaGram - Recorded Classes Library & Offline Replay
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Play, 
  Search, 
  Filter, 
  Download, 
  Clock, 
  User, 
  Calendar, 
  FileText, 
  Headphones, 
  CheckCircle2, 
  Video,
  Volume2
} from 'lucide-react';

export const RecordingsLibrary = () => {
  const { recordings, addDownload, lowDataMode, t } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [activePlayback, setActivePlayback] = useState(null); // Selected recording
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [audioOnlyMode, setAudioOnlyMode] = useState(lowDataMode);

  const filtered = recordings.filter(rec => {
    const matchesSearch = rec.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          rec.chapter.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          rec.teacher.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = subjectFilter === 'all' || rec.subject === subjectFilter;
    return matchesSearch && matchesSubject;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
            <Video className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Recorded Classes Library</h1>
            <p className="text-sm text-slate-500">Search, replay, and download verified online classes for revision</p>
          </div>
        </div>

        {/* Low-data audio-only badge */}
        {lowDataMode && (
          <span className="text-xs bg-amber-100 text-amber-800 px-3 py-1.5 rounded-xl font-medium flex items-center gap-1.5">
            <Headphones className="w-4 h-4" /> Audio-Only Mode Recommended
          </span>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by topic, chapter, or teacher name..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="md:col-span-4 flex gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Subjects</option>
            <option value="Science">Science</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Social Science">Social Science</option>
          </select>
        </div>
      </div>

      {/* Video Player Modal when active */}
      {activePlayback && (
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 text-white space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <span className="text-xs text-amber-400 font-bold uppercase">{activePlayback.subject} · {activePlayback.chapter}</span>
              <h2 className="text-lg font-bold">{activePlayback.title}</h2>
            </div>
            <button
              onClick={() => setActivePlayback(null)}
              className="text-slate-400 hover:text-white text-sm bg-slate-800 px-3 py-1 rounded-lg"
            >
              ✕ Close Player
            </button>
          </div>

          {/* Player Screen */}
          <div className="relative bg-black rounded-xl overflow-hidden aspect-video max-h-[380px] flex items-center justify-center">
            {audioOnlyMode ? (
              <div className="flex flex-col items-center justify-center space-y-3 p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-indigo-600/30 border border-indigo-400 flex items-center justify-center animate-pulse">
                  <Headphones className="w-8 h-8 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-200">Low-Data Audio Stream Active</h3>
                  <p className="text-xs text-slate-400">Saving 80% mobile data for rural connectivity ({activePlayback.audioOnlySize})</p>
                </div>
                <audio controls className="w-64 max-w-full">
                  <source src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" type="audio/mpeg" />
                </audio>
              </div>
            ) : (
              <video
                controls
                className="w-full h-full object-contain"
                poster="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60"
              >
                <source src={activePlayback.videoUrl} type="video/mp4" />
                Your browser does not support video playback.
              </video>
            )}
          </div>

          {/* Player Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Playback Speed:</span>
              {[0.75, 1.0, 1.25, 1.5].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-1 rounded ${
                    playbackSpeed === spd ? 'bg-amber-600 text-white font-bold' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setAudioOnlyMode(!audioOnlyMode)}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium ${
                  audioOnlyMode ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300'
                }`}
              >
                <Headphones className="w-3.5 h-3.5" />
                {audioOnlyMode ? 'Audio Stream (Active)' : 'Switch to Audio-Only (Low Data)'}
              </button>

              {activePlayback.allowDownload && (
                <button
                  onClick={() => addDownload({ title: activePlayback.title, type: 'Recording', size: activePlayback.fileSize })}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium"
                >
                  <Download className="w-3.5 h-3.5" /> Save Offline ({activePlayback.fileSize})
                </button>
              )}
            </div>
          </div>

          {/* Lesson Transcript / Summary Note */}
          <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700 text-xs">
            <span className="font-semibold text-amber-400 block mb-1">Teacher Summary & Key Takeaways:</span>
            <p className="text-slate-300 leading-relaxed">{activePlayback.summary}</p>
          </div>
        </div>
      )}

      {/* Recordings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((rec) => (
          <div 
            key={rec.id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:border-slate-300 flex flex-col justify-between"
          >
            <div>
              {/* Thumbnail / Header */}
              <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 text-white flex items-center justify-between relative">
                <div className="text-4xl">{rec.thumbnail}</div>
                <button
                  onClick={() => setActivePlayback(rec)}
                  className="w-12 h-12 rounded-full bg-amber-500 hover:bg-amber-600 text-slate-900 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                  title="Play Recording"
                >
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                </button>
                <span className="absolute bottom-2 right-3 text-[10px] bg-black/60 px-2 py-0.5 rounded text-slate-300 font-mono">
                  {rec.duration}
                </span>
              </div>

              {/* Content info */}
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                    {rec.subject}
                  </span>
                  <span className="text-[11px] text-slate-400">{rec.date}</span>
                </div>

                <h3 className="font-bold text-sm text-slate-800 line-clamp-1">{rec.title}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{rec.chapter}</p>

                <div className="pt-2 text-xs text-slate-500 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{rec.teacher}</span>
                </div>
              </div>
            </div>

            {/* Bottom Download & Size Info */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-mono text-[11px]">Size: {rec.fileSize}</span>
              {rec.allowDownload ? (
                <button
                  onClick={() => addDownload({ title: rec.title, type: 'Recording', size: rec.fileSize })}
                  className="text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
              ) : (
                <span className="text-slate-400 text-[11px] italic">Streaming Only</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
