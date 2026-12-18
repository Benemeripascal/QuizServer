const Registerscheme = require("../Scheme/registerScheme");
const refreshTokenScheme = require("../Scheme/RefreshToken");
const bcrypt = require("bcryptjs");
const {
  generateAccessToken,
  createSessionId,
  generateRefreshToken,
  hashToken,
} = require("../Controller/CreateTokens");

const login = async (req, res) => {
  const REFRESH_TOKEN_MAX_AGE = parseInt(process.env.REFRESH_TOKEN_MAX_AGE);
  const LoginError = {};
  const { email, password } = req.body;
  console.log(req.body);

  if (email === "" || password === "") {
    LoginError.message = "Email and password required";
    return res.status(400).json({ sent: false, message: LoginError });
  }

  if (typeof email !== "string" || typeof password !== "string") {
    LoginError.message = "Please Provide a valid Login details";
    return res.status(400).json({ sent: false, message: LoginError });
  }
  //   check if the user exist in the database
  try {
    const foundUser = await Registerscheme.findOne({ email });
    if (!foundUser) {
      return res.status(400).json({
        sent: false,
        message: "incorrect username or password",
      });
    }

    // check if the password match
    const isPassworMatch = await bcrypt.compare(password, foundUser.password);
    if (!isPassworMatch) {
      return res.status(400).json({
        sent: false,
        message: "incorrect username or password",
      });
    }

    // generate accessTOken
    const accessToken = generateAccessToken(foundUser);
    // generate refreshtoken
    const refreshToken = generateRefreshToken();
    // creates session id
    const sessionID = createSessionId();
    // hashed the refreshToken;
    const hashedRefreshToken = hashToken(refreshToken);

    // save the refreshToken in database
    await refreshTokenScheme.create({
      user: foundUser._id,
      sessionID: sessionID,
      expiredAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE),
      revokedAt: null,
      tokenHashed: hashedRefreshToken,
    });

    // cookies options
    const cookieOption = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    };

    // sending the cookie to the user
    res.cookie("refreshToken", refreshToken, {
      ...cookieOption,
      maxAge: REFRESH_TOKEN_MAX_AGE,
    });

    // sending a response to the user
    return res.status(200).json({
      sent: true,
      message: {
        email: foundUser.email,
        userID: foundUser._id,
        accessToken,
      },
    });
  } catch (error) {
    console.log(error);
  }
};

module.exports = login;
