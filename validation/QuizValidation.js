function quizValidation(req) {
  const formData = req.body;
  const ar = [
    "title",
    "code",
    "description",
    "category",
    "duration",
    "totalQuestions",
    "isPublished",
  ];
  let isValid = true;
  for (let i = 0; i < ar.length; i++) {
    if (
      formData[ar[i]] === "" ||
      formData[ar[i]] === undefined ||
      formData[ar[i]] === null
    ) {
      isValid = false;
      break;
    }
  }
  if (!isValid) {
    return "Failed due to the data pass is invalid";
  }
}

function questionValidation(req) {
const formData = req.body || {};
  const formStyle = [
    "quiz",
    "question",
    "type",
    "option",
    "correctAnswers",
    "answerLimit",
    "marks",
    "image",
  ];
 

  let isValid = true;
  // for (let i = 0; i < formStyle.length; i++) {
  //   if (
  //     formData[formStyle[i]] === "" ||
  //     formData[formStyle[i]] === undefined ||
  //     formData[formStyle[i]] === null
  //   ) {
  //     isValid = false;
  //     break;
  //   }
  // }
  // if (!isValid) {
  //   return "Failed due to the data pass is invalid";
  // }


  if (
    typeof formData.quiz !== "string" ||
    !formData.quiz.trim() ||
    formData.quiz.trim() === "none"
  ) {
    return "Please select a quiz.";
  }
  if (typeof formData.question !== "string" || !formData.question.trim()) {
    return "Please enter a question.";
  }
  const questionType =
    typeof formData.type === "string" ? formData.type.toLowerCase() : "";
  if (!["single", "multiple"].includes(questionType)) {
    return "Please select a valid question type.";
  }
  const answerLimit = Number.parseInt(formData.answerLimit, 10);
  if (
    !Number.isInteger(answerLimit) ||
    answerLimit < 1 ||
    answerLimit > (questionType === "single" ? 1 : 4)
  ) {
    return "Please select a valid answer limit.";
  }
  if (
    !Array.isArray(formData.option) ||
    formData.option.some((option) => typeof option !== "string")
  ) {
    return "Please fill in all answer options.";
  }
  const optionsToValidate = formData.option.slice(
    0,
    answerLimit === 4 ? 5 : 4,
  );
  const optionTexts = optionsToValidate.map((option) => option.trim());

  if (optionTexts.some((option) => !option)) {
    return "Please fill in all answer options.";
  }
  if (
    new Set(optionTexts.map((option) => option.toLowerCase())).size !==
    optionTexts.length
  ) {
    return "Answer options must be unique.";
  }
  if (
    !Array.isArray(formData.correctAnswers) ||
    formData.correctAnswers.some((answer) => typeof answer !== "string")
  ) {
    return "Please select at least one correct answer.";
  }
  if (formData.correctAnswers.length > answerLimit) {
    return `Select no more than ${answerLimit} correct answer${answerLimit === 1 ? "" : "s"}.`;
  }
  if (formData.correctAnswers.length < answerLimit) {
    return `Select at least ${answerLimit} correct answer${answerLimit === 1 ? "" : "s"}.`;
  }
  if (
    formData.correctAnswers.some(
      (answer) => !optionTexts.includes(answer.trim()),
    )
  ) {
    return "Correct answers must match the listed options.";
  }
}

module.exports = { quizValidation, questionValidation };
