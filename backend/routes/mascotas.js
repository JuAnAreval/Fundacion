import express from "express";
import { getMascotasByFundacion, crearMascota, actualizarMascota, eliminarMascota } from "../controllers/mascotaController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Obtener mascotas de una fundación
router.get("/fundacion/:id", authMiddleware, getMascotasByFundacion);

// Registrar nueva mascota
router.post("/", authMiddleware, crearMascota);

// Actualizar mascota
router.put("/:id", authMiddleware, actualizarMascota);

// Eliminar mascota
router.delete("/:id", authMiddleware, eliminarMascota);

export default router;
