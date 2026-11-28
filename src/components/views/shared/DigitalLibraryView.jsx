// VidyaGram - Digital Library & Audio Story Reader (iOS Tactile Clay + Serif Reading)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { speakText, stopSpeech } from '../../../services/speech';
import { Button } from '../../ui/Button';
import { Search, Download, Bookmark, Eye, Volume2, Moon, Sun, Type, BookMarked } from 'lucide-react';

export const DigitalLibraryView = () => {
  const { libraryBooks, addDownload, language } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [bookmarkedIds, setBookmarkedIds] = useState(['lib-01']);
  const [activeReadingBook, setActiveReadingBook] = useState(null);
  const [isNightMode, setIsNightMode] = useState(false);
  const [fontSize, setFontSize] = useState('text-base');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const toggleBookmark = (id) => {
    setBookmarkedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleReadAloud = (text) => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    speakText(text, language, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const filtered = libraryBooks.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || b.category.includes(categoryFilter);
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex items-center gap-3.5">
        <span className="p-3 rounded-2xl bg-amber-100 text-[#C2410C] shrink-0">
          <BookMarked className="w-6 h-6" />
        </span>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Digital Library</h1>
          <p className="text-xs sm:text-sm text-[#475569]">Storybooks, biographies & read-aloud reader</p>
        </div>
      </div>

      <div className="clay-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search storybooks or authors..."
            className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm rounded-2xl border border-slate-200 bg-[#F4F6F9] text-[#0F172A]"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full text-xs sm:text-sm py-2.5 px-3 rounded-2xl border border-slate-200 bg-white text-[#0F172A]"
          >
            <option value="all">All Categories</option>
            <option value="Storybooks">Panchatantra & Fables</option>
            <option value="Biographies">Indian Scientists</option>
            <option value="Supplementary">Environment & Science</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((book) => {
          const isBookmarked = bookmarkedIds.includes(book.id);
          return (
            <div key={book.id} className="clay-card p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl p-2.5 bg-[#F4F6F9] rounded-2xl">{book.coverIcon}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakText(`${book.title}. ${book.summary}`, language)}
                      className="p-2 rounded-xl bg-blue-50 text-[#1D4ED8]"
                      title="Listen summary"
                      aria-label={`Listen to ${book.title}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(book.id)}
                      className={`p-2 rounded-xl ${isBookmarked ? 'bg-amber-100 text-[#C2410C]' : 'bg-slate-100 text-[#475569]'}`}
                      aria-label="Bookmark"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A] mb-1">{book.title}</h3>
                <p className="text-xs text-[#1D4ED8] font-semibold mb-2">{book.author} · {book.targetAge}</p>
                <p className="font-reading text-xs sm:text-sm text-[#475569] line-clamp-3 leading-relaxed">{book.summary}</p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                <span className="font-mono-data text-xs font-bold text-[#475569]">{book.fileSize}</span>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" leftIcon={Eye} onClick={() => setActiveReadingBook(book)}>
                    Read
                  </Button>
                  <Button
                    size="sm"
                    leftIcon={Download}
                    onClick={() => addDownload({ title: book.title, type: 'Book', size: book.fileSize })}
                  >
                    Save
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {activeReadingBook && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-3 sm:p-5">
          <div
            className={`rounded-3xl max-w-2xl w-full flex flex-col h-[82vh] shadow-2xl overflow-hidden vg-sheet-enter ${
              isNightMode ? 'bg-slate-900 text-slate-100 border border-slate-700' : 'bg-white text-[#0F172A]'
            }`}
          >
            <div className="px-5 py-3.5 border-b border-slate-200/30 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-2xl">{activeReadingBook.coverIcon}</span>
                <h3 className="font-display font-bold text-base truncate">{activeReadingBook.title}</h3>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleReadAloud(activeReadingBook.content)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1 ${
                    isSpeaking ? 'bg-[#1D4ED8] text-white' : 'bg-amber-100 text-[#7C2D12]'
                  }`}
                >
                  <Volume2 className="w-4 h-4" /> {isSpeaking ? 'Stop' : 'Listen'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsNightMode(!isNightMode)}
                  className="p-2 rounded-xl bg-slate-200 text-slate-800"
                  aria-label="Toggle night mode"
                >
                  {isNightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFontSize((s) => (s === 'text-base' ? 'text-lg' : s === 'text-lg' ? 'text-xl' : 'text-base'))
                  }
                  className="p-2 rounded-xl bg-slate-200 text-slate-800"
                  aria-label="Cycle text size"
                >
                  <Type className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setIsSpeaking(false);
                    setActiveReadingBook(null);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className={`font-reading flex-1 p-6 overflow-y-auto leading-relaxed ${fontSize}`}>
              <p className="whitespace-pre-line">{activeReadingBook.content}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
