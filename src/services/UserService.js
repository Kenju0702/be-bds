import { admin, db } from "../firebaseConfig.js";
import bcrypt from "bcrypt";
import { generateAccessToken, generateRefreshToken } from "./JwtService.js";

// Tạo user
const createUser = async ({ email, password, roles = [] }) => {
  if (!email || !password) {
    return { status: "ERR", message: "Email và mật khẩu là bắt buộc" };
  }

  // Kiểm tra email tồn tại chưa
  const snapshot = await db.collection("users").where("email", "==", email).get();
  if (!snapshot.empty) {
    return { status: "ERR", message: "Email đã tồn tại" };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const userRef = db.collection("users").doc();
  await userRef.set({
    email,
    password: hashedPassword,
    roles,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return {
    status: "OK",
    message: "Tạo user thành công",
    user: { id: userRef.id, email, roles },
  };
};


const getAllUsers = async () => {
  const snapshot = await db.collection("users").get();
  return snapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      name: data.name,
      email: data.email,
      roles: data.roles || [],
    };
  });
};

const updateUser = async (id, name, email) => {
  await db.collection("users").doc(id).update({ name, email });
  return { id, name, email };
};

 const deleteUser = async (uid) => {
  if (!uid || typeof uid !== "string") {
    throw new Error("Document UID không hợp lệ");
  }

  const docRef = db.collection("users").doc(uid); 
  const docSnap = await docRef.get();
  if (!docSnap.exists) {
    throw new Error("User không tồn tại");
  }

  await docRef.delete();
  return { success: true, message: "Xóa user thành công" };
};


const assignRole = async (uid, roleId, adminUid) => {
  const userRef = db.collection("users").doc(uid);
  const userSnap = await userRef.get();
  if (!userSnap.exists) throw new Error("User không tồn tại");

  await userRef.update({
    roles: [roleId],
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedBy: adminUid,
  });

  await db.collection("role_logs").add({
    action: "assignRole",
    adminUid,
    userUid: uid,
    roleId,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    details: `Gán quyền ${roleId} cho user ${uid} (ghi đè role cũ)`,
  });

  return { uid, newRole: roleId };
};

// REVOKE ROLE
const revokeRole = async (uid, roleId, adminUid) => {
  const userRef = db.collection("users").doc(uid);
  const userSnap = await userRef.get();
  if (!userSnap.exists) throw new Error("User không tồn tại");

  const userData = userSnap.data();

  // ❌ Không cho phép thu hồi role admin từ 1 admin khác
  if (roleId === "admin" && userData.roles.includes("admin")) {
    throw new Error("Không thể thu hồi quyền admin từ một admin khác");
  }

  await userRef.update({
    roles: admin.firestore.FieldValue.arrayRemove(roleId),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  await db.collection("role_logs").add({
    action: "revokeRole",
    adminUid,
    userUid: uid,
    roleId,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    details: `Thu hồi quyền ${roleId} từ user ${uid}`,
  });
};

const loginUser = async ({ email, password }) => {
  try {
    const snapshot = await db.collection("users").where("email", "==", email).get();
    if (snapshot.empty) {
      return { status: "ERR", message: "User không tồn tại" };
    }

    const userDoc = snapshot.docs[0];
    const userData = userDoc.data();

    // Kiểm tra mật khẩu
    const isPasswordValid = await bcrypt.compare(password, userData.password);
    if (!isPasswordValid) {
      return { status: "ERR", message: "Sai mật khẩu" };
    }

    const payload = {
      id: userDoc.id,
      email: userData.email,
      roles: userData.roles || [],
    };

    const access_token = generateAccessToken(payload);
    const refresh_token = generateRefreshToken(payload);

    return {
      status: "OK",
      message: "Login thành công",
      access_token,
      refresh_token,
      user: payload,
    };
  } catch (error) {
    return { status: "ERR", message: error.message };
  }
};

// Đăng xuất
const logoutUser = async () => {
  try {
    return {
      status: "OK",
      message: "Đăng xuất thành công",
    };
  } catch (error) {
    return { status: "ERR", message: error.message };
  }
};

// Đổi mật khẩu
const changePassword = async ({ uid, oldPassword, newPassword }) => {
  try {
    const userRef = db.collection("users").doc(uid);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return { status: "ERR", message: "User không tồn tại" };
    }

    const userData = userSnap.data();

    // Kiểm tra mật khẩu cũ
    const isPasswordValid = await bcrypt.compare(oldPassword, userData.password);
    if (!isPasswordValid) {
      return { status: "ERR", message: "Mật khẩu cũ không đúng" };
    }

    // Hash mật khẩu mới
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await userRef.update({ password: hashedPassword });

    return { status: "OK", message: "Đổi mật khẩu thành công" };
  } catch (error) {
    return { status: "ERR", message: error.message };
  }
};

const getDetailsUser = async (id) => {
  try {
    const userRef = db.collection("users").doc(id);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return {
        status: "ERR",
        message: "User không tồn tại",
      };
    }

    const data = userSnap.data();
    return {
      status: "OK",
      message: "Lấy thông tin user thành công",
      data: {
        id: userSnap.id,
        email: data.email,
        name: data.name || null,
        roles: data.roles || [],
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
    };
  } catch (error) {
    return {
      status: "ERR",
      message: error.message,
    };
  }
};


export default {
  createUser,
  getAllUsers,
  updateUser,
  deleteUser,
  assignRole,
  revokeRole,
  loginUser,
  logoutUser,
  changePassword,
  getDetailsUser
};
