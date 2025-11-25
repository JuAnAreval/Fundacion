import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../../services/api.js";
import "./Login.css";

export default function Login() {
    const [correo, setCorreo] = useState("");
    const [contrasena, setContrasena] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await loginUser(correo, contrasena);
            localStorage.setItem("token", data.token);
            localStorage.setItem("usuario", JSON.stringify(data.usuario));

            if (data.usuario.rol === "super_usuario") {
                navigate("/fundaciones");
            } else if (data.usuario.rol === "administrador") {
                navigate("/fundacion");
            } else {
                alert("No tienes permisos para acceder a esta página");
                navigate("/");
            }

        } catch (err) {
            alert("Credenciales incorrectas");
        }
    };

    return (
        <div className="login-container">
            <form onSubmit={handleSubmit} className="login-form">
                <h1>Panel AdoptaMascota</h1>

                <input
                    type="email"
                    placeholder="Correo"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="Contraseña"
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                />

                <button type="submit" className="btn-login">
                    Entrar
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/register")}
                    className="btn-register"
                >
                    Crear cuenta
                </button>
            </form>
        </div>
    );
}
