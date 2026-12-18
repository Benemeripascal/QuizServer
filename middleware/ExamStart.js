const mongoose = require("mongoose");
const ExamAttempt = require("../Scheme/AttemptQuizScheme");
const Quiz = require("../Scheme/QuizScheme");
const questions = require("../Scheme/QuestionScheme");
const {
  countAnsweredUnanswered,
  formatAttempt,
  gradeAttempt,
} = require("../Controller/Exam_controller");



// function to remove the correct answers and other important information


// function to start exam

async function ExamStart(req, res) {
  try {
    const { examID } = req.params;
    // check if is avalid id
    if (!mongoose.isValidObjectId(examID)) {
      return res.status(404).json({
        sent: false,
        message: "invalid exam id",
      });
    }

    const studentID = req.user.id;
    const exam = await Quiz.findById(examID);
    // checking if the exam exists
    if (!exam) {
      return res.status(404).json({
        sent: false,
        message: "Examination not Found",
      });
    }
    // checking if the exam is  published
    if (!exam.isPublished) {
      return res.status(403).json({
        sent: false,
        message: "This exam is not available now",
      });
    }
    // checking for an existing attempt
    const existingAttempt = await ExamAttempt.findOne({
      studentID,
      examID,
      status: "in-progress",
    });
    // if an attempt exists resume it

    if (existingAttempt) {
      if (Date.now() >= existingAttempt.endTime.getTime()) {
        gradeAttempt(existingAttempt);
        existingAttempt.status = "expired";
        existingAttempt.submittedAt = new Date();
        await existingAttempt.save();
        return res.status(200).json({
          sent: true,
          message: "Examination time has expired",
          status: "expired",
          date: {
            score: existingAttempt.score,
            totalMark: existingAttempt.totalMarks,
            percentage: existingAttempt.percentage,
          },
        });
      }
      // calculate remaining time
      const timeLeft = Math.max(
        0,
        Math.floor((existingAttempt.endTime.getTime() - Date.now()) / 1000),
      );
      return res.status(200).json({
        sent: true,
        message: "Resuming your examination",
        attempt: formatAttempt(existingAttempt),
        timeLeft,
      });
    }
    // function to find total number of question answered and unanswered

    // checking if the student has already submitted
    const previousAttempt = await ExamAttempt.findOne({
      studentID,
      examID,
      status: {
        $in: ["submitted", "expired"],
      },
    });
    if (previousAttempt) {
      let unAnswered_details = countAnsweredUnanswered(
        previousAttempt.questions,
      );

      return res.status(409).json({
        sent: true,
        message: "you have already completed this examination",
        status: previousAttempt.status,
        result: {
          score: previousAttempt.score,
          totalMarks: previousAttempt.totalMarks,
          percentage: previousAttempt.percentage,
          ...unAnswered_details,
        },
      });
    }

    // retrie all the questions belong to this exam
    const examQuestions = await questions.find({
      quiz: examID,
    });
    if (!examQuestions.length) {
      return res.status(404).json({
        message: "No questions found for this examination",
      });
    }
    // creating snapshot of the questions
    const questionSnapshots = examQuestions.map((e) => ({
      questionID: e._id,
      question: e.question,
      type: e.type,
      options: e.options,
      correctAnswers: e.correctAnswers,
      answerLimit: e.answerLimit,
      marks: e.marks,
      image: e.image,

      selectedAnswers: [],
      marksAwarded: 0,
      isCorrect: false,
    }));
    // calculating the total marks
    const totalMarks = questionSnapshots.reduce(
      (total, q) => total + q.marks,
      0,
    );
    // set examination time
    const startTime = new Date();
    // Quiz duration is stored in seconds.
    const durationInMilliseconds = (Number(exam.duration) + 1) * 1000;

    if (
      !Number.isFinite(durationInMilliseconds) ||
      durationInMilliseconds <= 0
    ) {
      return res.status(400).json({
        message: "Invalid examination duration",
      });
    }
    const endTime = new Date(startTime.getTime() + durationInMilliseconds);

    const newAttempt = await ExamAttempt.create({
      studentID,
      examID,
      questions: questionSnapshots,
      startTime,
      endTime,
      totalMarks,
      score: 0,
      percentage: 0,
      status: "in-progress",
    });

    // 11. Calculate remaining time
    const remainingTime = Math.floor((endTime.getTime() - Date.now()) / 1000);
    // 12. Return examination without correct answers
    return res.status(201).json({
      sent: true,
      message: "Examination started successfully",
      attempt: formatAttempt(newAttempt),
      timeLeft: remainingTime,
    });
  } catch (error) {
    console.error("Start Exam Error:", error);

    return res.status(500).json({
      message: "Unable to start examination",
    });
  }
}
module.exports = ExamStart;
