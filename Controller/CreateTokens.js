const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const jwtSecret = process.env.JWT_SECRET;
const expired = process.env.TOKENEXPIRE;

// generate access token
const generateAccessToken = (user) => {
  return jwt.sign({ id: user._id, email: user.email }, jwtSecret, {
    expiresIn: expired,
  });
}   

// generate refresh token
const generateRefreshToken = () => {
     const refreshToken = crypto.randomBytes(64).toString("hex");
     return refreshToken;
};

// hash token
const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};
// create session id
const createSessionId = () => {
    const sessionId = crypto.randomUUID()
    return sessionId;
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  createSessionId,
};
