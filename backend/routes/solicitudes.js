import express from "express";
import { getSolicitudesByFundacion, updateEstadoSolicitud } from "../controllers/solicitudesController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Obtener solicitudes de una fundación
router.get("/fundacion/:id", authMiddleware, getSolicitudesByFundacion);

// Actualizar estado de una solicitud
router.put("/:id/estado", authMiddleware, updateEstadoSolicitud);

export default router;
