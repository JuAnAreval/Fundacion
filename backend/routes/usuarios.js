// usuarios.js
import express from "express";
import { getUsuarios, getUsuarioById, createUsuario, updateUsuario, deleteUsuario, assignAdminToFundacion } from "../controllers/usuarioController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// CRUD completo para usuarios
router.get("/", authMiddleware, getUsuarios);
router.get("/:id", authMiddleware, getUsuarioById);
router.post("/", authMiddleware, createUsuario);
router.put("/:id", authMiddleware, updateUsuario);
router.delete("/:id", authMiddleware, deleteUsuario);

// Endpoint para asignar admin a fundación
router.put("/:id/assign-fundacion", authMiddleware, assignAdminToFundacion);

export default router;
