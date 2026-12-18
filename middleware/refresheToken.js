const mongoose = require("mongoose");
const {
  hashToken,
  generateRefreshToken,
  generateAccessToken,
} = require("../Controller/CreateTokens");

const refreshTokenScheme = require("../Scheme/RefreshToken");
const Registerscheme = require("../Scheme/registerScheme");

const REFRESH_TOKEN_MAX_AGE = Number(process.env.REFRESH_TOKEN_MAX_AGE);

// Allow a short window for concurrent requests.
const REUSE_GRACE_MS = 5000;

const cookieOption = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

const refreshToken = async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    return res.status(401).json({
      sent: false,
      code: "REFRESH_TOKEN_REQUIRED",
      message: "Please login again",
    });
  }

  if (
    !Number.isSafeInteger(REFRESH_TOKEN_MAX_AGE) ||
    REFRESH_TOKEN_MAX_AGE <= 0
  ) {
    return res.status(500).json({
      sent: false,
      code: "INVALID_TOKEN_CONFIGURATION",
      message: "Server configuration error",
    });
  }

  const hashed = hashToken(token);
  const now = new Date();
  const session = await mongoose.startSession();
  let result = null;
  try {
    await session.withTransaction(async () => {
      // STEP 1: Atomically consume the old refresh token.
      const foundToken = await refreshTokenScheme.findOneAndUpdate(
        {
          tokenHashed: hashed,
          revokedAt: null,
          expiredAt: { $gt: now },
        },
        {
          $set: {
            revokedAt: now,
          },
        },
        {
          returnDocument: "after",
          session,
        },
      );

      // Another request may already have consumed it.
      if (!foundToken) {
        result = {
          status: "NOT_ROTATED",
        };

        return;
      }

      // STEP 2: Find the user.
      const foundUser = await Registerscheme.findById(foundToken.user).session(
        session,
      );

      if (!foundUser) {
        result = {
          status: "USER_NOT_FOUND",
        };

        return;
      }

      // STEP 3: Generate a new refresh token.
      const newRefreshToken = generateRefreshToken();

      const newHashedToken = hashToken(newRefreshToken);

      // STEP 4: Generate a new access token.
      const accessToken = generateAccessToken(foundUser);

      // STEP 5: Save the new refresh token.
      await refreshTokenScheme.create(
        [
          {
            user: foundUser._id,
            sessionID: foundToken.sessionID,
            tokenHashed: newHashedToken,
            expiredAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE),
          },
        ],
        {
          session,
        },
      );

      result = {
        status: "SUCCESS",
        user: foundUser,
        newRefreshToken,
        accessToken,
      };
    });
  } catch (error) {
    console.error("Refresh transaction error:", error);

    return res.status(500).json({
      sent: false,
      code: "REFRESH_FAILED",
      message: "Unable to refresh session",
    });
  } finally {
    await session.endSession();
  }

  // STEP 6: Handle the transaction result.

  if (result?.status === "NOT_ROTATED") {
    const oldToken = await refreshTokenScheme.findOne({
      tokenHashed: hashed,
    });

    if (!oldToken) {
      return res.status(401).json({
        sent: false,
        code: "INVALID_REFRESH_TOKEN",
        message: "Please login again",
      });
    }

    // Expired token.
    if (oldToken.expiredAt <= new Date()) {
      if (!oldToken.revokedAt) {
        await refreshTokenScheme.updateOne(
          {
            _id: oldToken._id,
            revokedAt: null,
          },
          {
            $set: {
              revokedAt: new Date(),
            },
          },
        );
      }

      res.clearCookie("refreshToken", cookieOption);

      return res.status(401).json({
        sent: false,
        code: "REFRESH_TOKEN_EXPIRED",
        message: "Your session has expired",
      });
    }

    // Token has already been rotated.
    if (oldToken.revokedAt) {
      const timeSinceRevocation = Date.now() - oldToken.revokedAt.getTime();

      // A request within the grace period may be concurrent.
      if (timeSinceRevocation <= REUSE_GRACE_MS) {
        return res.status(409).json({
          sent: false,
          code: "REFRESH_TOKEN_ALREADY_ROTATED",
          message: "A refresh operation is already in progress",
        });
      }

      // Reuse outside the grace period:
      // revoke the entire session.
      await refreshTokenScheme.updateMany(
        {
          sessionID: oldToken.sessionID,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        },
      );

      res.clearCookie("refreshToken", cookieOption);

      return res.status(401).json({
        sent: false,
        code: "REFRESH_TOKEN_REUSE_DETECTED",
        message: "Your session has expired. Please login again",
      });
    }
// i dont think this is necessary 
    return res.status(401).json({
      sent: false,
      code: "INVALID_REFRESH_TOKEN",
      message: "Please login again",
    });
  }

  if (result?.status === "USER_NOT_FOUND") {
    res.clearCookie("refreshToken", cookieOption);

    return res.status(401).json({
      sent: false,
      code: "USER_NOT_FOUND",
      message: "Please login again",
    });
  }

  if (result?.status !== "SUCCESS") {
    return res.status(401).json({
      sent: false,
      code: "REFRESH_FAILED",
      message: "Please login again",
    });
  }

  // STEP 7: Send the new refresh token in the cookie.
  res.cookie("refreshToken", result.newRefreshToken, {
    ...cookieOption,
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });

  // STEP 8: Return the new access token.
  return res.status(200).json({
    sent: true,
    message: {
      email: result.user.email,
      userID: result.user._id,
      accessToken: result.accessToken,
    },
  });
};

module.exports = refreshToken;
