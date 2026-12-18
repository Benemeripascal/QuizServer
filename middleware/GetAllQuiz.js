const { formatAttempt } = require("../Controller/Exam_controller");
const ExamAttempt = require("../Scheme/AttemptQuizScheme");

const GetAllAttempt_quiz = async (req, res) => {
  try {
    const studentID = req.user.id;
    const now = new Date();

    const expiredAttempt = await ExamAttempt.find({
      studentID,
      status: "in-progress",
      endTime: { $lte: now },
    });

    if (expiredAttempt) {
      for (const attempt of expiredAttempt) {
        let score = 0;
        let totalMarks = 0;
        for (const question of attempt.questions) {
          totalMarks += question.marks;
          const selected = [...question.selectedAnswers].sort();
          const correct = [...question.correctAnswers].sort();
          const isCorrect =
            selected.length > 0 &&
            selected.length === correct.length &&
            selected.every((answer, index) => answer === correct[index]);
          question.isCorrect = isCorrect;
          question.marksAwarded = isCorrect ? question.marks : 0;
          score += question.marksAwarded;
        }
        attempt.score = score;
        attempt.totalMarks = totalMarks;
        attempt.percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
        attempt.status = "expired";
        attempt.submittedAt = now;
        await attempt.save();
      }
    }

    const Found_all_attempt = await ExamAttempt.find({ studentID })
      .populate("examID", "title code category duration")
      .select("-__v -createdAt -updatedAt")
      .sort({ createdAt: -1 });

    if (!Found_all_attempt) {
      return res.status(404).json({
        sent: false,
        message: "No Attempt Found",
      });
    }

    const formatted = Found_all_attempt.map((e) => formatAttempt(e));

    return res.status(200).json({
      sent: true,
      message: "Retrive Successfully",
      formatted,
    });
  } catch (error) {
    console.log(error.message)
    res.status(500).json({
      sent:false,
      message:"Something went wrong"
    })
  }
};

module.exports = GetAllAttempt_quiz;
