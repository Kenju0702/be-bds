import { db, bucket, admin } from "../firebaseConfig.js";
import path from "path";

// Upload file lên Firebase Storage
export async function uploadFileToStorage(file, folder) {
    if (!file) return null;

    const fileName = `${Date.now()}_${file.originalname}`;
    const filePath = path.join(folder, fileName).replace(/\\/g, "/"); // cross-platform
    const fileRef = bucket.file(filePath);

    await fileRef.save(file.buffer, { contentType: file.mimetype });
    await fileRef.makePublic(); // nếu muốn public
    return `https://storage.googleapis.com/${bucket.name}/${fileRef.name}`;
}

// Duyệt payload, upload file và chuyển ngày sang Firestore Timestamp
export async function processFiles(payload, files) {
    async function traverse(obj, folder = "households") {
        for (const key in obj) {
            const value = obj[key];

            if (value && typeof value === "object") {
                if (Array.isArray(value)) {
                    for (let i = 0; i < value.length; i++) {
                        const item = value[i];
                        if (item?.uid && files[item.uid]) {
                            // upload file và giữ thêm tên
                            const uploadedUrl = await uploadFileToStorage(files[item.uid][0], folder + "/" + key);
                            value[i] = { url: uploadedUrl, name: files[item.uid][0].originalname };
                        } else if (typeof item === "object") {
                            await traverse(item, folder + "/" + key);
                        }
                    }
                } else {
                    await traverse(value, folder + "/" + key);
                }
            } else if (key.toLowerCase().includes("ngay") && value) {
                obj[key] = admin.firestore.Timestamp.fromDate(new Date(value));
            }
        }
    }

    await traverse(payload);
    return payload;
}

// Controller thêm hộ dân
function parseNestedJSON(obj) {
    for (const key in obj) {
        if (typeof obj[key] === "string") {
            try {
                const parsed = JSON.parse(obj[key]);
                obj[key] = parsed;
                parseNestedJSON(parsed); // đệ quy cho nested
            } catch (e) {
                // không phải JSON, bỏ qua
            }
        } else if (typeof obj[key] === "object" && obj[key] !== null) {
            parseNestedJSON(obj[key]);
        }
    }
}

export async function createHouseholdController(req, res) {
    try {
        const data = req.body;
        const files = req.files || {};

        parseNestedJSON(data); // <- thêm dòng này

        if (!data.maHoDan || !data.hoTenChuSuDung)
            return res.status(400).json({ success: false, message: "Mã hộ dân và họ tên chủ sử dụng là bắt buộc" });

        const processedData = await processFiles(data, files);
        const docRef = await db.collection("households").add(processedData);

        res.status(201).json({ success: true, message: "Thêm hộ dân thành công", data: { id: docRef.id, ...processedData } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
}


// Controller cập nhật hộ dân
export async function updateHouseholdController(req, res) {
    try {
        const { id } = req.params;
        const data = req.body;
        const files = req.files || {};

        const processedData = await processFiles(data, files);
        await db.collection("households").doc(id).set(processedData, { merge: true });

        res.json({ success: true, message: "Cập nhật hộ dân thành công", data: processedData });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
}

// Controller xóa hộ dân
export async function deleteHouseholdController(req, res) {
    try {
        const { id } = req.params;
        await db.collection("households").doc(id).delete();
        res.json({ success: true, message: "Xóa hộ dân thành công" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
}

// Controller lấy danh sách hộ dân
export async function getHouseholdController(req, res) {
    try {
        const snapshot = await db.collection("households").get();
        const households = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        res.json({ success: true, data: households });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: err.message });
    }
}

export default {
    createHouseholdController,
    updateHouseholdController,
    deleteHouseholdController,
    getHouseholdController
};
