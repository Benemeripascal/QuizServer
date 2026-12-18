const mongoose = require("mongoose");

const { questionValidation } = require("../validation/QuizValidation");
const Quiz = require("../Scheme/QuizScheme");
const Question = require("../Scheme/QuestionScheme");
async function AddQuestion(req, res) {
  let session;
  try {
    const { quiz: quizID } = req.body;

  
    // 1. Validate the question data
    const isValid = questionValidation(req);

    if (isValid) {
      return res.status(409).json({
        sent: false,
        message: isValid,
      });
    }

    // 2. Check if the quiz ID is valid
    if (!mongoose.isValidObjectId(quizID)) {
      return res.status(400).json({
        sent: false,
        message: "Invalid Quiz ID",
      });
    }

    // 3. Start database session
    session = await mongoose.startSession();

    let newQuestion;

    // 4. Start transaction
    await session.withTransaction(async () => {
      // 5. Atomically reserve a question slot
      const updatedQuiz = await Quiz.findOneAndUpdate(
        {
          _id: quizID,
          $expr: {
            $lt: ["$questionCount", "$totalQuestions"],
          },
        },
        {
          $inc: {
            questionCount: 1,
          },
        },
        {
          returnDocument: "after",
          session,
        },
      );

      // 6. Check if the quiz exists and has available slots
      if (!updatedQuiz) {
        const quizExists = await Quiz.exists({
          _id: quizID,
        }).session(session);

        if (!quizExists) {
          const error = new Error("Quiz not found");
          error.statusCode = 404;
          throw error;
        }

        const error = new Error("Maximum number of questions reached");

        error.statusCode = 400;
        throw error;
      }

      // 7. Prepare question data
      
      const questionData = {
        quiz: quizID,
        question: req.body.question,
        type: req.body.type.toLowerCase(),
        options: req.body.option,
        correctAnswers: req.body.correctAnswers,
        answerLimit: req.body.answerLimit,
        marks: req.body.marks,
        image: req.body.image,
      };

      // 8. Create question inside the transaction
      const [createdQuestion] = await Question.create([questionData], {
        session,
      });


      newQuestion = createdQuestion;
    });

    // 9. Send success response
    return res.status(201).json({
      sent: true,
      message: "Question added successfully",
      data: newQuestion,
    });
  } catch (error) {
    console.error("Add question error:", error);

    return res
      .status(
        error.statusCode ||
          (error.name === "ValidationError" || error.name === "CastError"
            ? 400
            : 500),
      )
      .json({
        sent: false,
        message: error.message || "Unable to add question",
      });
  } finally {
    // 10. Close database session
    if (session) {
      await session.endSession();
    }
  }
}

module.exports = AddQuestion;
