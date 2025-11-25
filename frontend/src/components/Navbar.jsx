import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css"; // Asegúrate de importar el archivo CSS

// Icono para el botón de logout
const LogoutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
    <polyline points="16 17 21 12 16 7"></polyline>
    <line x1="21" y1="12" x2="9" y2="12"></line>
  </svg>
);

export default function Navbar() {
    const usuario = JSON.parse(localStorage.getItem("usuario"));
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("usuario");
        localStorage.removeItem("token");
        navigate("/");
        // Opcional: Recargar la página para asegurar que todo el estado se limpie
        // window.location.reload(); 
    };

    return (
        <nav className="navbar">
            <div className="logo">
                AdoptaAmigo
            </div>

            {/* Solo muestra los links y el botón si el usuario está logueado */}
            {usuario && (
                <div className="nav-menu">
                    <ul className="nav-links">
                        {/* Enlaces para Super Usuario */}
                        {usuario.rol === "super_usuario" && (
                            <>
                                <li>
                                    <NavLink to="/fundaciones" className={({ isActive }) => (isActive ? 'active' : '')}>
                                        Fundaciones
                                    </NavLink>
                                </li>
                                <li>
                                    <NavLink to="/usuarios" className={({ isActive }) => (isActive ? 'active' : '')}>
                                        Usuarios
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {/* Enlace para Administrador de Fundación */}
                        {usuario.rol === "administrador" && (
                            <>
                                <li>
                                    <NavLink to="/fundacion" className={({ isActive }) => (isActive ? 'active' : '')}>
                                        Mi Fundación
                                    </NavLink>
                                </li>
                                <li>
                                    <NavLink to="/solicitudes" className={({ isActive }) => (isActive ? 'active' : '')}>
                                        Solicitudes
                                    </NavLink>
                                </li>
                            </>
                        )}
                    </ul>

                    <button onClick={handleLogout} className="logout-btn">
                        <LogoutIcon />
                        <span>Cerrar sesión</span>
                    </button>
                </div>
            )}
        </nav>
    );
}