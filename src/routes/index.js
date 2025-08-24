import express from "express";
import userRoutes from "./UserRoutes.js";
import roleRoutes from "./roleRoutes.js";
import projectRoutes from "./projectRoutes.js";
import citizenRoutes from "./CitizenRoutes.js";
import fileRoutes from "./fileRoutes.js";
import householdRoutes from "./householdRoutes.js";
const router = express.Router();

router.use("/users", userRoutes);
router.use("/roles", roleRoutes);
router.use("/projects", projectRoutes);
router.use("/citizens", citizenRoutes);
router.use("/file", fileRoutes);
router.use("/households", householdRoutes);
export default router;
