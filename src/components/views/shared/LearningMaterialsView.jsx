// VidyaGram - Learning Materials & Textbooks (iOS Tactile Clay + Read-Aloud)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { speakText } from '../../../services/speech';
import { Button } from '../../ui/Button';
import { Search, Download, Eye, Plus, BookOpen, Volume2 } from 'lucide-react';

export const LearningMaterialsView = () => {
  const { materials, setMaterials, activeRole, currentUser, addDownload, language } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [previewMaterial, setPreviewMaterial] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Mathematics');
  const [newChapter, setNewChapter] = useState('');
  const [newPreview, setNewPreview] = useState('');

  const handleUpload = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setMaterials((prev) => [
      {
        id: `mat-${Date.now()}`,
        title: newTitle,
        subject: newSubject,
        classId: 'cls-8a',
        className: 'Class 8',
        chapter: newChapter || 'Revision Notes',
        type: 'Notes',
        language: 'English & Hindi',
        fileSize: '1.5 MB',
        downloadable: true,
        author: currentUser.name,
        publishedDate: new Date().toISOString().split('T')[0],
        contentPreview: newPreview || 'Teacher revision notes.',
      },
      ...prev,
    ]);
    setShowUploadModal(false);
    setNewTitle('');
    setNewChapter('');
    setNewPreview('');
  };

  const filtered = materials.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.chapter.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = subjectFilter === 'all' || m.subject === subjectFilter;
    return matchesSearch && matchesSubject;
  });

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="p-3 rounded-2xl bg-amber-100 text-[#C2410C] shrink-0">
            <BookOpen className="w-6 h-6" />
          </span>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Learning Materials</h1>
            <p className="text-xs sm:text-sm text-[#475569]">Notes, textbooks & model papers with file sizes shown</p>
          </div>
        </div>

        {activeRole === 'teacher' && (
          <Button size="sm" leftIcon={Plus} onClick={() => setShowUploadModal(true)}>
            Upload Material
          </Button>
        )}
      </div>

      <div className="clay-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search notes, textbooks, papers..."
            className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm rounded-2xl border border-slate-200 bg-[#F4F6F9]"
          />
        </div>
        <div className="md:col-span-4">
          <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} className="w-full text-xs sm:text-sm py-2.5 px-3 rounded-2xl border border-slate-200 bg-white">
            <option value="all">All Subjects</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Science">Science</option>
            <option value="EVS">EVS</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((mat) => (
          <div key={mat.id} className="clay-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 bg-amber-100 text-[#7C2D12] rounded-full">{mat.type}</span>
                <button
                  type="button"
                  onClick={() => speakText(`${mat.title}. ${mat.contentPreview}`, language)}
                  className="p-1.5 rounded-full bg-blue-50 text-[#1D4ED8]"
                  title="Read aloud"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">{mat.title}</h3>
              <p className="text-xs font-semibold text-[#1D4ED8]">{mat.subject} · {mat.chapter}</p>
              <p className="font-reading text-xs sm:text-sm text-[#475569] bg-[#F4F6F9] p-3.5 rounded-2xl leading-relaxed">{mat.contentPreview}</p>
            </div>

            <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs">
              <span className="font-mono-data font-bold text-[#475569]">{mat.fileSize}</span>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" leftIcon={Eye} onClick={() => setPreviewMaterial(mat)}>
                  Read
                </Button>
                <Button size="sm" leftIcon={Download} onClick={() => addDownload({ title: mat.title, type: mat.type, size: mat.fileSize })}>
                  Save
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {previewMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-4">
          <div className="clay-card max-w-xl w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200/70 pb-3">
              <div>
                <span className="text-xs font-bold text-[#1D4ED8] uppercase">{previewMaterial.subject}</span>
                <h3 className="font-display text-lg font-extrabold text-[#0F172A]">{previewMaterial.title}</h3>
              </div>
              <button type="button" onClick={() => setPreviewMaterial(null)} className="clay-pill px-3 py-1 bg-slate-100 font-bold text-xs">✕</button>
            </div>
            <p className="font-reading text-sm text-[#0F172A] leading-relaxed bg-[#F4F6F9] p-4 rounded-2xl">
              {previewMaterial.contentPreview}
            </p>
            <div className="flex justify-between items-center pt-2">
              <Button variant="pill" size="sm" leftIcon={Volume2} onClick={() => speakText(previewMaterial.contentPreview, language)} className="!bg-amber-100 !text-[#7C2D12]">
                Listen
              </Button>
              <Button
                size="sm"
                leftIcon={Download}
                onClick={() => {
                  addDownload({ title: previewMaterial.title, type: previewMaterial.type, size: previewMaterial.fileSize });
                  setPreviewMaterial(null);
                }}
              >
                Save ({previewMaterial.fileSize})
              </Button>
            </div>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="clay-card max-w-lg w-full p-6 space-y-4">
            <h2 className="font-display text-xl font-extrabold text-[#0F172A]">Upload Material</h2>
            <form onSubmit={handleUpload} className="space-y-3 text-xs">
              <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Title" className="w-full p-3 rounded-2xl border border-slate-300 bg-white" />
              <select value={newSubject} onChange={(e) => setNewSubject(e.target.value)} className="w-full p-3 rounded-2xl border border-slate-300 bg-white">
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="EVS">EVS</option>
              </select>
              <input type="text" value={newChapter} onChange={(e) => setNewChapter(e.target.value)} placeholder="Chapter" className="w-full p-3 rounded-2xl border border-slate-300 bg-white" />
              <textarea rows={3} value={newPreview} onChange={(e) => setNewPreview(e.target.value)} placeholder="Summary notes..." className="w-full p-3 rounded-2xl border border-slate-300 bg-white" />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setShowUploadModal(false)}>Cancel</Button>
                <Button type="submit" size="sm">Publish</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
