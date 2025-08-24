import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const authAdminMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Thiếu token hoặc sai định dạng",
        status: "ERROR"
      });
    }

    const token = authHeader.split(" ")[1];

    jwt.verify(token, process.env.ACCESS_TOKEN, (err, user) => {
      if (err) {
        return res.status(403).json({
          message: "Token không hợp lệ",
          status: "ERROR"
        });
      }

      if (!user.roles || !user.roles.includes("admin")) {
        return res.status(403).json({
          message: "Chỉ Admin mới có quyền truy cập!",
          status: "ERROR"
        });
      }

      req.user = user;
      next();
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi server",
      status: "ERROR"
    });
  }
};

// Middleware kiểm tra Access Token
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        status: "ERR",
        message: "Access token required",
      });
    }

    const token = authHeader.split(" ")[1];

    jwt.verify(token, process.env.ACCESS_TOKEN, (err, decoded) => {
      if (err) {
        return res.status(403).json({
          status: "ERR",
          message: "Invalid or expired token",
        });
      }

      req.user = decoded; // Lưu thông tin user từ token (id, email, roles, ...)
      next();
    });
  } catch (error) {
    return res.status(500).json({
      status: "ERR",
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

export { authAdminMiddleware, authMiddleware };
