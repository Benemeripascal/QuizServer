const { default: mongoose } = require("mongoose");
const Quiz = require("../Scheme/QuizScheme");

async function getExams_details(req, res) {
  try {
    const { subjectID } = req.params;
    
    if (!mongoose.isValidObjectId(subjectID)) {
      res.status(404).json({
        sent:false,
        message:"Invalid ID"
      })
    }

    const foundSubject = await Quiz.findById(subjectID).select(
      "-__v -createdAt -updatedAt",
    );
    if (!foundSubject) {
      return res.status(404).json({
        sent: false,
        message: "Subject not Found",
      });
    }
    return res.status(200).json({
      sent: true,
      message: "Subject retrived successfully",
      subjects:foundSubject
    });
  } catch (error) {
   

  }
}
module.exports = getExams_details;
