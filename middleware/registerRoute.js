const Registerscheme = require("../Scheme/registerScheme");
const bcrypt = require("bcryptjs");
REFRESH_TOKEN_MAX_AGE = 1 * 24 * 60 * 60 * 1000;
async function register(req, res) {
  const errors = {};
  const { email, comPassword, password } = req.body;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email === "" || comPassword === "" || password === "") {
    errors.message = "Can't accept empty inputs";
    return res.status(400).json({ sent: false, message: errors });
  }

  //   to avoild non-sql injections
  if (
    typeof email !== "string" ||
    typeof comPassword !== "string" ||
    typeof password !== "string"
  ) {
    return res
      .status(500)
      .json({ sent: false, message: "failed something went wrong" });
  }

  //   checking for a valid email address
  if (!emailRegex.test(email)) {
    errors.email = "Invalid Email address";
  }
  // checking for password match
  if (password !== comPassword) {
    errors.match = "Password do not match";
  }

  // checking the length of the password
  if (password < 8) {
    errors.password = "Password must not be below 8";
  }
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ sent: false, message: errors });
  }
  // finding if the email already exists
  try {
    const existingUser = await Registerscheme.findOne({ email });
    if (existingUser) {
      errors.email = "User already exists";
      return res.status(409).json({ sent: false, message: errors });
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = new Registerscheme({
        email,
        password: hashedPassword,
      });
      await newUser.save();
      return res
        .status(201)
        .json({ sent: true, message: "Account created successfully" });
    }
  } catch (error) {
    console.log(error)
    return res
      .status(500)
      .json({ sent: false, message: "Failed to create account" });
  }
}

module.exports = register;
