import express from "express";
import projectController from "../controllers/ProjectController.js";

const router = express.Router();

router.post("/create", projectController.createProject);
router.get("/", projectController.getAllProjects);
router.get("/:id", projectController.getProjectById);
router.put("/:id", projectController.updateProject);
router.delete("/:id", projectController.deleteProject);

export default router;
