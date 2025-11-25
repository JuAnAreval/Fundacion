import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registrarUsuario } from "../../services/api.js";
import "./Register.css";

export default function Register() {
    const [nombre, setNombre] = useState("");
    const [correo, setCorreo] = useState("");
    const [contrasena, setContrasena] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await registrarUsuario({ nombre, correo, contrasena });
            alert("Usuario registrado correctamente");
            navigate("/"); // vuelve al login
        } catch (err) {
            alert("Error al registrar: " + err.response?.data?.msg || err.message);
        }
    };

    return (
        <div className="register-container">
            <form onSubmit={handleSubmit} className="register-form">
                <h1>Registro</h1>
                <input
                    type="text"
                    placeholder="Nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                />
                <input
                    type="email"
                    placeholder="Correo"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Contraseña"
                    value={contrasena}
                    onChange={(e) => setContrasena(e.target.value)}
                    required
                />
                <button type="submit" className="btn-register">
                    Registrarse
                </button>
                <p>
                    ¿Ya tienes cuenta? <a href="/">Inicia sesión</a>
                </p>
            </form>
        </div>
    );
}
