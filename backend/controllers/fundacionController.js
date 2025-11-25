import { db } from "../index.js";

// Obtener todas las fundaciones con información del administrador
export const getFundaciones = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT
                f.*,
                u.nombre as admin_nombre,
                u.correo as admin_correo,
                u.id_usuario as admin_id
            FROM fundaciones f
            LEFT JOIN usuarios u ON f.id_fundacion = u.id_fundacion AND u.rol = 'administrador'
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ msg: "Error al obtener las fundaciones", error: err.message });
    }
};

// Obtener los datos de una fundación específica
export const getFundacionById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.execute(
            "SELECT * FROM fundaciones WHERE id_fundacion = ?",
            [id]
        );

        if (rows.length === 0)
            return res.status(404).json({ msg: "Fundación no encontrada" });

        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ msg: "Error al obtener la fundación", error: err.message });
    }
};

// Actualizar datos de la fundación
export const updateFundacion = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, direccion, telefono, correo } = req.body;

        await db.execute(
            "UPDATE fundaciones SET nombre = ?, direccion = ?, telefono = ?, correo = ? WHERE id_fundacion = ?",
            [nombre, direccion, telefono, correo, id]
        );

        res.json({ msg: "Fundación actualizada correctamente" });
    } catch (err) {
        res.status(500).json({ msg: "Error al actualizar la fundación", error: err.message });
    }
};

// Crear una nueva fundación (solo super_usuario)
export const createFundacion = async (req, res) => {
    try {
        const { nombre, direccion, telefono, correo } = req.body;

        const [result] = await db.execute(
            "INSERT INTO fundaciones (nombre, direccion, telefono, correo) VALUES (?, ?, ?, ?)",
            [nombre, direccion, telefono, correo]
        );

        res.json({ msg: "Fundación registrada correctamente", id_fundacion: result.insertId });
    } catch (err) {
        res.status(500).json({ msg: "Error al crear fundación", error: err.message });
    }
};

// Eliminar una fundación
export const deleteFundacion = async (req, res) => {
    try {
        const { id } = req.params;

        // Verificar si hay usuarios asociados
        const [usuarios] = await db.execute("SELECT COUNT(*) as count FROM usuarios WHERE id_fundacion = ?", [id]);
        if (usuarios[0].count > 0) {
            return res.status(400).json({ msg: "No se puede eliminar la fundación porque tiene usuarios asociados" });
        }

        // Verificar si hay mascotas asociadas
        const [mascotas] = await db.execute("SELECT COUNT(*) as count FROM mascotas WHERE id_fundacion = ?", [id]);
        if (mascotas[0].count > 0) {
            return res.status(400).json({ msg: "No se puede eliminar la fundación porque tiene mascotas asociadas" });
        }

        await db.execute("DELETE FROM fundaciones WHERE id_fundacion = ?", [id]);

        res.json({ msg: "Fundación eliminada correctamente" });
    } catch (err) {
        res.status(500).json({ msg: "Error al eliminar la fundación", error: err.message });
    }
};
