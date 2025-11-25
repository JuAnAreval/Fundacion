import { useEffect, useState } from "react";
import {
    getUsuarios,
    createUsuario,
    updateUsuario,
    deleteUsuario,
} from "../../services/api.js";
import "./UsuariosDashboard.css";

// --- Iconos SVG ---
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;
const Spinner = () => <div className="spinner"></div>;

export default function UsuariosDashboard() {
    const [usuarios, setUsuarios] = useState([]);
    const [fundaciones, setFundaciones] = useState([]);
    const [nuevoUsuario, setNuevoUsuario] = useState({ nombre: "", correo: "", contrasena: "", telefono: "", rol: "adoptante", id_fundacion: "" });
    const [editingUsuario, setEditingUsuario] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState('');
    const token = localStorage.getItem("token");

    const showNotification = (message) => {
        setNotification(message);
        setTimeout(() => setNotification(''), 3000);
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [uData, fData] = await Promise.all([
                getUsuarios(token),
                // We'll need to get fundaciones from the API
                fetch('http://localhost:5000/fundaciones', {
                    headers: { Authorization: `Bearer ${token}` },
                }).then(res => res.json())
            ]);
            setUsuarios(uData);
            setFundaciones(fData);
        } catch (error) {
            console.error("Error cargando datos:", error);
            showNotification("Error al cargar los datos");
        } finally {
            setLoading(false);
        }
    };

    const handleCrearUsuario = async (e) => {
        e.preventDefault();
        if (!nuevoUsuario.nombre || !nuevoUsuario.correo || !nuevoUsuario.contrasena || !nuevoUsuario.rol) {
            return showNotification("Nombre, correo, contraseña y rol son requeridos");
        }

        setLoading(true);
        try {
            await createUsuario(nuevoUsuario);
            showNotification("Usuario creado correctamente");
            setNuevoUsuario({ nombre: "", correo: "", contrasena: "", telefono: "", rol: "adoptante", id_fundacion: "" });
            setShowCreateForm(false);
            fetchData();
        } catch (error) {
            console.error("Error creando usuario:", error);
            showNotification("Error al crear el usuario");
        } finally {
            setLoading(false);
        }
    };

    const handleEditarUsuario = async (e) => {
        e.preventDefault();
        if (!editingUsuario.nombre || !editingUsuario.correo || !editingUsuario.rol) {
            return showNotification("Nombre, correo y rol son requeridos");
        }

        setLoading(true);
        try {
            await updateUsuario(editingUsuario.id_usuario, editingUsuario);
            showNotification("Usuario actualizado correctamente");
            setEditingUsuario(null);
            fetchData();
        } catch (error) {
            console.error("Error actualizando usuario:", error);
            showNotification("Error al actualizar el usuario");
        } finally {
            setLoading(false);
        }
    };

    const handleEliminarUsuario = async (id) => {
        if (!window.confirm("¿Estás seguro de que quieres eliminar este usuario? Esta acción no se puede deshacer.")) return;

        setLoading(true);
        try {
            await deleteUsuario(id);
            showNotification("Usuario eliminado correctamente");
            fetchData();
        } catch (error) {
            console.error("Error eliminando usuario:", error);
            showNotification("Error al eliminar el usuario");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <div className="dashboard-container">
            {notification && <div className="notification">{notification}</div>}

            <header className="dashboard-header">
                <div>
                    <h1>Gestión de Usuarios</h1>
                    <p>Administra todos los usuarios del sistema</p>
                </div>
                <button onClick={() => setShowCreateForm(true)} className="btn-primary" disabled={loading}>
                    <PlusIcon /> Crear Usuario
                </button>
            </header>

            {/* Modal para crear usuario */}
            {showCreateForm && (
                <div className="modal-overlay" onClick={() => setShowCreateForm(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Crear Nuevo Usuario</h2>
                            <button onClick={() => setShowCreateForm(false)} className="btn-close-modal">×</button>
                        </div>
                        <form onSubmit={handleCrearUsuario} className="modal-form">
                            <div className="form-grid">
                                <input
                                    type="text"
                                    placeholder="Nombre completo"
                                    value={nuevoUsuario.nombre}
                                    onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, nombre: e.target.value })}
                                    required
                                />
                                <input
                                    type="email"
                                    placeholder="Correo electrónico"
                                    value={nuevoUsuario.correo}
                                    onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, correo: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-grid">
                                <input
                                    type="password"
                                    placeholder="Contraseña"
                                    value={nuevoUsuario.contrasena}
                                    onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, contrasena: e.target.value })}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Teléfono (opcional)"
                                    value={nuevoUsuario.telefono}
                                    onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, telefono: e.target.value })}
                                />
                            </div>
                            <div className="form-grid">
                                <select
                                    value={nuevoUsuario.rol}
                                    onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, rol: e.target.value })}
                                    required
                                >
                                    <option value="adoptante">Adoptante</option>
                                    <option value="administrador">Administrador</option>
                                    <option value="super_usuario">Super Usuario</option>
                                </select>
                                {nuevoUsuario.rol === 'administrador' && (
                                    <select
                                        value={nuevoUsuario.id_fundacion || ''}
                                        onChange={(e) => setNuevoUsuario({ ...nuevoUsuario, id_fundacion: e.target.value })}
                                    >
                                        <option value="">Sin fundación asignada</option>
                                        {fundaciones.map((f) => (
                                            <option key={f.id_fundacion} value={f.id_fundacion}>
                                                {f.nombre}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowCreateForm(false)} className="btn-secondary">Cancelar</button>
                                <button type="submit" className="btn-primary" disabled={loading}>
                                    {loading ? <Spinner /> : "Crear Usuario"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal para editar usuario */}
            {editingUsuario && (
                <div className="modal-overlay" onClick={() => setEditingUsuario(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Editar Usuario</h2>
                            <button onClick={() => setEditingUsuario(null)} className="btn-close-modal">×</button>
                        </div>
                        <form onSubmit={handleEditarUsuario} className="modal-form">
                            <div className="form-grid">
                                <input
                                    type="text"
                                    placeholder="Nombre completo"
                                    value={editingUsuario.nombre}
                                    onChange={(e) => setEditingUsuario({ ...editingUsuario, nombre: e.target.value })}
                                    required
                                />
                                <input
                                    type="email"
                                    placeholder="Correo electrónico"
                                    value={editingUsuario.correo}
                                    onChange={(e) => setEditingUsuario({ ...editingUsuario, correo: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-grid">
                                <input
                                    type="password"
                                    placeholder="Nueva contraseña (opcional)"
                                    value={editingUsuario.contrasena || ''}
                                    onChange={(e) => setEditingUsuario({ ...editingUsuario, contrasena: e.target.value })}
                                />
                                <input
                                    type="text"
                                    placeholder="Teléfono"
                                    value={editingUsuario.telefono || ''}
                                    onChange={(e) => setEditingUsuario({ ...editingUsuario, telefono: e.target.value })}
                                />
                            </div>
                            <div className="form-grid">
                                <select
                                    value={editingUsuario.rol}
                                    onChange={(e) => setEditingUsuario({ ...editingUsuario, rol: e.target.value })}
                                    required
                                >
                                    <option value="adoptante">Adoptante</option>
                                    <option value="administrador">Administrador</option>
                                    <option value="super_usuario">Super Usuario</option>
                                </select>
                                {editingUsuario.rol === 'administrador' && (
                                    <select
                                        value={editingUsuario.id_fundacion || ''}
                                        onChange={(e) => setEditingUsuario({ ...editingUsuario, id_fundacion: e.target.value })}
                                    >
                                        <option value="">Sin fundación asignada</option>
                                        {fundaciones.map((f) => (
                                            <option key={f.id_fundacion} value={f.id_fundacion}>
                                                {f.nombre}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setEditingUsuario(null)} className="btn-secondary">Cancelar</button>
                                <button type="submit" className="btn-primary" disabled={loading}>
                                    {loading ? <Spinner /> : "Actualizar Usuario"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabla de usuarios */}
            <div className="table-container">
                {loading && usuarios.length === 0 ? (
                    <div className="loading-container"><Spinner /></div>
                ) : (
                    <table className="dashboard-table">
                        <thead>
                            <tr className="table-header">
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Correo</th>
                                <th>Teléfono</th>
                                <th>Calificación</th>
                                <th>Rol</th>
                                <th>Fundación</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuarios.map((u) => (
                                <tr className="table-row" key={u.id_usuario}>
                                    <td>{u.id_usuario}</td>
                                    <td>{u.nombre}</td>
                                    <td>{u.correo}</td>
                                    <td>{u.telefono || '-'}</td>
                                    <td>{u.calificacion || '-'}</td>
                                    <td>
                                        <span className={`role-badge role-${u.rol}`}>
                                            {u.rol === 'super_usuario' ? 'Super Usuario' :
                                             u.rol === 'administrador' ? 'Administrador' :
                                             'Adoptante'}
                                        </span>
                                    </td>
                                    <td>{u.fundacion_nombre || '-'}</td>
                                    <td className="actions-cell">
                                    <button
                                            onClick={() => setEditingUsuario(u)}
                                            className="btn-edit"
                                            disabled={loading || u.id_usuario === JSON.parse(localStorage.getItem('user'))?.id_usuario}
                                        >
                                            <EditIcon /> Editar
                                        </button>
                                        <button
                                            onClick={() => handleEliminarUsuario(u.id_usuario)}
                                            className="btn-delete"
                                            disabled={loading || u.id_usuario === JSON.parse(localStorage.getItem('user'))?.id_usuario}
                                        >
                                            <TrashIcon /> Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
