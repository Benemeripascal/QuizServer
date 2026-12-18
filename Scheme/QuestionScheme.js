const mongoose = require("mongoose");
const questionScheme = new mongoose.Schema(
  {
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quizzes",
      required: true,
    },
    question: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["single", "multiple"],
      required: true,
    },
    options: {
      type: [String],
      required: true,
    },
    correctAnswers: {
      type: [String],
      required: true,
    },
    answerLimit: {
      type: Number,
      required: true,
    },
    marks: {
      type: Number,
      default: 1,
      min: 0,
    },
    image: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);
const questions = mongoose.model("questions", questionScheme);
module.exports = questions;
