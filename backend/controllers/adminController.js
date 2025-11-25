import { db } from "../index.js";

export const getUsuarios = async (req, res) => {
    try {
        const [rows] = await db.execute("SELECT id_usuario, nombre, correo, rol FROM usuarios");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ msg: err.message });
    }
};
