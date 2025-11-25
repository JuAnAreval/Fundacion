import { db } from "../index.js";
import bcrypt from "bcrypt";

// Obtener todos los usuarios con información de fundación
export const getUsuarios = async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT
                u.id_usuario,
                u.nombre,
                u.correo,
                u.telefono,
                u.rol,
                f.nombre as fundacion_nombre,
                f.id_fundacion
            FROM usuarios u
            LEFT JOIN fundaciones f ON u.id_fundacion = f.id_fundacion
            ORDER BY u.id_usuario DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error("Error en getUsuarios:", error.message);
        console.error("SQL Error:", error.sql);
        console.error("Stack:", error.stack);
        res.status(500).json({ error: "Error al obtener los usuarios", details: error.message });
    }
};

// Obtener un usuario por ID
export const getUsuarioById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.execute(`
            SELECT
                u.id_usuario,
                u.nombre,
                u.correo,
                u.telefono,
                u.rol,
                f.nombre as fundacion_nombre,
                f.id_fundacion
            FROM usuarios u
            LEFT JOIN fundaciones f ON u.id_fundacion = f.id_fundacion
            WHERE u.id_usuario = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ msg: "Usuario no encontrado" });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error("Error en getUsuarioById:", error.message);
        console.error("SQL Error:", error.sql);
        console.error("Stack:", error.stack);
        res.status(500).json({ error: "Error al obtener el usuario", details: error.message });
    }
};

// Crear un nuevo usuario
export const createUsuario = async (req, res) => {
    try {
        const { nombre, correo, contrasena, telefono, rol, id_fundacion } = req.body;

        if (!nombre || !correo || !contrasena || !rol) {
            return res.status(400).json({ msg: "Nombre, correo, contraseña y rol son requeridos" });
        }

        // Verificar si el correo ya existe
        const [existingUser] = await db.execute("SELECT id_usuario FROM usuarios WHERE correo = ?", [correo]);
        if (existingUser.length > 0) {
            return res.status(400).json({ msg: "El correo ya está registrado" });
        }

        // Hash de la contraseña
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(contrasena, saltRounds);

        const [result] = await db.execute(
            "INSERT INTO usuarios (nombre, correo, contrasena, telefono, rol, id_fundacion) VALUES (?, ?, ?, ?, ?, ?)",
            [nombre, correo, hashedPassword, telefono || null, rol, id_fundacion || null]
        );

        res.status(201).json({
            msg: "Usuario creado correctamente",
            id_usuario: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al crear el usuario" });
    }
};

// Actualizar un usuario
export const updateUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, correo, telefono, rol, contrasena, id_fundacion } = req.body;

        // Verificar si el usuario que hace la petición está intentando editarse a sí mismo
        if (parseInt(id) === req.user.id_usuario) {
            return res.status(403).json({ msg: "No puedes modificar tu propio usuario" });
        }

        let query = "UPDATE usuarios SET nombre = ?, correo = ?, telefono = ?, rol = ?";
        let params = [nombre, correo, telefono || null, rol];

        // Si se proporciona una nueva contraseña, hashearla
        if (contrasena) {
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(contrasena, saltRounds);
            query += ", contrasena = ?";
            params.push(hashedPassword);
        }

        // Si se proporciona id_fundacion, incluirlo
        if (id_fundacion !== undefined) {
            query += ", id_fundacion = ?";
            params.push(id_fundacion || null);
        }

        query += " WHERE id_usuario = ?";
        params.push(id);

        await db.execute(query, params);

        res.json({ msg: "Usuario actualizado correctamente" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al actualizar el usuario" });
    }
};

// Eliminar un usuario
export const deleteUsuario = async (req, res) => {
    try {
        const { id } = req.params;

        // Verificar si el usuario que hace la petición está intentando eliminarse a sí mismo
        if (parseInt(id) === req.user.id_usuario) {
            return res.status(403).json({ msg: "No puedes eliminar tu propio usuario" });
        }

        // Verificar si el usuario tiene solicitudes asociadas
        const [solicitudes] = await db.execute("SELECT COUNT(*) as count FROM solicitudes WHERE id_usuario = ?", [id]);
        if (solicitudes[0].count > 0) {
            return res.status(400).json({ msg: "No se puede eliminar el usuario porque tiene solicitudes pendientes" });
        }

        await db.execute("DELETE FROM usuarios WHERE id_usuario = ?", [id]);
        res.json({ msg: "Usuario eliminado correctamente" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al eliminar el usuario" });
    }
};


//asignar un administrador a una fundación
export const assignAdminToFundacion = async (req, res) => {
    try {
        const { id } = req.params; // id del usuario
        const { id_fundacion } = req.body;

        if (!id_fundacion) return res.status(400).json({ msg: "ID de fundación requerido" });

        await db.execute(
            "UPDATE usuarios SET id_fundacion = ? WHERE id_usuario = ? AND rol = 'administrador'",
            [id_fundacion, id]
        );

        res.json({ msg: "Administrador asignado a la fundación correctamente" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: "Error al asignar administrador", error: err.message });
    }
};
