const mongoose = require("mongoose");
const crypto = require("crypto");
const tokenScheme = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Register",
      required: true,
      index: true,
    },
    sessionID: {
      type: String,
      required: true,
      index: true,
      default: () => crypto.randomUUID(),
    },
    tokenHashed: {
      type: String,
      required: true,
      unique: true,
    },
    expiredAt: {
      type: Date,
      required: true,
      index: true,
      expires: 0,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);
const refreshTokenScheme = mongoose.model("refreshToken", tokenScheme);
module.exports = refreshTokenScheme;
