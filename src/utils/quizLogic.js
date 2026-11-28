export function evaluateQuestionFeedback(question, userAnswer) {
  const normalize = (value) => String(value ?? '').trim().toLocaleLowerCase();
  const answer = normalize(userAnswer);
  const correctAnswer = normalize(question?.correctAnswer);
  const isCorrect = answer !== '' && correctAnswer !== '' && answer === correctAnswer;
  return {
    isCorrect,
    feedback: isCorrect
      ? (question?.correctFeedback || question?.explanation || 'Correct!')
      : (question?.incorrectFeedback || question?.hint || question?.explanation || 'Try again.'),
    correctAnswer: question?.correctAnswer ?? '',
  };
}

export function gradeQuiz(quiz, answers = {}) {
  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  return questions.reduce((score, question) => {
    const result = evaluateQuestionFeedback(question, answers?.[question.id]);
    return score + (result.isCorrect ? (Number(question.marks) || 0) : 0);
  }, 0);
}

export function formatQuizTimer(seconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}
