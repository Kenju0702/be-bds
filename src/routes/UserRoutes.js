import express from "express";
import userController from "../controllers/UserController.js"; 
import { authAdminMiddleware, authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/create-user",authAdminMiddleware, userController.createUser);      
router.get("/get-all",authAdminMiddleware, userController.getUsers);  
router.get("/get-details/:uid", authMiddleware, userController.getDetailsUser);
router.put("/:id", userController.updateUser);   
router.delete("/delete-user/:uid", userController.deleteUser); 

router.post("/:uid/roles", authAdminMiddleware, userController.assignRole);
router.delete("/:uid/roles", authAdminMiddleware, userController.revokeRole);

router.post("/sign-in", userController.loginUser);         
router.post("/logout", authMiddleware, userController.logoutUser); 
router.post("/change-password", authMiddleware, userController.changePassword); 

export default router;
