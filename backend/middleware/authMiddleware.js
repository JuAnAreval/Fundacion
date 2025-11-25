import jwt from "jsonwebtoken";

// Middleware para validar el token de autenticación
export const authMiddleware = (req, res, next) => {
    const token = req.headers["authorization"]?.split(" ")[1]; // "Bearer <token>"

    if (!token) {
        return res.status(401).json({ message: "No se proporcionó token" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "secreto123");
        req.user = decoded; // Guardamos los datos del usuario en la request
        next();
    } catch (error) {
        return res.status(403).json({ message: "Token inválido o expirado" });
    }
};
// Exportar por defecto para compatibilidad con import default
export default authMiddleware;
