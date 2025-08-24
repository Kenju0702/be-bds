// src/services/householdService.js
import { admin, db, bucket } from "../firebaseConfig.js";
import { v4 as uuidv4 } from "uuid";
db.settings({ ignoreUndefinedProperties: true });

function cleanData(obj) {
  if (!obj || typeof obj !== "object") return obj;
  const cleaned = Array.isArray(obj) ? [] : {};
  for (const key in obj) {
    const val = obj[key];
    if (val === undefined || typeof val === "function") continue;
    if (val instanceof Date) {
      cleaned[key] = val;
      continue;
    }
    if (typeof val === "object") {
      cleaned[key] = cleanData(val);
    } else {
      cleaned[key] = val;
    }
  }
  return cleaned;
}

/**
 * Chuẩn hóa nested field trước khi lưu
 */
function normalizeNestedField(field) {
  if (!field) return null;
  return {
    so: field.so || null,
    ngay: field.ngay ? new Date(field.ngay) : null,
    xacNhan: field.xacNhan ?? null,
    dinhKem: Array.isArray(field.dinhKem)
      ? field.dinhKem.map(f => ({
          name: f.name || "",
          url: f.url || "",
          uid: f.uid || "",
        }))
      : [],
  };
}

/**
 * Upload file lên Firebase Storage và trả về info
 */
async function uploadSingleFile(file, householdId, fieldName) {
  const fileName = `${Date.now()}_${file.originalname}`;
  const filePath = `households/${householdId}/${fieldName}/${fileName}`;
  const fileRef = bucket.file(filePath);

  await fileRef.save(file.buffer, {
    contentType: file.mimetype,
    metadata: {
      firebaseStorageDownloadTokens: uuidv4(),
    },
  });

  const publicUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(
    filePath
  )}?alt=media&token=${uuidv4()}`;

  return {
    name: file.originalname,
    url: publicUrl,
    path: filePath,
  };
}

/**
 * Tạo household mới
 */
export async function createHousehold(data, files = {}) {
  // 1. Chuẩn hóa nested object
  const householdData = {
    ...data,
    thongBaoThuHoiDat: normalizeNestedField(data.thongBaoThuHoiDat),
    quyetDinhPheDuyet: normalizeNestedField(data.quyetDinhPheDuyet),
    phuongAnBTHTTDC: normalizeNestedField(data.phuongAnBTHTTDC),
    nhanTienBoiThuongHoTro: normalizeNestedField(data.nhanTienBoiThuongHoTro),
    banGiaoMatBang: normalizeNestedField(data.banGiaoMatBang),
  };

  // 2. Thêm document vào Firestore trước để lấy ID
  const docRef = await db.collection("households").add({
    ...cleanData(householdData),
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  const householdId = docRef.id;

  // 3. Upload file nếu có
  const fileFields = ["thongBaoThuHoiDat", "quyetDinhPheDuyet", "phuongAnBTHTTDC", "nhanTienBoiThuongHoTro", "banGiaoMatBang"];
  const uploadedFiles = {};

  for (const field of fileFields) {
    if (files[field] && files[field].length > 0) {
      uploadedFiles[field] = {
        ...householdData[field],
        dinhKem: await Promise.all(files[field].map(f => uploadSingleFile(f, householdId, field))),
      };
    }
  }

  // 4. Cập nhật lại Firestore với file URLs
  if (Object.keys(uploadedFiles).length > 0) {
    await docRef.update({
      ...cleanData(uploadedFiles),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  }

  // 5. Lấy lại document để trả về
  const snapshot = await docRef.get();
  return { id: householdId, ...snapshot.data() };
}
// 🟢 Upload file
export async function uploadFileToStorage(file, folder, householdId) {
    if (!bucket) throw new Error("Bucket chưa sẵn sàng");

    const fileName = `${Date.now()}_${file.originalname}`;
    const filePath = `households/${householdId}/${folder}/${fileName}`;
    const fileRef = bucket.file(filePath);

    await fileRef.save(file.buffer, { contentType: file.mimetype });

    // Cho public URL (nếu muốn private thì bỏ dòng này)
    await fileRef.makePublic();
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${filePath}`;

    return { url: publicUrl, path: filePath, name: fileName };
}

// 🟢 Xóa file
export async function deleteFileFromStorage(filePath) {
    if (!bucket) throw new Error("Bucket chưa sẵn sàng");
    const fileRef = bucket.file(filePath);
    await fileRef.delete();
}



// 🟢 Get by Id
export async function getHouseholdById(id) {
    const docRef = db.collection("households").doc(id);
    const docSnap = await docRef.get();
    if (!docSnap.exists) return null;
    return { id: docSnap.id, ...docSnap.data() };
}

// 🟢 Update
export async function updateHousehold(id, data) {
    const docRef = db.collection("households").doc(id);
    await docRef.update({
        ...data,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
}

// 🟢 Delete
export async function deleteHousehold(id) {
    const docRef = db.collection("households").doc(id);
    await docRef.delete();
}

// 🟢 Get All
export async function getAllHouseholds() {
    const snapshot = await db
        .collection("households")
        .orderBy("createdAt", "desc")
        .get();

    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
    }));
}

// ✅ Export default
export default {
    uploadFileToStorage,
    deleteFileFromStorage,
    createHousehold,
    getHouseholdById,
    updateHousehold,
    deleteHousehold,
    getAllHouseholds,
};
