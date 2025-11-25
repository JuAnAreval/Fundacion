import express from "express";
import {
    getFundaciones,
    getFundacionById,
    updateFundacion,
    createFundacion,
    deleteFundacion,
} from "../controllers/fundacionController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Obtener todas las fundaciones
router.get("/", authMiddleware, getFundaciones);

// Obtener datos de una fundación
router.get("/:id", authMiddleware, getFundacionById);

// Actualizar fundación (solo su propio admin o super_usuario)
router.put("/:id", authMiddleware, updateFundacion);

// Crear fundación (solo super_usuario)
router.post("/", authMiddleware, createFundacion);

// Eliminar fundación (solo super_usuario)
router.delete("/:id", authMiddleware, deleteFundacion);

export default router;
