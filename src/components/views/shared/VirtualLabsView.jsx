// VidyaGram - LabXchange-Style NCERT Virtual Science Labs Workbench
// Created by Team AROHA

import React, { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { NCERT_LABS } from '../../../data/ncertLabs';
import { useLabSimulationShell } from '../../../hooks/useLabSimulationShell';
import { speakText, stopSpeech } from '../../../services/speech';
import { Button } from '../../ui/Button';
import { LabBenchSkeleton } from '../../ui/LoadingStates';
import PhScaleSimulation from '../../labs/simulations/PhScaleSimulation';
import OhmsLawSimulation from '../../labs/simulations/OhmsLawSimulation';
import { RayOpticsSimulation } from '../../labs/simulations/RayOpticsSimulation';
import { MicroscopeSimulation } from '../../labs/simulations/MicroscopeSimulation';
import {
  FlaskConical,
  Atom,
  Zap,
  Compass,
  Microscope,
  CheckCircle2,
  Clock,
  WifiOff,
  ArrowLeft,
  ArrowRight,
  Volume2,
  Square,
  RotateCcw,
  ShieldAlert,
  Lightbulb,
  Lock,
  Award,
  ClipboardList,
} from 'lucide-react';

const SUBJECT_FILTERS = ['All', 'Physics', 'Chemistry', 'Biology'];
const CLASS_FILTERS = ['All', 'Class 8', 'Class 9', 'Class 10'];

const STEP_KEYS = [
  { key: 'lab_step_context', fallback: 'Context & Objective' },
  { key: 'lab_step_apparatus', fallback: 'Apparatus & Materials' },
  { key: 'lab_step_prediction', fallback: 'Make a Prediction' },
  { key: 'lab_step_bench', fallback: 'Interactive Lab Bench' },
  { key: 'lab_step_observations', fallback: 'Live Observations & Data' },
  { key: 'lab_step_reflection', fallback: 'Reflection & Summary' },
];

function labTone(subject) {
  if (subject === 'Chemistry') return { card: 'clay-amber', icon: FlaskConical, accent: 'text-[#C2410C]', badge: 'bg-amber-100 text-[#7C2D12]' };
  if (subject === 'Biology') return { card: 'clay-sage', icon: Microscope, accent: 'text-[#0F766E]', badge: 'bg-emerald-100 text-[#064E3B]' };
  if (subject === 'Physics') return { card: 'clay-lavender', icon: Zap, accent: 'text-[#5B21B6]', badge: 'bg-purple-100 text-[#4C1D95]' };
  return { card: 'clay-sky', icon: Atom, accent: 'text-[#1D4ED8]', badge: 'bg-blue-100 text-[#1E3A8A]' };
}

function renderLabIcon(labId, className) {
  if (labId === 'lab-ph') return <FlaskConical className={className} />;
  if (labId === 'lab-ohm') return <Zap className={className} />;
  if (labId === 'lab-optics') return <Compass className={className} />;
  return <Microscope className={className} />;
}

function formatCellValue(value) {
  if (typeof value === 'number') return Number.isInteger(value) ? value : value.toFixed(2);
  return String(value ?? '—');
}

function LabWorkbench({ lab, onBack }) {
  const { lowDataMode, language, completedLabs, markLabCompleted, t } = useApp();
  const shell = useLabSimulationShell(lab, { completedLabs, markLabCompleted });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [skippedWarning, setSkippedWarning] = useState('');

  const handleSpeakContext = () => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    const text = `${lab.title}. NCERT Chapter: ${lab.ncertChapter}. ${lab.contextText}. Safety rules: ${lab.safetyRules.join('. ')}`;
    speakText(text, language, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleStepClick = (idx) => {
    if (idx >= 3 && !shell.predictionLocked) {
      setSkippedWarning('Tip: Lock in your hypothesis in Step 3 before running the experiment!');
      shell.goToStep(2);
      return;
    }
    setSkippedWarning('');
    shell.goToStep(idx);
  };

  const renderSimulationEngine = () => {
    const props = {
      onLogObservation: shell.logObservation,
      onStepComplete: (stepId) => shell.completeProtocolStep(stepId || lab.protocolSteps?.[3]?.id),
      lowDataMode,
    };
    if (lab.id === 'lab-ph') return <PhScaleSimulation {...props} />;
    if (lab.id === 'lab-ohm') return <OhmsLawSimulation {...props} />;
    if (lab.id === 'lab-optics') return <RayOpticsSimulation {...props} />;
    return <MicroscopeSimulation {...props} />;
  };

  const allReflectionsAnswered = lab.reflectionQuestions.every(
    (q) => shell.reflectionAnswers[q.id] !== undefined
  );

  const observationEntries = shell.observations.map((row) =>
    Object.entries(row).filter(([key]) => key !== 'id')
  );

  return (
    <div className="space-y-5">
      {/* Top Workbench Header */}
      <div className="clay-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="secondary" size="sm" leftIcon={ArrowLeft} onClick={() => { stopSpeech(); onBack(); }}>
            Lab Hub
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                {lab.subject} · {lab.grade} · {lab.ncertChapter}
              </span>
              {shell.isLabCompleted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#064E3B]">
                  <Award className="w-3.5 h-3.5" /> {t('lab_completed', 'Lab Completed')}
                </span>
              )}
            </div>
            <h1 className="font-display text-lg sm:text-2xl font-extrabold text-[#0F172A] truncate">
              {lab.title}
            </h1>
          </div>
        </div>

        <Button variant="ghost" size="sm" leftIcon={RotateCcw} onClick={shell.resetTrial}>
          {t('lab_reset', 'Reset Lab')}
        </Button>
      </div>

      {/* LabXchange-Style 6-Step Progress Stepper */}
      <div className="clay-card ios-glass p-2.5 flex items-center gap-1.5 overflow-x-auto">
        {STEP_KEYS.map((step, idx) => {
          const isCurrent = shell.currentStep === idx;
          const isDone = idx < shell.currentStep || (idx === 5 && shell.isLabCompleted);
          return (
            <button
              key={step.key}
              type="button"
              onClick={() => handleStepClick(idx)}
              className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                isCurrent
                  ? 'bg-gradient-to-b from-[#1D4ED8] to-[#1E3A8A] text-white shadow-sm'
                  : isDone
                    ? 'bg-emerald-50 text-[#064E3B] border border-emerald-200'
                    : 'text-[#475569] hover:bg-slate-100'
              }`}
            >
              <span
                className={`font-mono-data w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                  isCurrent ? 'bg-white/25 text-white' : isDone ? 'bg-[#0F766E] text-white' : 'bg-slate-200 text-[#0F172A]'
                }`}
              >
                {isDone && !isCurrent ? '✓' : idx + 1}
              </span>
              <span>{t(step.key, step.fallback)}</span>
            </button>
          );
        })}
      </div>

      {skippedWarning && (
        <div className="clay-amber px-4 py-2.5 text-xs font-semibold flex items-center gap-2">
          <Lightbulb className="w-4 h-4 shrink-0 text-[#C2410C]" />
          <span>{skippedWarning}</span>
        </div>
      )}

      {/* Split Guided Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Left/Top Workspace (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {shell.currentStep === 0 && (
            <div className="clay-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-[#0F766E]">Step 1 · NCERT Context</span>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-0.5">
                    {t('lab_step_context', 'Context & Objective')}
                  </h2>
                </div>
                <Button
                  variant="pill"
                  size="sm"
                  leftIcon={isSpeaking ? Square : Volume2}
                  onClick={handleSpeakContext}
                  className="!bg-amber-100 !text-[#7C2D12]"
                >
                  {isSpeaking ? t('stop_audio', 'Stop Audio') : t('listen_audio', 'Listen (Audio)')}
                </Button>
              </div>

              <div className="clay-sky p-5 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wide opacity-85">
                  NCERT Chapter: {lab.ncertChapter}
                </div>
                <p className="font-reading text-base sm:text-lg leading-relaxed text-[#0F172A]">
                  {lab.contextText}
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-display font-bold text-base text-[#0F172A] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#C2410C]" />
                  Lab Safety Guidelines
                </h3>
                <ul className="space-y-2">
                  {lab.safetyRules.map((rule, idx) => (
                    <li key={idx} className="p-3 rounded-2xl bg-[#F4F6F9] border border-slate-200/80 font-reading text-sm text-[#0F172A] flex items-start gap-2.5">
                      <span className="font-mono-data w-6 h-6 rounded-full bg-amber-100 text-[#7C2D12] text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end pt-2">
                <Button rightIcon={ArrowRight} onClick={() => shell.goToStep(1)}>
                  Next: Inspect Apparatus
                </Button>
              </div>
            </div>
          )}

          {shell.currentStep === 1 && (
            <div className="clay-card p-6 space-y-5">
              <div className="border-b border-slate-200/70 pb-4">
                <span className="text-xs font-bold uppercase text-[#1D4ED8]">Step 2 · Equipment Check</span>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-0.5">
                  {t('lab_step_apparatus', 'Apparatus & Materials')}
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] mt-1">
                  Tap each piece of equipment to inspect its purpose before forming your hypothesis.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {lab.apparatus.map((item) => {
                  const isChecked = shell.inspectedApparatus.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => shell.toggleApparatus(item.id)}
                      className={`p-4 rounded-[22px] border-2 text-left transition-all active:scale-[0.97] space-y-2 ${
                        isChecked
                          ? 'border-[#0F766E] bg-emerald-50/70 text-[#064E3B]'
                          : 'border-slate-200 bg-[#F4F6F9] hover:border-[#1D4ED8] text-[#0F172A]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono-data font-bold uppercase px-2 py-0.5 rounded-full bg-white text-[#1D4ED8]">
                          {item.icon}
                        </span>
                        {isChecked && <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />}
                      </div>
                      <div className="font-display font-bold text-base">{item.name}</div>
                      <p className="font-reading text-xs sm:text-sm opacity-85">{item.purpose}</p>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button variant="secondary" leftIcon={ArrowLeft} onClick={() => shell.goToStep(0)}>
                  Back
                </Button>
                <Button
                  rightIcon={ArrowRight}
                  onClick={() => {
                    shell.completeProtocolStep('inspect-kit');
                    shell.goToStep(2);
                  }}
                >
                  Next: Make a Prediction
                </Button>
              </div>
            </div>
          )}

          {shell.currentStep === 2 && (
            <div className="clay-card p-6 space-y-5">
              <div className="border-b border-slate-200/70 pb-4">
                <span className="text-xs font-bold uppercase text-[#5B21B6]">Step 3 · Scientific Hypothesis</span>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-0.5">
                  {t('lab_step_prediction', 'Make a Prediction')}
                </h2>
              </div>

              <p className="font-reading text-base sm:text-lg text-[#0F172A] bg-[#F4F6F9] p-4 rounded-2xl border border-slate-200">
                {lab.predictionPrompt}
              </p>

              <div className="space-y-2.5">
                {lab.predictionOptions.map((opt) => {
                  const isSelected = shell.selectedPrediction === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={shell.predictionLocked}
                      onClick={() => shell.setSelectedPrediction(opt)}
                      className={`w-full p-4 rounded-2xl border-2 text-left text-sm font-semibold flex items-center justify-between transition-all ${
                        isSelected
                          ? 'border-[#5B21B6] bg-purple-50 text-[#4C1D95]'
                          : 'border-slate-200 bg-white hover:border-[#1D4ED8] text-[#0F172A]'
                      }`}
                    >
                      <span>{opt}</span>
                      {shell.predictionLocked && isSelected && <Lock className="w-4 h-4 text-[#5B21B6]" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 gap-3">
                <Button variant="secondary" leftIcon={ArrowLeft} onClick={() => shell.goToStep(1)}>
                  Back
                </Button>
                <Button
                  disabled={!shell.selectedPrediction}
                  rightIcon={ArrowRight}
                  onClick={() => {
                    shell.lockPrediction(shell.selectedPrediction);
                    shell.completeProtocolStep('predict');
                    shell.goToStep(3);
                  }}
                >
                  {shell.predictionLocked ? 'Enter Lab Bench' : 'Lock Prediction & Start Lab'}
                </Button>
              </div>
            </div>
          )}

          {shell.currentStep === 3 && (
            <div className="space-y-4">
              {renderSimulationEngine()}

              <div className="clay-card p-4 flex flex-wrap items-center justify-between gap-3">
                <Button variant="secondary" size="sm" leftIcon={ArrowLeft} onClick={() => shell.goToStep(2)}>
                  Hypothesis
                </Button>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" leftIcon={RotateCcw} onClick={shell.resetTrial}>
                    Run Another Trial
                  </Button>
                  <Button size="sm" rightIcon={ArrowRight} onClick={() => shell.goToStep(4)}>
                    View Observations ({shell.observations.length})
                  </Button>
                </div>
              </div>
            </div>
          )}

          {shell.currentStep === 4 && (
            <div className="clay-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-[#0F766E]">Step 5 · Quantitative Log</span>
                  <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-0.5">
                    {t('lab_step_observations', 'Live Observations & Data')}
                  </h2>
                </div>
                <span className="font-mono-data text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-[#1E3A8A]">
                  {shell.observations.length} Logged Trials
                </span>
              </div>

              {shell.observations.length === 0 ? (
                <div className="clay-amber p-5 text-center space-y-3">
                  <p className="text-sm font-semibold">
                    No readings logged yet. Run a trial on the Interactive Lab Bench and click <strong>Log Reading</strong>.
                  </p>
                  <Button size="sm" onClick={() => shell.goToStep(3)}>
                    Go to Lab Bench
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-[#F4F6F9] text-[#0F172A] font-bold uppercase text-[11px]">
                      <tr>
                        <th className="py-3 px-3.5">Trial</th>
                        {lab.observationColumns.map((col) => (
                          <th key={col} className="py-3 px-3.5">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 font-mono-data">
                      {observationEntries.map((entries, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-blue-50/40">
                          <td className="py-3 px-3.5 font-bold text-[#475569]">#{rowIdx + 1}</td>
                          {entries.map(([key, val]) => (
                            <td key={key} className="py-3 px-3.5 font-semibold text-[#0F172A]">
                              {formatCellValue(val)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <Button variant="secondary" leftIcon={ArrowLeft} onClick={() => shell.goToStep(3)}>
                  Back to Bench
                </Button>
                <Button rightIcon={ArrowRight} onClick={() => shell.goToStep(5)}>
                  Next: Reflection & Summary
                </Button>
              </div>
            </div>
          )}

          {shell.currentStep === 5 && (
            <div className="clay-card p-6 space-y-5">
              <div className="border-b border-slate-200/70 pb-4">
                <span className="text-xs font-bold uppercase text-[#5B21B6]">Step 6 · Scientific Conclusion</span>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-0.5">
                  {t('lab_step_reflection', 'Reflection & Summary')}
                </h2>
              </div>

              {shell.selectedPrediction && (
                <div className="clay-lavender p-4 text-xs sm:text-sm space-y-1">
                  <div className="font-bold">Your Step 3 Hypothesis:</div>
                  <p className="font-reading">“{shell.selectedPrediction}” · Recorded <span className="font-mono-data font-bold">{shell.observations.length}</span> trial(s) to verify.</p>
                </div>
              )}

              <div className="space-y-4">
                {lab.reflectionQuestions.map((q, qIdx) => {
                  const chosen = shell.reflectionAnswers[q.id];
                  const answered = chosen !== undefined;
                  const isCorrect = chosen === q.correctIndex;

                  return (
                    <div key={q.id} className="p-4 rounded-2xl bg-[#F4F6F9] border border-slate-200 space-y-3">
                      <div className="font-display font-bold text-sm sm:text-base text-[#0F172A]">
                        {qIdx + 1}. {q.question}
                      </div>
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isPicked = chosen === optIdx;
                          let style = 'bg-white border-slate-200 text-[#0F172A] hover:border-[#1D4ED8]';
                          if (answered && optIdx === q.correctIndex) {
                            style = 'bg-emerald-100 border-[#0F766E] text-[#064E3B] font-bold';
                          } else if (isPicked && !isCorrect) {
                            style = 'bg-rose-100 border-rose-500 text-rose-900 font-bold';
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => shell.submitReflectionAnswer(q.id, optIdx)}
                              className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs sm:text-sm transition-all ${style}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <p className="font-reading text-xs sm:text-sm text-[#475569] bg-white p-3 rounded-xl border border-slate-200">
                          {isCorrect ? '✅ ' : '💡 '} {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {shell.isLabCompleted && (
                <div className="clay-sage p-4 flex items-center gap-3 vg-sheet-enter">
                  <Award className="w-6 h-6 text-[#0F766E] shrink-0" />
                  <div>
                    <div className="font-display font-bold text-sm sm:text-base">{t('lab_completed', 'Lab Completed')} Badge Earned!</div>
                    <div className="text-xs opacity-85">Saved to your personal VidyaGram profile.</div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <Button variant="secondary" leftIcon={ArrowLeft} onClick={() => shell.goToStep(4)}>
                  Observations
                </Button>
                <Button
                  disabled={!allReflectionsAnswered}
                  leftIcon={CheckCircle2}
                  onClick={shell.finishLab}
                  className="!bg-none !bg-[#0F766E] hover:!bg-[#0D5F59] text-white"
                >
                  {shell.isLabCompleted ? 'Completed ✓' : 'Complete Lab & Claim Badge'}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Guided Lab Notebook & Protocol Panel (4 cols) */}
        <aside className="lg:col-span-4 clay-card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#1D4ED8]" />
              <h3 className="font-display font-bold text-base text-[#0F172A]">Lab Protocol</h3>
            </div>
            <span className="font-mono-data text-xs font-bold text-[#475569]">
              Step {shell.currentStep + 1}/6
            </span>
          </div>

          <div className="space-y-2">
            {lab.protocolSteps.map((st, idx) => {
              const isDone = shell.completedProtocolSteps.has(st.id) || idx < shell.currentStep;
              const isCurrent = idx === shell.currentStep;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleStepClick(idx)}
                  className={`w-full text-left p-3 rounded-2xl border text-xs transition-all flex items-start gap-2.5 ${
                    isCurrent
                      ? 'bg-blue-50/80 border-[#1D4ED8] text-[#0F172A]'
                      : isDone
                        ? 'bg-emerald-50/60 border-emerald-200 text-[#064E3B]'
                        : 'bg-[#F4F6F9] border-slate-200/70 text-[#475569]'
                  }`}
                >
                  <span
                    className={`font-mono-data w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      isDone ? 'bg-[#0F766E] text-white' : isCurrent ? 'bg-[#1D4ED8] text-white' : 'bg-slate-200 text-[#475569]'
                    }`}
                  >
                    {isDone ? '✓' : idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-semibold">{st.label}</div>
                    {isCurrent && <p className="text-[11px] opacity-80 mt-0.5">{st.hint}</p>}
                  </div>
                </button>
              );
            })}
          </div>

          {shell.protocolHint && (
            <div className="clay-amber p-3 text-xs space-y-1">
              <div className="font-bold flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5" /> Hint
              </div>
              <p>{shell.protocolHint}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export const VirtualLabsView = () => {
  const { completedLabs, lowDataMode, t } = useApp();
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('All');
  const [activeLabId, setActiveLabId] = useState(null);
  const [isLoadingLab, setIsLoadingLab] = useState(false);

  const openLab = (labId) => {
    if (lowDataMode) {
      setActiveLabId(labId);
      return;
    }
    setIsLoadingLab(true);
    setActiveLabId(labId);
    window.setTimeout(() => setIsLoadingLab(false), 300);
  };

  const activeLab = NCERT_LABS.find((l) => l.id === activeLabId);

  if (activeLab) {
    if (isLoadingLab) return <LabBenchSkeleton lowDataMode={lowDataMode} />;
    return <LabWorkbench lab={activeLab} onBack={() => setActiveLabId(null)} />;
  }

  const filteredLabs = NCERT_LABS.filter((lab) => {
    const matchesSubject = subjectFilter === 'All' || lab.subject === subjectFilter;
    const matchesClass = classFilter === 'All' || lab.grade === classFilter || lab.tags?.includes(classFilter);
    return matchesSubject && matchesClass;
  });

  return (
    <div className="space-y-6">
      {/* Lab Hub Hero Banner */}
      <div className="clay-hero-emerald p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-semibold text-white">
              LabXchange-Style Guided Method
            </span>
            <span className="font-mono-data bg-white/15 px-3 py-1 rounded-full text-xs font-bold text-white">
              {completedLabs.length}/{NCERT_LABS.length} Completed
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            {t('nav_virtual_labs', 'NCERT Virtual Science Labs')}
          </h1>
          <p className="text-xs sm:text-sm text-emerald-50 max-w-2xl">
            Run interactive offline Physics, Chemistry, and Biology simulations with 6 guided scientific steps, predictions, and live data tables.
          </p>
        </div>

        <div className="bg-white/15 border border-white/25 rounded-2xl px-4 py-3 text-xs text-white shrink-0">
          <div className="font-bold flex items-center gap-1.5">
            <WifiOff className="w-4 h-4" /> 100% Offline Browser SVG
          </div>
          <div className="text-emerald-100 mt-0.5">Works without internet on shared phones</div>
        </div>
      </div>

      {/* Filters */}
      <div className="clay-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {SUBJECT_FILTERS.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubjectFilter(subj)}
              className={`clay-pill px-3.5 py-2 text-xs font-semibold shrink-0 ${
                subjectFilter === subj
                  ? 'bg-[#1D4ED8] text-white'
                  : 'bg-[#F4F6F9] text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {CLASS_FILTERS.map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setClassFilter(cls)}
              className={`clay-pill px-3 py-1.5 text-xs font-semibold shrink-0 ${
                classFilter === cls
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-white border border-slate-200 text-[#475569]'
              }`}
            >
              {cls}
            </button>
          ))}
        </div>
      </div>

      {/* Lab Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredLabs.map((lab) => {
          const tone = labTone(lab.subject);
          const isCompleted = completedLabs.includes(lab.id);

          return (
            <div key={lab.id} className="clay-card clay-card-interactive p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${tone.badge}`}>
                      {lab.subject} · {lab.grade}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-[#475569]">
                      {lab.difficulty}
                    </span>
                  </div>

                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-[#064E3B]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {t('lab_completed', 'Lab Completed')}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-[#1E3A8A]">
                      Offline Ready
                    </span>
                  )}
                </div>

                <div className="flex items-start gap-3.5">
                  <span className={`w-12 h-12 rounded-2xl ${tone.card} flex items-center justify-center shrink-0`}>
                    {renderLabIcon(lab.id, `w-6 h-6 ${tone.accent}`)}
                  </span>
                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
                      {lab.title}
                    </h2>
                    <p className="text-xs font-semibold text-[#1D4ED8] mt-0.5">
                      NCERT: {lab.ncertChapter}
                    </p>
                  </div>
                </div>

                <p className="font-reading text-sm text-[#475569] leading-relaxed">
                  {lab.contextText}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-3">
                <span className="font-mono-data text-xs font-semibold text-[#475569] flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> ~{lab.duration} min · 6 Steps
                </span>
                <Button size="sm" rightIcon={ArrowRight} onClick={() => openLab(lab.id)}>
                  {isCompleted ? 'Revisit Lab' : 'Launch Lab'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
