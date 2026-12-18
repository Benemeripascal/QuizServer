const mongoose = require("mongoose");
const Quizscheme = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      unique: true,
      required: true,
      uppercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum:["mock", "waec"],
      default:"mock"
    },
    duration: {
      // Duration is stored in seconds.
      type: Number,
      required: true,
    },
    
    totalQuestions: {
      type: Number,
      required: true,
    },
    questionCount: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      required: true,
    },
  },
  { timestamps: true },
);
const Quiz = mongoose.model("Quizzes", Quizscheme);
module.exports = Quiz