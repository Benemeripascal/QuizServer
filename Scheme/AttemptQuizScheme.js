const mongoose = require("mongoose")
const examAttemptSchema = new mongoose.Schema(
  {
    studentID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Register",
      required: true,
    },

    examID: {
      type: mongoose.Schema.Types.ObjectId,
      // ref: "Quiz",
      ref: "Quizzes",
      required: true,
    },

    questions: [
      {
        questionID: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "questions",
          required: true,
        },
        question: {
          type: String,
          required: true,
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
          required: true,
        },
        image: {
          type: String,
          default: null,
        },
        selectedAnswers: {
          type: [String],
          default: [],
        },

        marksAwarded: {
          type: Number,
          default: 0,
        },

        isCorrect: {
          type: Boolean,
          default: false,
        },
      },
    ],

    startTime: {
      type: Date,
      required: true,
    },

    endTime: {
      type: Date,
      required: true,
    },

    submittedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["in-progress", "submitted", "expired"],
      default: "in-progress",
    },

    totalMarks: {
      type: Number,
      default: 0,
    },

    score: {
      type: Number,
      default: 0,
    },

    percentage: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

examAttemptSchema.index({
  studentID: 1,
  examID: 1,
});

const ExamAttempt = mongoose.model("ExamAttempt", examAttemptSchema);
module.exports = ExamAttempt
