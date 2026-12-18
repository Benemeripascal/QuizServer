const { json } = require("express");
const Quiz = require("../Scheme/QuizScheme");

async function GetMockQuiz(req, res) {
  // getting quiz whare are mock for cbt
  try {
    const foundMock = await Quiz.find({
      category: "mock",
    });
  

    if (!foundMock) {
      return  res.status(400),
        json({
          sent: false,
          message: "Result not found",
          result: [],
        })
      
    }
    return res.status(200).json({
      sent: true,
      message: "results found",
      result: foundMock,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      sent: false,
      message: "Something went wrong",
    });
  }
}

module.exports = { GetMockQuiz };
