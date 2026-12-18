const {
  countAnsweredUnanswered,
  formatAttempt,
} = require("../Controller/Exam_controller");
const ExamAttempt = require("../Scheme/AttemptQuizScheme");
// Helper: Grade an examination
const gradeAttempt = (attempt) => {
  let score = 0;
  let totalMarks = 0;

  attempt.questions.forEach((q) => {
    totalMarks += q.marks;

    // Compare selected answers with correct answers
    const selected = [...q.selectedAnswers].sort();
    const correct = [...q.correctAnswers].sort();
    const isCorrect =
      selected.length > 0 &&
      selected.length === correct.length &&
      selected.every((answer, index) => answer === correct[index]);
    q.isCorrect = isCorrect;
    q.marksAwarded = isCorrect ? q.marks : 0;

    score += q.marksAwarded;
  });

  attempt.totalMarks = totalMarks;
  attempt.score = score;

  attempt.percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;

  return attempt;
};

// Helper: Prepare questions for frontend


// 1. GET ATTEMPT
// Retrieve an existing examination

const getAttempt = async (req, res) => {
  try {
    const { attemptID } = req.params;
   

    const attempt = await ExamAttempt.findOne({
      _id: attemptID,
      studentID: req.user.id,
    });

    if (!attempt) {
      return res.status(404).json({
        message: "Examination attempt not found",
      });
    }
    let unAnswered_details = countAnsweredUnanswered(attempt.questions);
    // Check examination deadline
    if (
      attempt.status === "in-progress" &&
      Date.now() >= attempt.endTime.getTime()
    ) {
      gradeAttempt(attempt);
      attempt.status = "expired";
      attempt.submittedAt = new Date();
      await attempt.save();
 
    }
    let hold_result = {};  
    // send results when exam expired or submitted
    if (attempt.status === "expired" || attempt.status === "submitted") {
      hold_result = {
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        percentage: attempt.percentage,
        ...unAnswered_details,
      };

    }

    // Calculate remaining time
    const remainingTime =
      attempt.status === "in-progress"
        ? Math.max(
            0,
            Math.floor((attempt.endTime.getTime() - Date.now()) / 1000),
          )
        : 0;

    return res.status(200).json({
      message: "Examination retrieved successfully",
      attempt: formatAttempt(attempt),
      remainingTime,
      result: {...hold_result},
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Unable to retrieve examination",
    });
  }
};

// 2. SAVE ANSWER

const saveAnswer = async (req, res) => {
  try {
    const { attemptID } = req.params;
    const { questionID, selectedAnswers } = req.body;
      if (!questionID || !Array.isArray(selectedAnswers)) {
      return res.status(400).json({
        message: "Invalid answer data",
      });
    }
    const attempt = await ExamAttempt.findOne({
      _id: attemptID,
      studentID: req.user.id,
      status: "in-progress",
    });

    if (!attempt) {
      return res.status(404).json({
        message: "Active examination not found",
      });
    }

    // Check examination deadline
    if (Date.now() >= attempt.endTime.getTime()) {
      gradeAttempt(attempt);

      attempt.status = "expired";
      attempt.submittedAt = new Date();

      await attempt.save();

      return res.status(403).json({
        message: "Examination time has expired",
      });
    }

    // Find the question inside this attempt
    const question = attempt.questions.find(
      (q) => q.questionID.toString() === questionID,
    );

    if (!question) {
      return res.status(404).json({
        message: "Question does not belong to this examination",
      });
    }

    // Prevent duplicate answers
    if (new Set(selectedAnswers).size !== selectedAnswers.length) {
      return res.status(400).json({
        message: "Duplicate answers are not allowed",
      });
    }

    // Check answer limit
    if (selectedAnswers.length > question.answerLimit) {
      return res.status(400).json({
        message: "You have exceeded the answer limit",
      });
    }

    // Single-choice validation
    if (question.type === "single" && selectedAnswers.length > 1) {
      return res.status(400).json({
        message: "Only one answer is allowed",
      });
    }

    // Ensure selected answers exist in the options
    const invalidAnswers = selectedAnswers.some(
      (answer) => !question.options.includes(answer),
    );

    if (invalidAnswers) {
      return res.status(400).json({
        message: "One or more selected answers are invalid",
      });
    }

    // Save the student's answers
    question.selectedAnswers = selectedAnswers;

    await attempt.save();

    return res.status(200).json({
      message: "Answer saved successfully",
      questionID,
      selectedAnswers: question.selectedAnswers,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Unable to save answer",
    });
  }
};

// 3. SUBMIT EXAM


const submitExam = async (req, res) => {
  try {
    const { attemptID } = req.params;

    const attempt = await ExamAttempt.findOne({
      _id: attemptID,
      studentID: req.user.id,
    });

    if (!attempt) {
      return res.status(404).json({
        message: "Examination attempt not found",
      });
    }

    // Prevent grading an already submitted examination again
    if (attempt.status !== "in-progress") {
      return res.status(200).json({
        message: "Examination has already been finalized",
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        percentage: attempt.percentage,
        status: attempt.status,
      });
    }

    // Grade examination
    gradeAttempt(attempt);

    attempt.status =
      Date.now() >= attempt.endTime.getTime() ? "expired" : "submitted";

    attempt.submittedAt = new Date();

    await attempt.save();
      let unAnswered_details = countAnsweredUnanswered(attempt.questions);
    return res.status(200).json({
      message: "Examination submitted successfully",

      result: {
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        percentage: attempt.percentage,
        status: attempt.status,
        submittedAt: attempt.submittedAt,
        ...unAnswered_details,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Unable to submit examination",
    });
  }
};
module.exports = {
  submitExam,
  saveAnswer,
  getAttempt,
};
