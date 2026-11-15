// VidyaGram - Learning Resources & Materials Repository
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  FileText, 
  Book, 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Plus, 
  Tag, 
  Globe, 
  CheckCircle,
  FileCheck,
  BookOpen
} from 'lucide-react';

export const LearningMaterialsView = () => {
  const { materials, setMaterials, activeRole, addDownload, t } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [previewMaterial, setPreviewMaterial] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // New Upload state for Teacher
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Science');
  const [newChapter, setNewChapter] = useState('');
  const [newType, setNewType] = useState('Notes');
  const [newLanguage, setNewLanguage] = useState('English & Kannada');
  const [newPreview, setNewPreview] = useState('');

  const handleUpload = (e) => {
    e.preventDefault();
    if (!newTitle) return;
    const item = {
      id: `mat-${Date.now()}`,
      title: newTitle,
      subject: newSubject,
      classId: 'cls-9b',
      className: 'Class 9',
      chapter: newChapter || 'General Revision',
      type: newType,
      language: newLanguage,
      fileSize: '1.5 MB',
      downloadable: true,
      author: 'Smt. Savitha Sharma',
      publishedDate: new Date().toISOString().split('T')[0],
      contentPreview: newPreview || 'Study document uploaded for curriculum revision.'
    };
    setMaterials(prev => [item, ...prev]);
    setShowUploadModal(false);
    setNewTitle('');
    setNewChapter('');
    setNewPreview('');
  };

  const filtered = materials.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.chapter.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || m.type === typeFilter;
    const matchesSubject = subjectFilter === 'all' || m.subject === subjectFilter;
    return matchesSearch && matchesType && matchesSubject;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <BookOpen className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Learning Materials & Textbooks</h1>
            <p className="text-sm text-slate-500">Government school syllabus notes, question banks, and model papers</p>
          </div>
        </div>

        {activeRole === 'teacher' && (
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Upload Learning Material
          </button>
        )}
      </div>

      {/* Filter / Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search notes, textbooks, MCQs..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Material Types</option>
            <option value="Notes">Revision Notes</option>
            <option value="Textbook">NCERT / State Textbooks</option>
            <option value="Model Paper">Model Question Papers</option>
            <option value="MCQs">MCQ Question Banks</option>
            <option value="Revision">Quick Formula Sheets</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Subjects</option>
            <option value="Science">Science</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Kannada">Kannada</option>
          </select>
        </div>
      </div>

      {/* Materials List / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((mat) => (
          <div
            key={mat.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-slate-300 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg">
                  {mat.type}
                </span>
                <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-slate-400" /> {mat.language}
                </span>
              </div>

              <h3 className="font-bold text-base text-slate-800 mb-1.5">{mat.title}</h3>
              <p className="text-xs font-medium text-indigo-700 mb-2">{mat.subject} · {mat.chapter}</p>
              <p className="text-xs text-slate-500 line-clamp-2 mb-4 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                {mat.contentPreview}
              </p>

              <div className="text-[11px] text-slate-400 space-y-0.5">
                <div>By {mat.author}</div>
                <div>Published: {mat.publishedDate}</div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="font-mono text-slate-500 text-[11px]">{mat.fileSize}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewMaterial(mat)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
                {mat.downloadable && (
                  <button
                    onClick={() => addDownload({ title: mat.title, type: mat.type, size: mat.fileSize })}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg font-medium flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* PREVIEW MODAL */}
      {previewMaterial && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <div>
                <span className="text-xs font-semibold text-amber-600 uppercase">{previewMaterial.type} · {previewMaterial.subject}</span>
                <h3 className="text-lg font-bold text-slate-800">{previewMaterial.title}</h3>
              </div>
              <button
                onClick={() => setPreviewMaterial(null)}
                className="text-slate-400 hover:text-slate-700 text-sm"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-3 leading-relaxed">
              <div className="p-3 bg-white rounded-lg border border-slate-200 font-medium">
                📄 <strong>Chapter / Module:</strong> {previewMaterial.chapter} | <strong>Language:</strong> {previewMaterial.language}
              </div>
              <p className="text-sm font-serif">
                {previewMaterial.contentPreview}
              </p>
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
                <p className="font-semibold mb-1">Teacher's Note for Class 9-B:</p>
                <p>Complete the exercise numericals from Section 9.3 before the Tuesday live test session. Formulas should be memorized on your revision card.</p>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t mt-4 text-xs">
              <span className="text-slate-500 font-mono">File Size: {previewMaterial.fileSize}</span>
              <button
                onClick={() => {
                  addDownload({ title: previewMaterial.title, type: previewMaterial.type, size: previewMaterial.fileSize });
                  setPreviewMaterial(null);
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl font-medium flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Save to Offline Downloads
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD MODAL FOR TEACHERS */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Publish Educational Material</h2>
            <form onSubmit={handleUpload} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Newton's Third Law Numericals Worksheet"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-amber-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Subject</label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  >
                    <option value="Science">Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Social Science">Social Science</option>
                    <option value="Kannada">Kannada</option>
                    <option value="English">English</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Resource Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  >
                    <option value="Notes">Revision Notes</option>
                    <option value="Model Paper">Model Question Paper</option>
                    <option value="MCQs">MCQ Bank</option>
                    <option value="Textbook">Textbook Chapter</option>
                    <option value="Revision">Formula Sheet</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Chapter / Topic</label>
                <input
                  type="text"
                  value={newChapter}
                  onChange={(e) => setNewChapter(e.target.value)}
                  placeholder="e.g. Chapter 9: Force & Laws of Motion"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Summary / Key Points Preview</label>
                <textarea
                  rows="3"
                  value={newPreview}
                  onChange={(e) => setNewPreview(e.target.value)}
                  placeholder="Key concepts, formulas, and homework instructions included..."
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                >
                  Publish Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
