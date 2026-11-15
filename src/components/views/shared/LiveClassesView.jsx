// VidyaGram - Live Classes & Zoom Integration
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Video, 
  Calendar, 
  Clock, 
  User, 
  FileText, 
  Download, 
  ExternalLink, 
  Plus, 
  CheckCircle, 
  Radio, 
  Mic, 
  MicOff, 
  Camera, 
  CameraOff, 
  Share2, 
  MessageSquare, 
  PhoneOff,
  AlertCircle
} from 'lucide-react';

export const LiveClassesView = () => {
  const { liveSessions, activeRole, addLiveSession, addDownload, t } = useApp();
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' | 'completed' | 'live'
  const [activeMeetingModal, setActiveMeetingModal] = useState(null); // Simulated Zoom Web Client
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // In-meeting state for simulated Zoom window
  const [isMuted, setIsMuted] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [meetingChat, setMeetingChat] = useState([
    { sender: 'Smt. Savitha Sharma (Teacher)', text: 'Good morning students! Please keep your Science notebook and pen ready.', time: '11:00 AM' },
    { sender: 'Rahul Gowda (You)', text: 'Good morning teacher! Yes, page 128 is open.', time: '11:01 AM' },
    { sender: 'Meena K.', text: 'Audio is crystal clear teacher.', time: '11:02 AM' }
  ]);
  const [chatInput, setChatInput] = useState('');

  // Schedule Class Form State (Teacher)
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Science');
  const [newDate, setNewDate] = useState('2026-11-17');
  const [newTime, setNewTime] = useState('10:00 AM - 10:45 AM');
  const [newZoomLink, setNewZoomLink] = useState('https://zoom.us/j/98421904321?pwd=DEMO');

  const handleCreateClass = (e) => {
    e.preventDefault();
    if (!newTitle) return;
    addLiveSession({
      title: newTitle,
      subject: newSubject,
      classId: 'cls-9b',
      className: 'Class 9-B',
      teacherName: 'Smt. Savitha Sharma',
      date: newDate,
      time: newTime,
      zoomMeetingId: '984 ' + Math.floor(1000 + Math.random() * 9000) + ' ' + Math.floor(1000 + Math.random() * 9000),
      zoomPasscode: 'AROHA26',
      zoomJoinUrl: newZoomLink,
      attachments: [{ name: `${newSubject}_Class_Notes.pdf`, size: '1.2 MB' }]
    });
    setShowScheduleModal(false);
    setNewTitle('');
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMeetingChat(prev => [...prev, {
      sender: 'Rahul Gowda (You)',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    setChatInput('');
  };

  const filteredSessions = liveSessions.filter(session => {
    if (activeTab === 'live') return session.status === 'live';
    if (activeTab === 'upcoming') return session.status === 'upcoming' || session.status === 'live';
    if (activeTab === 'completed') return session.status === 'completed';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-100 text-blue-700 rounded-xl">
              <Video className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Live Classes & Zoom Integration</h1>
              <p className="text-sm text-slate-500">Government School Online Classroom connected with Zoom</p>
            </div>
          </div>
        </div>

        {/* Action button for teachers */}
        {activeRole === 'teacher' && (
          <button
            onClick={() => setShowScheduleModal(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Schedule New Live Class
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-4">
        {[
          { id: 'upcoming', label: 'Upcoming Classes & Schedule' },
          { id: 'live', label: '🔴 Live Now' },
          { id: 'completed', label: 'Completed Classes & Recordings' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === tab.id
                ? 'border-amber-600 text-amber-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sessions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredSessions.map((session) => {
          const isLiveNow = session.status === 'live';

          return (
            <div 
              key={session.id}
              className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                isLiveNow 
                  ? 'border-red-400 ring-2 ring-red-400/20 shadow-md' 
                  : 'border-slate-200 shadow-sm hover:border-slate-300'
              }`}
            >
              <div>
                {/* Status Badges */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg">
                    {session.subject}
                  </span>
                  {isLiveNow ? (
                    <span className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 bg-red-100 text-red-600 rounded-full animate-pulse">
                      <Radio className="w-3.5 h-3.5" /> LIVE NOW
                    </span>
                  ) : session.status === 'completed' ? (
                    <span className="text-xs font-medium px-2.5 py-0.5 bg-slate-100 text-slate-500 rounded-full">
                      Completed
                    </span>
                  ) : (
                    <span className="text-xs font-medium px-2.5 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                      Scheduled
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-base text-slate-800 mb-2">{session.title}</h3>
                
                {/* Meta details */}
                <div className="space-y-1.5 text-xs text-slate-600 mb-4">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>{session.teacherName} ({session.className})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{session.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{session.time}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    Meeting ID: {session.zoomMeetingId}
                  </div>
                </div>

                {/* Attachments preview */}
                {session.attachments && session.attachments.length > 0 && (
                  <div className="mb-4 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">Class Study Attachments:</span>
                    <div className="space-y-1">
                      {session.attachments.map((att, i) => (
                        <div key={i} className="flex items-center justify-between text-xs bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                          <span className="truncate max-w-[180px] text-slate-700">{att.name}</span>
                          <button
                            onClick={() => addDownload(att)}
                            className="text-amber-600 hover:text-amber-700 text-[11px] font-medium flex items-center gap-1"
                          >
                            <Download className="w-3 h-3" /> Save ({att.size})
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
                {isLiveNow ? (
                  <>
                    <button
                      onClick={() => setActiveMeetingModal(session)}
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Video className="w-4 h-4" /> Join in Web App
                    </button>
                    <a
                      href={session.zoomJoinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-3 rounded-xl text-xs flex items-center justify-center"
                      title="Open Zoom App"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </>
                ) : session.status === 'completed' && session.recordingAvailable ? (
                  <button
                    onClick={() => alert(`Opening recording playback for: ${session.title}`)}
                    className="w-full bg-slate-800 hover:bg-slate-900 text-white font-medium py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <span>▶ Watch Recording ({session.recordingDuration})</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setActiveMeetingModal(session)}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <Video className="w-4 h-4" /> Enter Waiting Room
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* SIMULATED ZOOM EMBEDDED WEB CLIENT MODAL */}
      {activeMeetingModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 md:p-6 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[85vh]">
            {/* Zoom Title Bar */}
            <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between text-white text-xs">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                <span className="font-bold">VidyaGram Live Zoom Room · {activeMeetingModal.title}</span>
                <span className="text-slate-400">({activeMeetingModal.className})</span>
              </div>
              <button
                onClick={() => setActiveMeetingModal(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕ Close
              </button>
            </div>

            {/* Video Canvas & Chat Layout */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* Teacher Video Presentation Screen */}
              <div className="flex-1 bg-slate-950 p-4 flex flex-col items-center justify-center relative">
                {/* Simulated Teacher Screen Share / Camera */}
                <div className="w-full h-full bg-slate-900 rounded-xl border border-slate-800 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
                  <div className="absolute top-3 left-3 bg-slate-800/80 px-2.5 py-1 rounded text-[11px] text-white flex items-center gap-1.5">
                    <User className="w-3 h-3 text-amber-400" />
                    <span>Smt. Savitha Sharma (Speaking)</span>
                  </div>

                  {/* Teacher Presentation Slides simulation */}
                  <div className="max-w-md space-y-3">
                    <div className="text-4xl">🔭</div>
                    <h3 className="text-lg font-bold text-white">{activeMeetingModal.title}</h3>
                    <p className="text-xs text-slate-400">
                      "Remember class: An object at rest stays at rest unless acted upon by an unbalanced external force."
                    </p>
                    <div className="bg-slate-800 p-2.5 rounded-lg border border-slate-700 text-xs font-mono text-emerald-400">
                      Newton's First Law: Σ F = 0 ⟹ dv/dt = 0
                    </div>
                  </div>

                  {/* Self-camera thumbnail */}
                  <div className="absolute bottom-3 right-3 w-28 h-20 bg-slate-800 border border-slate-700 rounded-lg flex flex-col items-center justify-center text-[10px] text-slate-300">
                    {isVideoOn ? (
                      <span className="text-emerald-400">Camera On</span>
                    ) : (
                      <>
                        <User className="w-5 h-5 text-slate-500" />
                        <span>Rahul (You)</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* In-meeting Chat Sidebar */}
              <div className="w-full md:w-72 bg-slate-900 border-l border-slate-800 flex flex-col h-48 md:h-auto">
                <div className="p-3 border-b border-slate-800 text-xs font-semibold text-slate-300">
                  Class Live Chat (38 Students)
                </div>
                <div className="flex-1 p-3 overflow-y-auto space-y-2 text-xs">
                  {meetingChat.map((m, idx) => (
                    <div key={idx} className="bg-slate-800/80 p-2 rounded-lg border border-slate-700">
                      <div className="flex justify-between text-[10px] text-amber-400 mb-0.5">
                        <span className="font-semibold">{m.sender}</span>
                        <span className="text-slate-500">{m.time}</span>
                      </div>
                      <p className="text-slate-200">{m.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChat} className="p-2 border-t border-slate-800 flex gap-1.5">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask teacher..."
                    className="flex-1 bg-slate-800 text-white text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-amber-500"
                  />
                  <button type="submit" className="bg-amber-600 text-white text-xs px-2.5 py-1.5 rounded-lg">
                    Send
                  </button>
                </form>
              </div>
            </div>

            {/* Bottom Controls Bar */}
            <div className="bg-slate-950 px-6 py-3 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-2 rounded-xl text-xs flex items-center gap-1.5 font-medium ${
                    isMuted ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-slate-800 text-white'
                  }`}
                >
                  {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span>{isMuted ? 'Muted' : 'Unmute'}</span>
                </button>

                <button
                  onClick={() => setIsVideoOn(!isVideoOn)}
                  className={`p-2 rounded-xl text-xs flex items-center gap-1.5 font-medium ${
                    !isVideoOn ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-slate-800 text-white'
                  }`}
                >
                  {!isVideoOn ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                  <span>{isVideoOn ? 'Stop Video' : 'Start Video'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => alert("Raising virtual hand to ask Smt. Savitha Sharma a question.")}
                  className="bg-slate-800 hover:bg-slate-700 text-white text-xs px-3 py-2 rounded-xl flex items-center gap-1.5"
                >
                  ✋ Raise Hand
                </button>
                <button
                  onClick={() => setActiveMeetingModal(null)}
                  className="bg-red-600 hover:bg-red-700 text-white text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 font-bold shadow-sm"
                >
                  <PhoneOff className="w-4 h-4" /> Leave Class
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE CLASS MODAL (TEACHER) */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Schedule Live Zoom Class</h2>
            <form onSubmit={handleCreateClass} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Session Topic / Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Gravity & Free Fall Numericals"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Subject</label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600"
                  >
                    <option value="Science">Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Social Science">Social Science</option>
                    <option value="English">English</option>
                    <option value="Kannada">Kannada</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Time Slot</label>
                <input
                  type="text"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  placeholder="e.g. 11:00 AM - 11:45 AM"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Zoom Meeting Join URL</label>
                <input
                  type="url"
                  value={newZoomLink}
                  onChange={(e) => setNewZoomLink(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                >
                  Publish Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
