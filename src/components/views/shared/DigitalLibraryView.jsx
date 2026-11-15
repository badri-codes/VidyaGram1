// VidyaGram - Digital Library & Story Reader
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  BookOpen, 
  Search, 
  Filter, 
  Download, 
  Bookmark, 
  Eye, 
  Volume2, 
  Moon, 
  Sun, 
  Type, 
  Sparkles,
  BookMarked
} from 'lucide-react';

export const DigitalLibraryView = () => {
  const { libraryBooks, addDownload, t } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [bookmarkedIds, setBookmarkedIds] = useState(['lib-01']);
  const [activeReadingBook, setActiveReadingBook] = useState(null);

  // Reader Settings
  const [isNightMode, setIsNightMode] = useState(false);
  const [fontSize, setFontSize] = useState('text-sm'); // 'text-xs' | 'text-sm' | 'text-base' | 'text-lg'
  const [isSpeaking, setIsSpeaking] = useState(false);

  const toggleBookmark = (id) => {
    setBookmarkedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleReadAloud = (text) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      }
    } else {
      alert('Speech synthesis not supported on this browser.');
    }
  };

  const filtered = libraryBooks.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.author.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || b.category.includes(categoryFilter);
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <BookMarked className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Digital Library & Story Reader</h1>
            <p className="text-sm text-slate-500">Inspiring storybooks, national biographies, and supplementary reading</p>
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search storybooks, author, or topics..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Categories</option>
            <option value="Storybooks">Panchatantra & Folk Fables</option>
            <option value="Biographies">Biographies & Indian Pioneers</option>
            <option value="Supplementary">Environmental & Science Reading</option>
          </select>
        </div>
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((book) => {
          const isBookmarked = bookmarkedIds.includes(book.id);

          return (
            <div
              key={book.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-slate-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl p-2 bg-slate-100 rounded-xl">{book.coverIcon}</span>
                  <button
                    onClick={() => toggleBookmark(book.id)}
                    className={`p-2 rounded-xl transition-colors ${
                      isBookmarked ? 'bg-amber-100 text-amber-700' : 'bg-slate-50 text-slate-400 hover:text-slate-600'
                    }`}
                    title={isBookmarked ? 'Bookmarked' : 'Add Bookmark'}
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>
                </div>

                <h3 className="font-bold text-base text-slate-800 mb-1">{book.title}</h3>
                <p className="text-xs text-indigo-700 font-medium mb-2">{book.author} · {book.targetAge}</p>
                <p className="text-xs text-slate-500 line-clamp-3 mb-4 leading-relaxed">
                  {book.summary}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Languages: {book.language}</span>
                  <span>{book.pages} Pages</span>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="font-mono text-[11px] text-slate-500">{book.fileSize}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveReadingBook(book)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Read
                  </button>
                  <button
                    onClick={() => addDownload({ title: book.title, type: 'Book', size: book.fileSize })}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Download
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* BUILT-IN READER MODAL */}
      {activeReadingBook && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 md:p-6 backdrop-blur-sm">
          <div className={`rounded-2xl max-w-3xl w-full flex flex-col h-[85vh] shadow-2xl overflow-hidden transition-colors ${
            isNightMode ? 'bg-slate-900 text-slate-200 border border-slate-800' : 'bg-white text-slate-800 border border-slate-200'
          }`}>
            {/* Reader Header */}
            <div className={`px-5 py-3.5 border-b flex items-center justify-between ${
              isNightMode ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-50'
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-xl">{activeReadingBook.coverIcon}</span>
                <div>
                  <h3 className="font-bold text-sm truncate max-w-sm">{activeReadingBook.title}</h3>
                  <span className="text-[11px] text-slate-400">{activeReadingBook.author}</span>
                </div>
              </div>

              {/* Reader Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleReadAloud(activeReadingBook.content)}
                  className={`p-2 rounded-lg text-xs flex items-center gap-1 ${
                    isSpeaking ? 'bg-amber-600 text-white animate-pulse' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                  title="Read Aloud"
                >
                  <Volume2 className="w-4 h-4" />
                  <span className="hidden sm:inline">{isSpeaking ? 'Pause' : 'Read Aloud'}</span>
                </button>

                <button
                  onClick={() => setIsNightMode(!isNightMode)}
                  className="p-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs"
                  title="Toggle Dark/Night Mode"
                >
                  {isNightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                <button
                  onClick={() => {
                    if (fontSize === 'text-xs') setFontSize('text-sm');
                    else if (fontSize === 'text-sm') setFontSize('text-base');
                    else if (fontSize === 'text-base') setFontSize('text-lg');
                    else setFontSize('text-xs');
                  }}
                  className="p-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs flex items-center gap-0.5"
                  title="Cycle Text Size"
                >
                  <Type className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    if (isSpeaking && window.speechSynthesis) window.speechSynthesis.cancel();
                    setActiveReadingBook(null);
                  }}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white px-2 py-1 text-sm font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Reading Content Pane */}
            <div className={`flex-1 p-6 overflow-y-auto font-serif leading-relaxed space-y-4 ${fontSize}`}>
              <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-xs font-sans text-amber-800 dark:text-amber-200">
                📖 VidyaGram Inclusive Reader: Screen-reader & text-to-speech optimized for all students.
              </div>
              <p className="whitespace-pre-line text-justify">
                {activeReadingBook.content}
              </p>
            </div>

            {/* Bottom Footer */}
            <div className={`px-5 py-3 border-t text-xs flex justify-between items-center ${
              isNightMode ? 'border-slate-800 bg-slate-950 text-slate-400' : 'border-slate-200 bg-slate-50 text-slate-500'
            }`}>
              <span>Page 1 of {activeReadingBook.pages}</span>
              <button
                onClick={() => addDownload({ title: activeReadingBook.title, type: 'Book', size: activeReadingBook.fileSize })}
                className="text-amber-600 hover:underline flex items-center gap-1 font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Save Book for Offline Reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
