import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mysql from "mysql2/promise";

import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import usuarioRoutes from "./routes/usuarios.js";
import fundacionRoutes from "./routes/fundaciones.js";
import mascotaRoutes from "./routes/mascotas.js";
import solicitudesRoutes from "./routes/solicitudes.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

// Pool de conexiones a MySQL
export const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

console.log("Pool de conexiones a la DB establecido");



// Rutas
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/usuarios", usuarioRoutes);
app.use("/fundaciones", fundacionRoutes);
app.use("/mascotas", mascotaRoutes);
app.use("/solicitudes", solicitudesRoutes);

// Ruta prueba
app.get("/", (req, res) => res.send("API funcionando"));

app.listen(5000, () => console.log("Servidor corriendo en puerto 5000"));
