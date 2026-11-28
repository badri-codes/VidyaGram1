// VidyaGram - Verified Scholarships Portal (iOS Tactile Clay)
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { Award, ExternalLink, CheckCircle2, Search, Building2 } from 'lucide-react';

export const ScholarshipsView = () => {
  const { scholarships } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('all');

  const filtered = scholarships.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.organization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = classFilter === 'all' || s.targetClasses.includes(classFilter);
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex items-center gap-3.5">
        <span className="p-3 rounded-2xl bg-amber-100 text-[#C2410C] shrink-0">
          <Award className="w-6 h-6" />
        </span>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Scholarships</h1>
          <p className="text-xs sm:text-sm text-[#475569]">Verified government & foundation financial aid schemes</p>
        </div>
      </div>

      <div className="clay-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search scholarship..."
            className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm rounded-2xl border border-slate-200 bg-[#F4F6F9] text-[#0F172A]"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full text-xs sm:text-sm py-2.5 px-3 rounded-2xl border border-slate-200 bg-white text-[#0F172A]"
          >
            <option value="all">All Classes</option>
            <option value="Class 8">Class 8</option>
            <option value="Class 1 to 10">Class 1 to 10</option>
            <option value="Class 9">Class 9 & 11</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((sch) => (
          <div key={sch.id} className="clay-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-mono-data text-xs font-bold text-[#7C2D12] bg-amber-100 px-3 py-1 rounded-full">
                  {sch.amount}
                </span>
                <span className="font-mono-data inline-flex items-center gap-1 text-[11px] font-bold text-[#064E3B] bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified {sch.lastVerifiedDate}
                </span>
              </div>

              <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">{sch.name}</h3>
              <p className="text-xs font-semibold text-[#1D4ED8] flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 shrink-0" /> {sch.organization}
              </p>
              <p className="font-reading text-xs sm:text-sm text-[#475569] bg-[#F4F6F9] p-3.5 rounded-2xl leading-relaxed">
                <strong className="font-ui text-[#0F172A]">Eligibility:</strong> {sch.eligibility}
              </p>
              <div className="flex justify-between text-xs text-[#475569] font-semibold">
                <span>{sch.targetClasses}</span>
                <span className="font-mono-data">Deadline: {sch.deadline}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-[#475569]">
                {sch.requiredDocs.map((doc, i) => (
                  <div key={i}>✓ {doc}</div>
                ))}
              </div>
            </div>

            <a
              href={sch.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white text-xs font-semibold px-4 py-3 flex items-center justify-center gap-1.5"
            >
              <span>Apply on Official Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
