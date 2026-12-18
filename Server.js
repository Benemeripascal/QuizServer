require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const routers = require("./routers/routes");
const app = express();

// Middleware
app.use(
  cors({
    methods: ["GET", "POST", "PUT", "DELETE","PATCH"],
    origin: "http://localhost:5173", // Replace with your frontend domain
    credentials: true, // Allow cookies to be sent
  }),
);
app.use(cookieParser());
app.use(express.json());

// Connect to MongoDB
const dburl = process.env.DBURL || "mongodb://localhost/QuizApp"; // Replace with your MongoDB connection string
mongoose
  .connect(dburl)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });

app.listen(process.env.PORT || 8000, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});

app.use("/", routers);
