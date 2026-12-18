const jwt = require("jsonwebtoken");
const authenticate = async (req, res, next) => {
  try {
    // get the stored accessToken fromthe httponly cookie
    const accessToken = req.headers["authorization"];

    // check if the access token exists
    if (!accessToken) {
      return res.status(401).json({
        sent: false,
        code: "NO_ACCESS_TOKEN",
        message: "Authentication required",
      });
    }
    // verify the accessToken if access is present
    const jwtSecret = process.env.JWT_SECRET;
    const decoded = jwt.verify(accessToken, jwtSecret);
    req.user = decoded;
    next();
  } catch (error) {
  
    // checking  if the accestokn has expired
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        sent: false,
        code: "ACCESS_TOKEN_EXPIRED",
        message: "Access token expired.",
      });
    }
    // Access token is invalid/tampered with
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        sent: false,
        code: "INVALID_ACCESS_TOKEN",
        message: "Invalid access token.",
      });
    }
    // Unexpected JWT error
    return res.status(401).json({
      sent: false,
      code: "AUTHENTICATION_FAILED",
      message: "Authentication failed.",
    });
  }
};

module.exports = {
  authenticate,
};
