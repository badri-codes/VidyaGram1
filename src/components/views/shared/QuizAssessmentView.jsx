// VidyaGram - Quizzes & Interactive Assessments Engine
// Created by Team AROHA

import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { 
  CheckCircle, 
  HelpCircle, 
  Clock, 
  Award, 
  RotateCcw, 
  ArrowRight, 
  Check, 
  X, 
  Eye, 
  Lock, 
  AlertCircle,
  FileCheck
} from 'lucide-react';

export const QuizAssessmentView = () => {
  const { quizzes, quizAttempts, submitQuizAttempt, activeRole, setQuizzes, t } = useApp();
  const [activeQuiz, setActiveQuiz] = useState(null); // Currently selected quiz for taking
  const [answers, setAnswers] = useState({}); // { q1: 'kg·m/s', q4: 'different' }
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0); // in seconds
  const [timerRunning, setTimerRunning] = useState(false);

  // Start Quiz
  const handleStartQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setAnswers({});
    setQuizSubmitted(false);
    setTimeRemaining(quiz.durationMinutes * 60);
    setTimerRunning(true);
  };

  // Timer countdown
  useEffect(() => {
    let interval = null;
    if (timerRunning && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setTimerRunning(false);
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning, timeRemaining]);

  // Handle Answer selection
  const handleSelectOption = (questionId, option) => {
    if (quizSubmitted) return;
    setAnswers(prev => ({ ...prev, [questionId]: option }));
  };

  // Auto-grade submission
  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    setTimerRunning(false);
    setQuizSubmitted(true);

    let totalScore = 0;
    activeQuiz.questions.forEach(q => {
      const userAns = (answers[q.id] || '').trim().toLowerCase();
      const correctAns = q.correctAnswer.trim().toLowerCase();
      if (userAns === correctAns) {
        totalScore += q.marks;
      }
    });

    submitQuizAttempt(activeQuiz.id, totalScore, activeQuiz.totalMarks);
  };

  // Toggle teacher solutions visibility
  const toggleSolutionsReveal = (quizId) => {
    setQuizzes(prev => prev.map(q => {
      if (q.id === quizId) {
        return { ...q, showSolutionsImmediately: !q.showSolutionsImmediately };
      }
      return q;
    }));
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Calculate current score if submitted
  const getSubmissionStats = () => {
    if (!activeQuiz) return { score: 0, pct: 0 };
    let score = 0;
    activeQuiz.questions.forEach(q => {
      if ((answers[q.id] || '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()) {
        score += q.marks;
      }
    });
    const pct = Math.round((score / activeQuiz.totalMarks) * 100);
    return { score, pct };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
            <FileCheck className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Quizzes & Online Assessments</h1>
            <p className="text-sm text-slate-500">Auto-graded objective tests with immediate feedback and performance tracking</p>
          </div>
        </div>
      </div>

      {/* ACTIVE QUIZ RUNNER INTERFACE */}
      {activeQuiz ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          {/* Quiz Top bar with Timer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-semibold text-emerald-600 uppercase">{activeQuiz.subject} · {activeQuiz.className}</span>
              <h2 className="text-xl font-bold text-slate-800">{activeQuiz.title}</h2>
            </div>

            <div className="flex items-center gap-4">
              {!quizSubmitted && (
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold bg-amber-50 text-amber-800 px-3 py-1.5 rounded-xl border border-amber-200">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Time Left: {formatTimer(timeRemaining)}</span>
                </div>
              )}

              <button
                onClick={() => { setActiveQuiz(null); setQuizSubmitted(false); }}
                className="text-xs text-slate-500 hover:text-slate-800 bg-slate-100 px-3 py-1.5 rounded-lg"
              >
                Exit Quiz
              </button>
            </div>
          </div>

          {/* Submission Score Banner */}
          {quizSubmitted && (
            <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">🎉</span>
                <div>
                  <h3 className="font-bold text-lg text-emerald-950">Assessment Completed!</h3>
                  <p className="text-xs text-emerald-700">
                    Your Score: <strong>{getSubmissionStats().score} / {activeQuiz.totalMarks}</strong> ({getSubmissionStats().pct}%)
                  </p>
                </div>
              </div>

              {!activeQuiz.showSolutionsImmediately && (
                <div className="text-xs text-amber-800 bg-amber-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                  <Lock className="w-4 h-4" /> Solutions will be released after class submission deadline
                </div>
              )}
            </div>
          )}

          {/* Questions List */}
          <div className="space-y-6">
            {activeQuiz.questions.map((q, idx) => {
              const userAns = answers[q.id];
              const isCorrect = (userAns || '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();

              return (
                <div 
                  key={q.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    quizSubmitted
                      ? isCorrect 
                        ? 'border-emerald-300 bg-emerald-50/30' 
                        : 'border-red-300 bg-red-50/30'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="font-bold text-sm text-slate-800">
                      Question {idx + 1}. {q.question}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200 shrink-0">
                      {q.marks} Marks
                    </span>
                  </div>

                  {/* MCQ Options */}
                  {q.type === 'mcq' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = userAns === opt;
                        const isThisCorrect = opt.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();

                        return (
                          <button
                            key={optIdx}
                            disabled={quizSubmitted}
                            onClick={() => handleSelectOption(q.id, opt)}
                            className={`p-3 rounded-xl text-xs text-left border flex items-center justify-between transition-all ${
                              isSelected
                                ? quizSubmitted
                                  ? isThisCorrect ? 'border-emerald-500 bg-emerald-100 text-emerald-900 font-bold' : 'border-red-500 bg-red-100 text-red-900 font-bold'
                                  : 'border-amber-600 bg-amber-50 text-amber-950 font-semibold ring-2 ring-amber-600/20'
                                : quizSubmitted && isThisCorrect && activeQuiz.showSolutionsImmediately
                                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium'
                                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isSelected && (
                              isThisCorrect ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <X className="w-4 h-4 text-red-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Fill in the blank Input */}
                  {q.type === 'fill_blank' && (
                    <div className="mt-3">
                      <input
                        type="text"
                        disabled={quizSubmitted}
                        value={userAns || ''}
                        onChange={(e) => handleSelectOption(q.id, e.target.value)}
                        placeholder="Type your answer here..."
                        className="w-full sm:w-72 p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  )}

                  {/* Teacher Explanation (if enabled) */}
                  {quizSubmitted && activeQuiz.showSolutionsImmediately && (
                    <div className="mt-4 pt-3 border-t border-slate-200 text-xs">
                      <div className="font-bold text-slate-800 mb-1">
                        Correct Answer: <span className="text-emerald-700 font-mono">{q.correctAnswer}</span>
                      </div>
                      <p className="text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200">
                        💡 <strong>Explanation:</strong> {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit Actions */}
          {!quizSubmitted ? (
            <div className="flex justify-between items-center pt-4 border-t">
              <span className="text-xs text-slate-500">
                Answered: {Object.keys(answers).length} of {activeQuiz.questions.length} questions
              </span>
              <button
                onClick={handleSubmitQuiz}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-6 py-2.5 rounded-xl shadow-sm"
              >
                Submit Answers for Grading
              </button>
            </div>
          ) : (
            <div className="flex justify-end pt-4 border-t">
              <button
                onClick={() => { setActiveQuiz(null); setQuizSubmitted(false); }}
                className="bg-slate-800 hover:bg-slate-900 text-white text-xs px-5 py-2.5 rounded-xl"
              >
                Back to Assessments
              </button>
            </div>
          )}
        </div>
      ) : (
        /* QUIZZES LIST */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {quizzes.map((quiz) => {
            const attempt = quizAttempts.find(a => a.quizId === quiz.id);

            return (
              <div
                key={quiz.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-slate-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg">
                      {quiz.subject}
                    </span>
                    <span className="text-xs text-slate-400">Due: {quiz.dueDate}</span>
                  </div>

                  <h3 className="font-bold text-base text-slate-800 mb-2">{quiz.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                    <span>⏱ {quiz.durationMinutes} Minutes</span>
                    <span>📝 {quiz.questions.length} Questions</span>
                    <span>🎯 {quiz.totalMarks} Marks</span>
                  </div>

                  {attempt && (
                    <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-900 mb-4 flex items-center justify-between">
                      <span>Previous Attempt: {attempt.score}/{attempt.totalMarks} ({attempt.percentage}%)</span>
                      <span className="font-bold">Completed ✓</span>
                    </div>
                  )}

                  {/* Teacher control for solution release */}
                  {activeRole === 'teacher' && (
                    <div className="pt-2 pb-2 flex items-center justify-between text-xs bg-slate-50 p-2 rounded-lg border mb-3">
                      <span className="text-slate-600">Immediate Solutions:</span>
                      <button
                        onClick={() => toggleSolutionsReveal(quiz.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                          quiz.showSolutionsImmediately 
                            ? 'bg-emerald-600 text-white' 
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {quiz.showSolutionsImmediately ? 'Visible to Students' : 'Locked (After Deadline)'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">Teacher: {quiz.teacherName}</span>
                  <button
                    onClick={() => handleStartQuiz(quiz)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-sm"
                  >
                    <span>{attempt ? 'Retake Quiz' : 'Start Assessment'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
