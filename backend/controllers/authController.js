import { db } from "../index.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

export const login = async (req, res) => {
    const { correo, contrasena } = req.body;

    try {
        const [rows] = await db.execute("SELECT * FROM usuarios WHERE correo = ?", [correo]);
        if (rows.length === 0) return res.status(404).json({ msg: "Usuario no encontrado" });

        const user = rows[0];
        const validPass = await bcrypt.compare(contrasena, user.contrasena);
        if (!validPass) return res.status(401).json({ msg: "Contraseña incorrecta" });

        const token = jwt.sign(
            { id_usuario: user.id_usuario, rol: user.rol, id_fundacion: user.id_fundacion },
            process.env.JWT_SECRET,
            { expiresIn: "8h" }
        );

        res.json({ token, usuario: { id_usuario: user.id_usuario, nombre: user.nombre, rol: user.rol, id_fundacion: user.id_fundacion } });
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
};

export const register = async (req, res) => {
    const { nombre, correo, contrasena } = req.body;
    try {
        const hash = await bcrypt.hash(contrasena, 10);
        await db.execute(
            "INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES (?, ?, ?, 'adoptante')",
            [nombre, correo, hash]
        );
        res.json({ msg: "Usuario registrado correctamente" });
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
};
