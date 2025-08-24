// fileController.js
import { db, bucket } from "../firebaseConfig.js";
import { v4 as uuidv4 } from "uuid";

// ✅ Upload file
const uploadFile = async (req, res) => {
  try {

    if (!req.file) return res.status(400).json({ error: "Chưa chọn file" });
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(req.file.mimetype)) {
      return res.status(400).json({ error: "Định dạng file không hợp lệ" });
    }

    if (req.file.size > 5 * 1024 * 1024) {
      return res.status(400).json({ error: "Dung lượng file vượt quá 5MB" });
    }

    // Lưu vào Firebase Storage
    const fileName = `${uuidv4()}-${req.file.originalname}`;
    const file = bucket.file(fileName);

    await file.save(req.file.buffer, {
      metadata: { contentType: req.file.mimetype },
    });

    const url = `https://storage.googleapis.com/${bucket.name}/${fileName}`;

    // Lưu metadata vào Firestore
    const docRef = await db.collection("files").add({
      name: req.file.originalname,
      url,
      type: req.file.mimetype,
      size: req.file.size,
      createdAt: new Date(),
    });

    res.json({ id: docRef.id, name: req.file.originalname, url });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Chỉnh sửa file (metadata hoặc thay file)
const updateFile = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, name } = req.body;

    if (role !== "admin") {
      return res.status(403).json({ error: "Không có quyền chỉnh sửa" });
    }

    const fileDoc = db.collection("files").doc(id);
    const doc = await fileDoc.get();

    if (!doc.exists) return res.status(404).json({ error: "File không tồn tại" });

    let updateData = {};

    // Nếu upload file mới thì thay thế
    if (req.file) {
      const fileName = `${uuidv4()}-${req.file.originalname}`;
      const file = bucket.file(fileName);

      await file.save(req.file.buffer, {
        metadata: { contentType: req.file.mimetype },
      });

      const url = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
      updateData.url = url;
      updateData.name = req.file.originalname;
    }

    // Nếu chỉ update metadata (tên)
    if (name) updateData.name = name;

    await fileDoc.update(updateData);

    res.json({ id, ...updateData, message: "Cập nhật thành công" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export { uploadFile, updateFile };
