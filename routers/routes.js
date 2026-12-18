const routers = require("express").Router();
const register = require("../middleware/registerRoute");
const login = require("../middleware/login");
const refreshToken = require("../middleware/refresheToken");
const AddQuiz = require("../middleware/AddQuiz");
const AddQuestion = require("../middleware/AddQuestions");
const { authenticate } = require("../middleware/Authenticate");
const ExamStart = require("../middleware/ExamStart");
const { getAttempt, saveAnswer, submitExam } = require("../middleware/Attempt");
const getExams = require("../middleware/GetExams");
const getExams_details = require("../middleware/GetExams_details");

const GetAllAttempt_quiz = require("../middleware/GetAllQuiz");
const Get_result = require("../middleware/Quiz_result");
const { GetMockQuiz } = require("../middleware/getSubjects");

// registration route
routers.post("/register", register);
// login
routers.post("/user/login", login);
// refresh token
routers.post("/api/refresh_token", refreshToken);



// get Exams
routers.get("/api/get_subjects", authenticate, getExams);
// get exam Details
routers.get("/api/get_subject/:subjectID", authenticate, getExams_details);
// get all Attempt Quiz
routers.get("/api/All_Attempt", authenticate, GetAllAttempt_quiz);
routers.get("/api/getMock", authenticate, GetMockQuiz)

// add exam
routers.post("/api/createQuiz", authenticate, AddQuiz);
// start exam
routers.get("/api/startquiz/:examID", authenticate, ExamStart);
// save answer
routers.patch("/api/attempts/:attemptID/answers", authenticate, saveAnswer);

// getting exam result
routers.get("/api/get_result/:examID", authenticate, Get_result);

// get Attempt
routers.get("/api/attempts/:attemptID", authenticate, getAttempt);
// submit exam
routers.patch("/api/attempts/:attemptID/submit", authenticate, submitExam);
// add questions
routers.post("/api/addQuestion", authenticate, AddQuestion);

module.exports = routers;
