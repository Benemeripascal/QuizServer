const Quiz = require("../Scheme/QuizScheme");
const {quizValidation} = require("../validation/QuizValidation");

const AddQuiz = async (req, res) => {
  try {

    const body = req.body || {};


    const {
      title,
      code,
      description,
      category,
      duration,
      totalQuestions,
      isPublished,
    } = body;

    const cleanData = {
      title: typeof title === "string" ? title.trim() : title,
      code: typeof code === "string" ? code.trim() : code,
      description: typeof description === "string" ? description.trim() : description,
      category: typeof category === "string" ? category.trim() : category,
      duration: typeof duration === "string" ? duration.trim() : duration,
      totalQuestions,
      isPublished,
    };

    const validFormData = quizValidation({ body: cleanData });
    if (validFormData) {
      return res.status(400).json({
        sent: false,
        message: "Please check your inputs",
      });
    }




const allowedCategories = ["mock", "waec"];

if (!allowedCategories.includes(category.toLowerCase())) {
  return res.status(400).json({
    sent: false,
    message: "Invalid category. Choose mock or waec.",
  });
}







    const foundQuizByCode = await Quiz.findOne({ code: cleanData.code });
    if (foundQuizByCode) {
      return res.status(409).json({
        sent: false,
        message: "This quiz code has already been taken",
      });
    }

    const saveQuiz = new Quiz({
      title: cleanData.title,
      code: cleanData.code,
      description: cleanData.description,
      category: cleanData.category.toLowerCase(),
      duration: cleanData.duration,
      totalQuestions: cleanData.totalQuestions,
      isPublished: cleanData.isPublished,
    });

    await saveQuiz.save();

    return res.status(201).json({
      sent: true,
      message: "Quiz Subject Created",
    });
  } catch (error) {
    console.error("Error while creating quiz:", error);
    return res.status(500).json({
      sent: false,
      message: "Something went wrong while creating the quiz",
    });
  }
};

module.exports = AddQuiz;
