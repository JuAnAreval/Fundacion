import { db } from "../index.js";
import { enviarEmailSolicitudAprobada } from "../utils/emailService.js";

// Obtener todas las solicitudes de una fundación con información de usuario y mascota
export const getSolicitudesByFundacion = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) return res.status(400).json({ msg: "ID de fundación requerido" });

        const [rows] = await db.execute(
            `SELECT
                s.id_solicitud,
                s.estado,
                u.nombre as usuario_nombre,
                u.correo as usuario_correo,
                u.calificacion as usuario_calificacion,
                m.nombre as mascota_nombre,
                m.especie as mascota_especie,
                m.edad as mascota_edad,
                m.foto as mascota_foto,
                r.ciudad,
                r.direccion,
                r.ocupacion,
                r.vivienda_propiedad,
                r.tipo_vivienda,
                r.tiene_ninos,
                r.tiene_mascotas,
                r.espacio_exterior,
                r.tiempo_libre,
                r.referencias,
                r.acepto_terminos
            FROM solicitudes s
            JOIN usuarios u ON s.id_usuario = u.id_usuario
            JOIN mascotas m ON s.id_mascota = m.id_mascota
            LEFT JOIN requisitos_adoptante r ON s.id_usuario = r.id_usuario
            WHERE m.id_fundacion = ?
            ORDER BY s.id_solicitud DESC`,
            [id]
        );

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Error al obtener las solicitudes" });
    }
};

// Actualizar el estado de una solicitud (aprobar/rechazar)
export const updateEstadoSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        if (!id) return res.status(400).json({ msg: "ID de solicitud requerido" });
        if (!estado || !['aprobada', 'rechazada'].includes(estado)) {
            return res.status(400).json({ msg: "Estado inválido. Debe ser 'aprobada' o 'rechazada'" });
        }

        // Verificar que la solicitud pertenece a una mascota de la fundación del usuario
        const [solicitud] = await db.execute(
            `SELECT s.id_solicitud, m.id_fundacion
            FROM solicitudes s
            JOIN mascotas m ON s.id_mascota = m.id_mascota
            WHERE s.id_solicitud = ?`,
            [id]
        );

        if (solicitud.length === 0) {
            return res.status(404).json({ msg: "Solicitud no encontrada" });
        }

        if (solicitud[0].id_fundacion !== req.user.id_fundacion) {
            return res.status(403).json({ msg: "No tienes permisos para modificar esta solicitud" });
        }

        // Obtener información completa de la solicitud para el email
        const [solicitudInfo] = await db.execute(
            `SELECT
                u.nombre as usuario_nombre,
                u.correo as usuario_correo,
                m.nombre as mascota_nombre,
                f.nombre as fundacion_nombre
            FROM solicitudes s
            JOIN usuarios u ON s.id_usuario = u.id_usuario
            JOIN mascotas m ON s.id_mascota = m.id_mascota
            JOIN fundaciones f ON m.id_fundacion = f.id_fundacion
            WHERE s.id_solicitud = ?`,
            [id]
        );

        // Si se aprueba, pedir calificación
        if (estado === 'aprobada') {
            const { calificacion } = req.body;
            if (!calificacion || calificacion < 1 || calificacion > 5) {
                return res.status(400).json({ msg: "Calificación requerida (1-5) para aprobar solicitud" });
            }

            // Obtener la calificación actual del usuario
            const [usuarioActual] = await db.execute(
                "SELECT calificacion FROM usuarios WHERE id_usuario = (SELECT id_usuario FROM solicitudes WHERE id_solicitud = ?)",
                [id]
            );

            let nuevaCalificacion;
            if (usuarioActual[0].calificacion === null) {
                // Primera calificación
                nuevaCalificacion = calificacion;
            } else {
                // Promediar con la calificación anterior
                nuevaCalificacion = Math.round((usuarioActual[0].calificacion + calificacion) / 2);
            }

            // Actualizar calificación del usuario con el promedio
            await db.execute(
                "UPDATE usuarios SET calificacion = ? WHERE id_usuario = (SELECT id_usuario FROM solicitudes WHERE id_solicitud = ?)",
                [nuevaCalificacion, id]
            );
        }

        // Actualizar el estado de la solicitud
        await db.execute(
            "UPDATE solicitudes SET estado = ? WHERE id_solicitud = ?",
            [estado, id]
        );

        // Si se aprueba, marcar la mascota como adoptada y enviar email
        if (estado === 'aprobada') {
            await db.execute(
                "UPDATE mascotas SET estado = 'adoptada' WHERE id_mascota = (SELECT id_mascota FROM solicitudes WHERE id_solicitud = ?)",
                [id]
            );

            // Enviar email de confirmación
            if (solicitudInfo.length > 0) {
                const { usuario_correo, usuario_nombre, mascota_nombre, fundacion_nombre } = solicitudInfo[0];
                await enviarEmailSolicitudAprobada(usuario_correo, usuario_nombre, mascota_nombre, fundacion_nombre);
            }
        }

        res.json({ msg: `Solicitud ${estado} correctamente` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Error al actualizar el estado de la solicitud" });
    }
};
