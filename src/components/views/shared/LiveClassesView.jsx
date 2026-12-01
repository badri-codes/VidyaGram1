// VidyaGram - Live Classes & Interactive Class Room (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Button } from '../../ui/Button';
import {
  Video,
  Calendar,
  Clock,
  User,
  Download,
  ExternalLink,
  Plus,
  Radio,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  PhoneOff,
  Info,
} from 'lucide-react';

export const LiveClassesView = () => {
  const { liveSessions, activeRole, currentUser, addLiveSession, addDownload, setCurrentView } = useApp();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [activeMeetingModal, setActiveMeetingModal] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  const [isMuted, setIsMuted] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [meetingChat, setMeetingChat] = useState([
    { sender: 'Meera Iyer (Teacher)', text: 'Good morning class! Please open your Maths notebook.', time: '11:00 AM' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Science');
  const [newDate, setNewDate] = useState('2026-11-29');
  const [newTime, setNewTime] = useState('10:00 AM - 10:45 AM');
  const [newZoomLink, setNewZoomLink] = useState('https://zoom.us/j/98421904321?pwd=DEMO');

  const handleCreateClass = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addLiveSession({
      title: newTitle,
      subject: newSubject,
      classId: 'cls-8a',
      className: 'Class 8-A',
      teacherName: currentUser.name,
      date: newDate,
      time: newTime,
      zoomMeetingId: '984 2190 4321',
      zoomPasscode: 'AROHA26',
      zoomJoinUrl: newZoomLink,
      attachments: [{ name: `${newSubject}_Notes.pdf`, size: '1.2 MB' }],
    });
    setShowScheduleModal(false);
    setNewTitle('');
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMeetingChat((prev) => [
      ...prev,
      {
        sender: `${currentUser.name} (You)`,
        text: chatInput,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setChatInput('');
  };

  const filteredSessions = liveSessions.filter((session) => {
    if (activeTab === 'live') return session.status === 'live';
    if (activeTab === 'upcoming') return session.status === 'upcoming' || session.status === 'live';
    if (activeTab === 'completed') return session.status === 'completed';
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="p-3 rounded-2xl bg-blue-100 text-[#1D4ED8] shrink-0">
            <Video className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Live Classes Schedule</h1>
            <p className="text-xs sm:text-sm text-[#475569]">Join scheduled teacher classes or download class notes</p>
          </div>
        </div>

        {activeRole === 'teacher' && (
          <Button size="sm" leftIcon={Plus} onClick={() => setShowScheduleModal(true)}>
            Schedule Class
          </Button>
        )}
      </div>

      {/* Segmented Filter Tabs */}
      <div className="clay-card ios-glass p-2 flex flex-wrap gap-1.5">
        {[
          { id: 'upcoming', label: 'Upcoming & Live' },
          { id: 'live', label: 'Live Now' },
          { id: 'completed', label: 'Completed & Replays' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-[#1D4ED8] text-white'
                : 'text-[#475569] hover:bg-blue-50 dark:text-slate-300 dark:hover:bg-slate-800/70'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSessions.map((session) => {
          const isLiveNow = session.status === 'live';

          return (
            <div key={session.id} className="clay-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-3 py-1 bg-blue-100 text-[#1E3A8A] rounded-full">
                    {session.subject}
                  </span>
                  {isLiveNow ? (
                    <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 bg-rose-100 text-rose-800 rounded-full">
                      <Radio className="w-3.5 h-3.5" /> LIVE
                    </span>
                  ) : session.status === 'completed' ? (
                    <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-[#475569] rounded-full">
                      Completed
                    </span>
                  ) : (
                    <span className="text-xs font-bold px-2.5 py-1 bg-emerald-100 text-[#064E3B] rounded-full">
                      Scheduled
                    </span>
                  )}
                </div>

                <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">{session.title}</h3>

                <div className="space-y-1 text-xs text-[#475569]">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{session.teacherName} ({session.className})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-mono-data">{session.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-mono-data">{session.time}</span>
                  </div>
                </div>

                {session.attachments?.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
                    {session.attachments.map((att, i) => (
                      <div key={i} className="flex items-center justify-between text-xs bg-[#F4F6F9] p-2 rounded-xl">
                        <span className="truncate font-semibold text-[#0F172A]">{att.name}</span>
                        <button
                          type="button"
                          onClick={() => addDownload(att)}
                          className="font-mono-data text-[#1D4ED8] font-bold flex items-center gap-1 shrink-0 ml-2"
                        >
                          <Download className="w-3.5 h-3.5" /> {att.size}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center gap-2">
                {session.status === 'completed' && session.recordingAvailable ? (
                  <Button fullWidth size="sm" variant="secondary" onClick={() => setCurrentView('recordings')}>
                    Watch Recording ({session.recordingDuration})
                  </Button>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant={isLiveNow ? 'danger' : 'primary'}
                      className="flex-1"
                      onClick={() => setActiveMeetingModal(session)}
                    >
                      {isLiveNow ? 'Join Live Room' : 'Open Class Room'}
                    </Button>
                    <a
                      href={session.zoomJoinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="clay-pill bg-slate-100 hover:bg-slate-200 text-[#0F172A] p-2.5"
                      title="Open external link"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* LIVE CLASS MODAL (Subtle info banner inside room modal only) */}
      {activeMeetingModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-3 sm:p-5 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[85vh]">
            <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between text-white text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                <span className="font-bold truncate">{activeMeetingModal.title}</span>
              </div>
              <button type="button" onClick={() => setActiveMeetingModal(null)} className="text-slate-300 hover:text-white font-bold px-2">
                ✕ Close
              </button>
            </div>

            <div className="bg-blue-950/80 border-b border-blue-900 px-4 py-2 text-[11px] text-blue-100 flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-blue-300 shrink-0" />
              <span>Interactive demo classroom preview — external Zoom link is also available for live school sessions.</span>
            </div>

            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              <div className="flex-1 bg-slate-950 p-4 flex flex-col items-center justify-center relative">
                <div className="w-full h-full bg-slate-900 rounded-2xl border border-slate-800 flex flex-col items-center justify-center p-6 text-center">
                  <div className="text-4xl mb-2">🔭</div>
                  <h3 className="font-display text-lg font-bold text-white">{activeMeetingModal.title}</h3>
                  <p className="text-xs text-slate-300 mt-2 max-w-md">
                    Teacher {activeMeetingModal.teacherName} · {activeMeetingModal.className}
                  </p>
                </div>
              </div>

              <div className="w-full md:w-72 bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 flex flex-col h-48 md:h-auto">
                <div className="p-3 border-b border-slate-800 text-xs font-bold text-slate-200">
                  Class Chat
                </div>
                <div className="flex-1 p-3 overflow-y-auto space-y-2 text-xs">
                  {meetingChat.map((m, idx) => (
                    <div key={idx} className="bg-slate-800 p-2.5 rounded-xl">
                      <div className="flex justify-between text-[10px] text-blue-300 font-bold mb-0.5">
                        <span>{m.sender}</span>
                        <span className="font-mono-data text-slate-400">{m.time}</span>
                      </div>
                      <p className="text-slate-100">{m.text}</p>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendChat} className="p-2 border-t border-slate-800 flex gap-1.5">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask teacher..."
                    className="flex-1 bg-slate-800 text-white text-xs px-3 py-2 rounded-xl border border-slate-700 focus:outline-none"
                  />
                  <button type="submit" className="bg-[#1D4ED8] text-white text-xs font-bold px-3 py-2 rounded-xl">
                    Send
                  </button>
                </form>
              </div>
            </div>

            <div className="bg-slate-950 px-4 py-3 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                    isMuted ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-white'
                  }`}
                >
                  {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isMuted ? 'Muted' : 'Mic On'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsVideoOn(!isVideoOn)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                    !isVideoOn ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-white'
                  }`}
                >
                  {!isVideoOn ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                  <span>{isVideoOn ? 'Video On' : 'Video Off'}</span>
                </button>
              </div>

              <Button variant="danger" size="sm" leftIcon={PhoneOff} onClick={() => setActiveMeetingModal(null)}>
                Leave
              </Button>
            </div>
          </div>
        </div>
      )}

      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="clay-card max-w-lg w-full p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-[#0F172A]">Schedule Live Class</h2>
            <form onSubmit={handleCreateClass} className="space-y-3 text-xs">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Topic e.g. Comparing Fractions"
                className="w-full p-3 rounded-2xl border border-slate-300 bg-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <select value={newSubject} onChange={(e) => setNewSubject(e.target.value)} className="p-3 rounded-2xl border border-slate-300 bg-white">
                  <option value="Mathematics">Mathematics</option>
                  <option value="Science">Science</option>
                  <option value="EVS">EVS</option>
                  <option value="English">English</option>
                </select>
                <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} className="p-3 rounded-2xl border border-slate-300 bg-white" />
              </div>
              <input type="text" value={newTime} onChange={(e) => setNewTime(e.target.value)} className="w-full p-3 rounded-2xl border border-slate-300 bg-white" />
              <input type="url" value={newZoomLink} onChange={(e) => setNewZoomLink(e.target.value)} className="w-full p-3 rounded-2xl border border-slate-300 bg-white" />
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" size="sm" onClick={() => setShowScheduleModal(false)}>Cancel</Button>
                <Button type="submit" size="sm">Publish</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
