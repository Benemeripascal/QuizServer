const mongoose = require("mongoose")
const examSchema = new mongoose.Schema(
{
title: {
type: String,
required: true,
trim: true,
},

subject: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Subject",
  required: true,
},

instructions: {
  type: String,
  required: true,
},

startDate: {
  type: Date,
  required: true,
},

endDate: {
  type: Date,
  required: true,
},

status: {
  type: String,
  enum: ["draft", "scheduled", "active", "completed"],
  default: "draft",
},

},
{ timestamps: true }
);

const Exam = mongoose.model("Exam", examSchema);

module.exports = Exam;