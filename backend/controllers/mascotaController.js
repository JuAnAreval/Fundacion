import { db } from "../index.js";

// Obtener todas las mascotas de una fundación
export const getMascotasByFundacion = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) return res.status(400).json({ msg: "ID de fundación requerido" });

        const [rows] = await db.execute(
            "SELECT id_mascota, nombre, especie, edad, estado, estado_salud, foto FROM mascotas WHERE id_fundacion = ?",
            [id]
        );

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Error al obtener las mascotas" });
    }
};

// Registrar una nueva mascota
export const crearMascota = async (req, res) => {
    try {
        const { nombre, especie, edad, estado, estado_salud, id_fundacion, foto } = req.body;

        console.log("Datos recibidos:", { nombre, especie, edad, estado, estado_salud, id_fundacion, foto });
        console.log("Usuario del token:", req.user);

        if (!nombre || !especie || !id_fundacion) {
            return res.status(400).json({ msg: "Faltan datos obligatorios" });
        }

        await db.execute(
            "INSERT INTO mascotas (nombre, especie, edad, estado, estado_salud, id_fundacion, foto) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [nombre, especie, edad, estado || "disponible", estado_salud, id_fundacion, foto || ""]
        );

        res.json({ msg: "Mascota registrada correctamente" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Error al registrar la mascota" });
    }
};

// Actualizar una mascota
export const actualizarMascota = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, especie, edad, estado, estado_salud, foto } = req.body;

        if (!id) return res.status(400).json({ msg: "ID de mascota requerido" });

        // Verificar que la mascota pertenece a la fundación del usuario
        const [mascota] = await db.execute(
            "SELECT id_fundacion FROM mascotas WHERE id_mascota = ?",
            [id]
        );

        if (mascota.length === 0) {
            return res.status(404).json({ msg: "Mascota no encontrada" });
        }

        if (mascota[0].id_fundacion !== req.user.id_fundacion) {
            return res.status(403).json({ msg: "No tienes permisos para editar esta mascota" });
        }

        await db.execute(
            "UPDATE mascotas SET nombre = ?, especie = ?, edad = ?, estado = ?, estado_salud = ?, foto = ? WHERE id_mascota = ?",
            [nombre, especie, edad, estado, estado_salud, foto || "", id]
        );

        res.json({ msg: "Mascota actualizada correctamente" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Error al actualizar la mascota" });
    }
};

// Eliminar una mascota
export const eliminarMascota = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) return res.status(400).json({ msg: "ID de mascota requerido" });

        // Verificar que la mascota pertenece a la fundación del usuario
        const [mascota] = await db.execute(
            "SELECT id_fundacion FROM mascotas WHERE id_mascota = ?",
            [id]
        );

        if (mascota.length === 0) {
            return res.status(404).json({ msg: "Mascota no encontrada" });
        }

        if (mascota[0].id_fundacion !== req.user.id_fundacion) {
            return res.status(403).json({ msg: "No tienes permisos para eliminar esta mascota" });
        }

        await db.execute("DELETE FROM mascotas WHERE id_mascota = ?", [id]);

        res.json({ msg: "Mascota eliminada correctamente" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Error al eliminar la mascota" });
    }
};
