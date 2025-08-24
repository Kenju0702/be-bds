import express from "express";
import multer from "multer";
import {
  createHouseholdController,
  updateHouseholdController,
  deleteHouseholdController,
  getHouseholdController
} from "../controllers/householdController.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); 

router.get("/", getHouseholdController);
router.post("/create", upload.any(), createHouseholdController);
router.put("/:id", upload.any(), updateHouseholdController);
router.delete("/:id", deleteHouseholdController);

export default router;
