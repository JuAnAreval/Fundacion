import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
    const usuario = JSON.parse(localStorage.getItem("usuario"));

    if (!usuario) {
        return <Navigate to="/" replace />;
    }

    // Permitir acceso a super_usuario y administrador
    if (usuario.rol !== "super_usuario" && usuario.rol !== "administrador") {
        return <Navigate to="/" replace />;
    }

    return children;
}
