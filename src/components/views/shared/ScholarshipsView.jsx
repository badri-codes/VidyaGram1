// VidyaGram - Verified Government & Foundation Scholarships Portal
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  Award, 
  ExternalLink, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  FileText, 
  Filter, 
  Search, 
  Plus, 
  ShieldCheck, 
  AlertCircle,
  Building2
} from 'lucide-react';

export const ScholarshipsView = () => {
  const { scholarships, setScholarships, activeRole, t } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [selectedScholarship, setSelectedScholarship] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // New scholarship form
  const [newName, setNewName] = useState('');
  const [newOrg, setNewOrg] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newTarget, setNewTarget] = useState('Class 9 to 12');
  const [newDeadline, setNewDeadline] = useState('2026-12-31');
  const [newEligibility, setNewEligibility] = useState('');
  const [newUrl, setNewUrl] = useState('https://scholarships.gov.in');

  const handleAddScholarship = (e) => {
    e.preventDefault();
    if (!newName) return;
    const item = {
      id: `sch-${Date.now()}`,
      name: newName,
      organization: newOrg || 'State Education Department',
      amount: newAmount || '₹10,000 per annum',
      targetClasses: newTarget,
      eligibility: newEligibility || 'Government school students meeting attendance and marks criteria.',
      deadline: newDeadline,
      verified: true,
      lastVerifiedDate: new Date().toISOString().split('T')[0],
      officialUrl: newUrl,
      requiredDocs: ['Aadhaar Card', 'Income Certificate', 'Marks Card', 'Bank Passbook']
    };
    setScholarships(prev => [item, ...prev]);
    setShowAddModal(false);
    setNewName('');
  };

  const filtered = scholarships.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.organization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = classFilter === 'all' || s.targetClasses.includes(classFilter);
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <Award className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Scholarship & Financial Aid Portal</h1>
            <p className="text-sm text-slate-500">Verified Central, State, and Team AROHA Foundation scholarships for government school students</p>
          </div>
        </div>

        {activeRole === 'admin' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Scholarship Listing
          </button>
        )}
      </div>

      {/* Verification Notice */}
      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center gap-3 text-xs text-emerald-900">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
        <div>
          <span className="font-bold">Team AROHA Verified Portal:</span> All listings link directly to authentic official government portals (National Scholarship Portal, Karnataka State Scholarship Portal SSP, NTA). Always verify fee exemption schemes with your school principal.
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
            placeholder="Search scholarship name, ministry, or keywords..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Class Eligibility</option>
            <option value="Class 9">Class 9 Specific</option>
            <option value="Class 10">Class 10 Specific</option>
            <option value="Class 1 to 10">Primary & Secondary</option>
            <option value="Class 11 & 12">Senior Secondary / PUC</option>
          </select>
        </div>
      </div>

      {/* Scholarships Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((sch) => {
          const isExpired = new Date(sch.deadline) < new Date();

          return (
            <div
              key={sch.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-slate-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-lg">
                    {sch.amount}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {sch.verified && (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Verified {sch.lastVerifiedDate}
                      </span>
                    )}
                    {isExpired && (
                      <span className="text-[11px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
                        Expired
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="font-bold text-base text-slate-800 mb-1">{sch.name}</h3>
                <p className="text-xs text-indigo-700 font-medium mb-3 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-indigo-500" /> {sch.organization}
                </p>

                <p className="text-xs text-slate-600 mb-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                  <strong>Eligibility:</strong> {sch.eligibility}
                </p>

                <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                  <span>Target: <strong>{sch.targetClasses}</strong></span>
                  <span className="font-medium text-amber-900">Deadline: {sch.deadline}</span>
                </div>

                {/* Required Documents Checklist */}
                <div>
                  <span className="text-[11px] font-bold text-slate-500 block mb-1">Required Documents Checklist:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] text-slate-600">
                    {sch.requiredDocs.map((doc, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <span className="text-emerald-600">✓</span>
                        <span className="truncate">{doc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Official Gov Portal</span>
                <a
                  href={sch.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm"
                >
                  <span>Apply on Official Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADMIN ADD MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Add Verified Scholarship Listing</h2>
            <form onSubmit={handleAddScholarship} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Scholarship Title</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Inspire Award MANAK Scheme"
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Grant Amount</label>
                  <input
                    type="text"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="e.g. ₹10,000 project grant"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Deadline Date</label>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Eligibility Criteria</label>
                <textarea
                  rows="3"
                  value={newEligibility}
                  onChange={(e) => setNewEligibility(e.target.value)}
                  placeholder="Class, income criteria, minimum marks..."
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Official Application Link</label>
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold"
                >
                  Publish Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
