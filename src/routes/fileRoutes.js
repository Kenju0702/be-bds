import express from "express";
import multer from "multer";
import { uploadFile, updateFile } from "../controllers/fileController.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("file"), uploadFile);
router.put("/:id", upload.single("file"), updateFile);

export default router;
