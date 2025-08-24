import UserService from "../services/UserService.js";

const createUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ status: "ERR", message: "Thiếu dữ liệu name, email hoặc password" });
    }

    const roles = ["employee"]; // default role
    const newUser = await UserService.createUser({ name, email, password, roles });

    return res.status(201).json(newUser);
  } catch (err) {
    return res.status(500).json({ status: "ERR", message: err.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await UserService.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

const updateUser = async (req, res) => {
  try {
    const { uid } = req.params; 
    const { name, email } = req.body;
    const updated = await UserService.updateUser(uid, name, email);
    res.json(updated);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

 const deleteUser = async (req, res) => {
  const { uid } = req.params;
  if (!uid || typeof uid !== "string" || uid.trim() === "") {
    return res.status(400).json({ message: "UID không hợp lệ" });
  }

  try {
    const result = await UserService.deleteUser(uid);
    res.json(result);
  } catch (err) {
    console.error("Lỗi deleteUser:", err);
    res.status(500).json({ message: err.message || "Xóa user thất bại" });
  }
};

const assignRole = async (req, res) => {
  try {
    const { uid } = req.params;      
    const { role } = req.body;        
    const adminUid = req.user?.id;   

    if (!uid || !role || !adminUid) {
      return res.status(400).json({
        status: "ERROR",
        message: "Thiếu dữ liệu role hoặc adminUid"
      });
    }

    const response = await UserService.assignRole(uid, role, adminUid);
    return res.status(200).json({
      status: "OK",
      message: "Gán role thành công",
      data: response
    });
  } catch (err) {
    return res.status(500).json({
      status: "ERROR",
      message: err.message
    });
  }
};

const revokeRole = async (req, res) => {
  try {
    const { uid } = req.params;
    const { roleId, adminUid } = req.body;
    if (!roleId || !adminUid) return res.status(400).send("Thiếu dữ liệu roleId hoặc adminUid");

    await UserService.revokeRole(uid, roleId, adminUid);
    res.json({ message: 'Role revoked successfully', uid, roleId, adminUid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        status: "ERR",
        message: "Email and password are required",
      });
    }

    const reg = /^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/;
    if (!reg.test(email)) {
      return res.status(400).json({
        status: "ERR",
        message: "Email không hợp lệ",
      });
    }

    const response = await UserService.loginUser(req.body);

    if (response.status === "ERR") {
      return res.status(401).json({
        status: "ERR",
        message: response.message,
      });
    }

    const { refresh_token, ...newResponse } = response;

    res.cookie("refresh_token", refresh_token, {
      httpOnly: true,
      secure: false, // bật true khi https
      sameSite: "strict",
      path: "/",
    });

    return res.status(200).json({ ...newResponse, refresh_token });
  } catch (e) {
    return res.status(500).json({
      status: "ERR",
      message: "Internal Server Error",
      error: e.message,
    });
  }
};

const logoutUser = async (req, res) => {
  try {
    res.clearCookie("refresh_token");
    const response = await UserService.logoutUser();
    return res.status(200).json(response);
  } catch (e) {
    return res.status(500).json({
      status: "ERR",
      message: "Internal Server Error",
      error: e.message,
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { uid, oldPassword, newPassword } = req.body;
    if (!uid || !oldPassword || !newPassword) {
      return res.status(400).json({
        status: "ERR",
        message: "Thiếu dữ liệu",
      });
    }

    const response = await UserService.changePassword({ uid, oldPassword, newPassword });
    if (response.status === "ERR") {
      return res.status(400).json(response);
    }

    return res.status(200).json(response);
  } catch (e) {
    return res.status(500).json({
      status: "ERR",
      message: "Internal Server Error",
      error: e.message,
    });
  }
};

const getDetailsUser = async (req, res) => {
  try {
    const { uid } = req.params;
    if (!uid) {
      return res.status(400).json({
        status: "ERR",
        message: "Thiếu user id",
      });
    }

    const response = await UserService.getDetailsUser(uid);

    if (!response.data) {
      return res.status(404).json({
        status: "ERR",
        message: "User not found",
      });
    }

    const userData = response.data.toObject ? response.data.toObject() : response.data;

    let role = "employee"; 
    if (userData.roles?.includes("admin")) {
      role = "admin";
    }

    return res.status(200).json({
      status: "OK",
      message: "Lấy thông tin user thành công",
      data: {
        ...userData,
        role, 
      },
    });
  } catch (err) {
    return res.status(500).json({
      status: "ERR",
      message: err.message,
    });
  }
};


export default {
  createUser,
  getUsers,
  updateUser,
  deleteUser,
  assignRole,
  revokeRole,
  loginUser,
  logoutUser,
  changePassword,
  getDetailsUser
};
