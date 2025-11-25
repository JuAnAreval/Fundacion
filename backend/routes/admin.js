import express from "express";
import { getUsuarios } from "../controllers/adminController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/usuarios", verifyToken, getUsuarios);

export default router;
