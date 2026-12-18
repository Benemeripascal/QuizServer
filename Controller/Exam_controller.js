function countAnsweredUnanswered(questions) {
  let Answered_count = 0;
  let unansweredCount = 0;
  let correctAnswersCount = 0;
  let incorrectAnswersCount = 0;
  let totalQuestion = questions.length;
  const compute_result = questions.map((question) => {
    if (question.selectedAnswers.length > 0) {
      Answered_count++;
    } else {
      unansweredCount++;
    }
    const correctAnswers = [...question.correctAnswers].sort();
    const selectedAnswers = [...question.selectedAnswers].sort();
    const isCorrect =
      selectedAnswers.length > 0 &&
      selectedAnswers.length === correctAnswers.length &&
      selectedAnswers.every(
        (answer, index) => answer === correctAnswers[index],
      );

    if (isCorrect) {
      correctAnswersCount++;
    } else {
      incorrectAnswersCount++;
    }
    return {
      question_ID: question.questionID,
      selectedAnswers,
      correctAnswers,
      main_question: question.question,
      isCorrect,
      isAnswered: question.selectedAnswers.length > 0,
    };
  });
  return {
    Answered_count,
    unansweredCount,
    correctAnswersCount,
    incorrectAnswersCount,
    totalQuestion,
    compute_result,
  };
}

function formatAttempt(attempt) {
  const data = attempt.toObject();

  data.questions = data.questions.map((e) => {
    delete e.correctAnswers;
    delete e.marksAwarded;
    delete e.isCorrect;
    return e;
  });
  return data;
}


function gradeAttempt(existingAttempt) {
  let score = 0;
  let totalMark = 0;

  existingAttempt.questions.forEach((element) => {
    totalMark += element.marks;
    const selected = [...element.selectedAnswers].sort();
    const correct = [...element.correctAnswers].sort();
    const isCorrect =
      selected.length > 0 &&
      selected.length === correct.length &&
      selected.every((answer, index) => answer === correct[index]);
    element.isCorrect = isCorrect;
    element.marksAwarded = isCorrect ? element.marks : 0;
    score += element.marksAwarded;
  });
  existingAttempt.score = score;
  existingAttempt.totalMarks = totalMark;
  let percentage = (score / totalMark) * 100;
  existingAttempt.percentage = totalMark > 0 ? percentage : 0;
}
module.exports = { countAnsweredUnanswered, formatAttempt, gradeAttempt };
