import express from "express";
import citizenController from "../controllers/CitizenController.js";

const router = express.Router();

router.get("/get-all", citizenController.getAll);
router.get("get-by-id/:id", citizenController.getById);
router.post("/create", citizenController.create);
router.put("/update/:id", citizenController.update);
router.delete("/delete/:id", citizenController.remove);

export default router;
