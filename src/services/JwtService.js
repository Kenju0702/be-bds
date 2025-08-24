import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// Sinh Access Token (ngắn hạn)
const generateAccessToken = (payload) => {
  return jwt.sign(payload, process.env.ACCESS_TOKEN, { expiresIn: "1h" });
};

// Sinh Refresh Token (dài hạn)
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, process.env.REFRESH_TOKEN, { expiresIn: "1d" });
};

// Xử lý refresh token
const refreshTokenJwtService = (token) => {
  return new Promise((resolve, reject) => {
    jwt.verify(token, process.env.REFRESH_TOKEN, (err, user) => {
      if (err) {
        return resolve({
          status: "ERR",
          message: "Authentication failed",
        });
      }

      // Sinh access token mới từ payload trong refresh token
      const access_token = generateAccessToken({
        id: user?.id,
        email: user?.email,
        roles: user?.roles || [],
      });

      resolve({
        status: "OK",
        message: "SUCCESS",
        access_token,
      });
    });
  });
};

export {
  generateAccessToken,
  generateRefreshToken,
  refreshTokenJwtService,
};
