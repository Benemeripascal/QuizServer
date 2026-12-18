const mongoose = require("mongoose");
const ExamAttempt = require("../Scheme/AttemptQuizScheme");
const { countAnsweredUnanswered } = require("../Controller/Exam_controller");

async function Get_result(req, res) {
  try {
    const { examID } = req.params;
   
    if (!mongoose.isValidObjectId(examID)) {
      return res.status(404).json({
        sent: false,
        message: "Result not found",
      });
    }

    const studentID = req.user.id;
    const foundResult = await ExamAttempt.findOne({
      studentID,
      examID,
      status: {
        $in: ["submitted", "expired"],
      },
    });
    if (!foundResult) {
      return res.status(200).json({
        sent: false,
        message: "Exam not found",
        Result: [],
      });
    }

    const compile = countAnsweredUnanswered(foundResult.questions);
    return res.status(200).json({
      sent: true,
      message: "you have already completed this examination",
      status: foundResult.status,
      result: {
        score: foundResult.score,
        totalMarks: foundResult.totalMarks,
        percentage: foundResult.percentage,
        ...compile,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      sent: false,
      message: "Something went wrong",
    });
  }
}
module.exports = Get_result;
