// VidyaGram - Interactive Quizzes with Large Tap Targets, Instant Hints & Voice Read-Aloud
// Created by Team AROHA

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../../context/AppContext';
import { speakText, stopSpeech } from '../../../services/speech';
import { gradeQuiz, evaluateQuestionFeedback, formatQuizTimer } from '../../../utils/quizLogic';
import { Button } from '../../ui/Button';
import {
  Clock,
  ArrowRight,
  Check,
  X,
  Lock,
  FileCheck,
  Volume2,
  Lightbulb,
} from 'lucide-react';

export const QuizAssessmentView = () => {
  const { quizzes, quizAttempts, submitQuizAttempt, activeRole, setQuizzes, language, t } = useApp();
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [checkedQuestions, setCheckedQuestions] = useState({});
  const [revealedHints, setRevealedHints] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const handleStartQuiz = (quiz) => {
    stopSpeech();
    setActiveQuiz(quiz);
    setAnswers({});
    setCheckedQuestions({});
    setRevealedHints({});
    setQuizSubmitted(false);
    setTimeRemaining(quiz.durationMinutes * 60);
    setTimerRunning(true);
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    setTimerRunning(false);
    setQuizSubmitted(true);
    const totalScore = gradeQuiz(activeQuiz, answersRef.current);
    submitQuizAttempt(activeQuiz.id, totalScore, activeQuiz.totalMarks);
  };

  useEffect(() => {
    if (!timerRunning || !activeQuiz) return undefined;
    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setQuizSubmitted(true);
          const score = gradeQuiz(activeQuiz, answersRef.current);
          submitQuizAttempt(activeQuiz.id, score, activeQuiz.totalMarks);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, activeQuiz, submitQuizAttempt]);

  const handleSelectOption = (questionId, option) => {
    if (quizSubmitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
    setCheckedQuestions((prev) => ({ ...prev, [questionId]: true }));
  };

  const toggleSolutionsReveal = (quizId) => {
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === quizId ? { ...q, showSolutionsImmediately: !q.showSolutionsImmediately } : q
      )
    );
  };

  const currentScore = activeQuiz ? gradeQuiz(activeQuiz, answers) : 0;
  const currentPct = activeQuiz ? Math.round((currentScore / activeQuiz.totalMarks) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="clay-card p-5 sm:p-6 flex items-center gap-3.5">
        <span className="p-3 rounded-2xl bg-emerald-100 text-[#0F766E] shrink-0">
          <FileCheck className="w-6 h-6" />
        </span>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">Quizzes & Instant Hints</h1>
          <p className="text-xs sm:text-sm text-[#475569]">
            Large touch buttons, instant step-by-step hints, and voice read-aloud
          </p>
        </div>
      </div>

      {activeQuiz ? (
        <div className="clay-card p-5 sm:p-6 space-y-6">
          {/* Quiz Header & Progress Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 pb-4">
            <div>
              <span className="text-xs font-bold uppercase text-[#0F766E]">
                {activeQuiz.subject} · {activeQuiz.className}
              </span>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">{activeQuiz.title}</h2>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {!quizSubmitted && (
                <div className="clay-pill flex items-center gap-1.5 text-xs font-mono-data font-bold bg-amber-100 text-[#7C2D12] px-3.5 py-2">
                  <Clock className="w-4 h-4 text-[#C2410C]" />
                  <span>{formatQuizTimer(timeRemaining)}</span>
                </div>
              )}

              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  stopSpeech();
                  setTimerRunning(false);
                  setActiveQuiz(null);
                  setQuizSubmitted(false);
                }}
              >
                Exit Quiz
              </Button>
            </div>
          </div>

          {/* Progress Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-[#475569] mr-1">Progress:</span>
            {activeQuiz.questions.map((q, idx) => {
              const hasAnswer = Boolean((answers[q.id] || '').trim());
              const evaluation = evaluateQuestionFeedback(q, answers[q.id]);
              const isChecked = checkedQuestions[q.id] || quizSubmitted;

              let pillStyle = 'bg-slate-100 text-[#475569] border-slate-200';
              if (isChecked && hasAnswer) {
                pillStyle = evaluation.isCorrect
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-rose-600 text-white border-rose-600';
              } else if (hasAnswer) {
                pillStyle = 'bg-[#1D4ED8] text-white border-[#1D4ED8]';
              }

              return (
                <span
                  key={q.id}
                  className={`font-mono-data w-8 h-8 rounded-full border text-xs font-bold flex items-center justify-center ${pillStyle}`}
                >
                  {idx + 1}
                </span>
              );
            })}
          </div>

          {quizSubmitted && (
            <div className="clay-sage p-5 flex flex-col sm:flex-row items-center justify-between gap-4 vg-sheet-enter">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{currentPct >= 80 ? '🏆' : '🎉'}</span>
                <div>
                  <h3 className="font-display font-extrabold text-lg">
                    {currentPct >= 80 ? 'Excellent Mastery!' : 'Assessment Completed!'}
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold">
                    Score: <strong className="font-mono-data">{currentScore} / {activeQuiz.totalMarks}</strong> (<span className="font-mono-data">{currentPct}%</span>)
                  </p>
                </div>
              </div>

              {!activeQuiz.showSolutionsImmediately && (
                <div className="text-xs bg-amber-100 text-[#7C2D12] px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold">
                  <Lock className="w-4 h-4" /> Full solutions unlock after deadline
                </div>
              )}
            </div>
          )}

          {/* Questions */}
          <div className="space-y-5">
            {activeQuiz.questions.map((q, idx) => {
              const userAns = answers[q.id] || '';
              const evaluation = evaluateQuestionFeedback(q, userAns);
              const showInstantFeedback =
                (q.type === 'mcq' && checkedQuestions[q.id] && userAns) || quizSubmitted;
              const hintVisible = revealedHints[q.id];

              return (
                <div
                  key={q.id}
                  className={`p-5 rounded-3xl border-2 space-y-3 ${
                    showInstantFeedback
                      ? evaluation.isCorrect
                        ? 'border-emerald-300 bg-emerald-50/45'
                        : 'border-rose-300 bg-rose-50/45'
                      : 'border-slate-200 bg-[#F4F6F9]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-display font-bold text-base sm:text-lg text-[#0F172A]">
                      Q{idx + 1}. {q.question}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `Question ${idx + 1}. ${q.question}. ${
                              q.options ? 'Options: ' + q.options.join(', ') : ''
                            }`,
                            language
                          )
                        }
                        className="p-2 rounded-full bg-white text-[#1D4ED8] border border-blue-200 hover:bg-blue-50"
                        title="Read question aloud"
                        aria-label={`Read question ${idx + 1} aloud`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <span className="font-mono-data text-xs font-bold text-[#0F172A] bg-white px-2.5 py-1 rounded-full border border-slate-200">
                        {q.marks} Marks
                      </span>
                    </div>
                  </div>

                  {/* MCQ Large Tap Targets */}
                  {q.type === 'mcq' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = userAns === opt;
                        const isThisCorrect =
                          opt.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();

                        let optClass =
                          'border-slate-200 bg-white hover:border-[#1D4ED8] text-[#0F172A]';
                        if (isSelected) {
                          if (showInstantFeedback) {
                            optClass = isThisCorrect
                              ? 'border-[#0F766E] bg-emerald-100 text-[#064E3B] font-bold'
                              : 'border-rose-600 bg-rose-100 text-rose-950 font-bold';
                          } else {
                            optClass = 'border-[#1D4ED8] bg-blue-50 text-[#1E3A8A] font-bold';
                          }
                        } else if (
                          quizSubmitted &&
                          isThisCorrect &&
                          activeQuiz.showSolutionsImmediately
                        ) {
                          optClass = 'border-[#0F766E] bg-emerald-50 text-[#064E3B] font-bold';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() => handleSelectOption(q.id, opt)}
                            className={`min-h-[48px] px-4 py-3 rounded-2xl text-xs sm:text-sm text-left border-2 flex items-center justify-between gap-2 transition-all active:scale-[0.97] ${optClass}`}
                          >
                            <span>{opt}</span>
                            {showInstantFeedback && isSelected && (
                              isThisCorrect ? (
                                <Check className="w-4 h-4 text-[#064E3B] shrink-0" />
                              ) : (
                                <X className="w-4 h-4 text-rose-700 shrink-0" />
                              )
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Fill-in-the-blank Input */}
                  {q.type === 'fill_blank' && (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        disabled={quizSubmitted}
                        value={userAns}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="Type your answer..."
                        className="w-full sm:w-72 p-3 text-sm rounded-2xl border-2 border-slate-300 bg-white focus:outline-none focus:border-[#1D4ED8]"
                      />
                      {!quizSubmitted && (
                        <Button
                          size="sm"
                          onClick={() => setCheckedQuestions((prev) => ({ ...prev, [q.id]: true }))}
                        >
                          Check Answer
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Hint Button */}
                  {!quizSubmitted && q.hint && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                        className="text-xs font-semibold text-[#7C2D12] bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-full flex items-center gap-1"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        <span>{hintVisible ? 'Hide Hint' : t('quiz_hint', 'Need a Hint?')}</span>
                      </button>
                    </div>
                  )}

                  {hintVisible && q.hint && (
                    <div className="clay-amber font-reading p-3 text-xs sm:text-sm font-medium">
                      💡 <strong>Hint:</strong> {q.hint}
                    </div>
                  )}

                  {/* Immediate Explanation */}
                  {showInstantFeedback && !evaluation.isCorrect && (
                    <div className="p-3.5 rounded-2xl bg-white border border-rose-200 text-xs sm:text-sm text-[#0F172A] space-y-1">
                      <div className="font-bold text-rose-800">
                        Not quite — here is why:
                      </div>
                      <p className="font-reading">{q.explanation}</p>
                      {quizSubmitted && activeQuiz.showSolutionsImmediately && (
                        <div className="font-bold text-[#064E3B] pt-1">
                          Correct Answer: {q.correctAnswer}
                        </div>
                      )}
                    </div>
                  )}

                  {showInstantFeedback && evaluation.isCorrect && (
                    <div className="p-3 rounded-2xl bg-white border border-emerald-200 text-xs sm:text-sm text-[#064E3B] font-medium">
                      ✅ <strong>Correct!</strong> <span className="font-reading">{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!quizSubmitted ? (
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-slate-200/70">
              <span className="font-mono-data text-xs font-bold text-[#475569]">
                Answered {Object.keys(answers).filter((k) => answers[k]).length} of {activeQuiz.questions.length}
              </span>
              <Button
                size="lg"
                onClick={handleSubmitQuiz}
                className="w-full sm:w-auto !bg-none !bg-[#0F766E] hover:!bg-[#0D5F59] text-white"
              >
                {t('quiz_submit', 'Submit Quiz')}
              </Button>
            </div>
          ) : (
            <div className="flex justify-end pt-4 border-t border-slate-200/70">
              <Button
                size="md"
                onClick={() => {
                  setActiveQuiz(null);
                  setQuizSubmitted(false);
                }}
              >
                Back to Quizzes
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quizzes.map((quiz) => {
            const attempt = quizAttempts.find((a) => a.quizId === quiz.id);

            return (
              <div key={quiz.id} className="clay-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-[#064E3B] rounded-full">
                      {quiz.subject}
                    </span>
                    <span className="font-mono-data text-xs font-semibold text-[#475569]">Due: {quiz.dueDate}</span>
                  </div>

                  <h3 className="font-display font-bold text-base sm:text-lg text-[#0F172A]">{quiz.title}</h3>
                  <div className="font-mono-data flex flex-wrap items-center gap-3 text-xs font-semibold text-[#475569]">
                    <span>⏱ {quiz.durationMinutes} min</span>
                    <span>📝 {quiz.questions.length} Questions</span>
                    <span>🎯 {quiz.totalMarks} Marks</span>
                  </div>

                  {attempt && (
                    <div className="clay-sage px-3.5 py-2.5 text-xs font-bold flex items-center justify-between">
                      <span className="font-mono-data">Last Score: {attempt.score}/{attempt.totalMarks} ({attempt.percentage}%)</span>
                      <span>Completed ✓</span>
                    </div>
                  )}

                  {activeRole === 'teacher' && (
                    <div className="flex items-center justify-between text-xs bg-[#F4F6F9] p-2.5 rounded-2xl border border-slate-200">
                      <span className="font-semibold text-[#0F172A]">Immediate Solutions:</span>
                      <button
                        type="button"
                        onClick={() => toggleSolutionsReveal(quiz.id)}
                        className={`px-3 py-1 rounded-full font-bold ${
                          quiz.showSolutionsImmediately
                            ? 'bg-[#0F766E] text-white'
                            : 'bg-slate-200 text-[#0F172A]'
                        }`}
                      >
                        {quiz.showSolutionsImmediately ? 'Visible' : 'Locked'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#475569] font-semibold">{quiz.teacherName}</span>
                  <Button
                    size="sm"
                    rightIcon={ArrowRight}
                    onClick={() => handleStartQuiz(quiz)}
                  >
                    {attempt ? 'Practice Again' : t('btn_start_quiz', 'Start Quiz')}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
