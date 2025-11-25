import { useEffect, useState } from "react";
import {
    getFundaciones,
    createFundacion,
    updateFundacion,
    deleteFundacion,
} from "../../services/api.js";
import "./FundacionesDashboard.css";

// --- Iconos SVG ---
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;
const Spinner = () => <div className="spinner"></div>;

export default function FundacionesDashboard() {
    const [fundaciones, setFundaciones] = useState([]);
    const [nuevaFundacion, setNuevaFundacion] = useState({ nombre: "", direccion: "", telefono: "", correo: "" });
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingFundacion, setEditingFundacion] = useState(null);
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
            const fData = await getFundaciones(token);
            setFundaciones(fData);
        } catch (error) {
            console.error("Error cargando datos:", error);
            showNotification("Error al cargar los datos");
        } finally {
            setLoading(false);
        }
    };

    const handleCrearFundacion = async (e) => {
        e.preventDefault();
        if (!nuevaFundacion.nombre) return showNotification("Nombre requerido");

        setLoading(true);
        try {
            await createFundacion(nuevaFundacion, token);
            showNotification("Fundación creada con éxito");
            setNuevaFundacion({ nombre: "", direccion: "", telefono: "", correo: "" });
            setShowCreateForm(false);
            fetchData();
        } catch (error) {
            console.error("Error creando fundación:", error);
            showNotification("Error al crear la fundación");
        } finally {
            setLoading(false);
        }
    };

    const handleEditarFundacion = async (e) => {
        e.preventDefault();
        if (!editingFundacion.nombre) return showNotification("Nombre requerido");

        setLoading(true);
        try {
            await updateFundacion(editingFundacion.id_fundacion, editingFundacion);
            showNotification("Fundación actualizada con éxito");
            setEditingFundacion(null);
            fetchData();
        } catch (error) {
            console.error("Error actualizando fundación:", error);
            showNotification("Error al actualizar la fundación");
        } finally {
            setLoading(false);
        }
    };

    const handleEliminarFundacion = async (id) => {
        if (!window.confirm("¿Estás seguro de que quieres eliminar esta fundación? Esta acción no se puede deshacer.")) return;

        setLoading(true);
        try {
            await deleteFundacion(id);
            showNotification("Fundación eliminada con éxito");
            fetchData();
        } catch (error) {
            console.error("Error eliminando fundación:", error);
            showNotification("Error al eliminar la fundación");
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
                    <h1>Gestión de Fundaciones</h1>
                    <p>Gestiona las fundaciones</p>
                </div>
                <button onClick={() => setShowCreateForm(true)} className="btn-primary" disabled={loading}>
                    <PlusIcon /> Crear Fundación
                </button>
            </header>

            {/* Modal para crear fundación */}
            {showCreateForm && (
                <div className="modal-overlay" onClick={() => setShowCreateForm(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Crear Nueva Fundación</h2>
                            <button onClick={() => setShowCreateForm(false)} className="btn-close-modal">×</button>
                        </div>
                        <form onSubmit={handleCrearFundacion} className="modal-form">
                            <div className="form-grid">
                                <input
                                    type="text"
                                    placeholder="Nombre de la fundación"
                                    value={nuevaFundacion.nombre}
                                    onChange={(e) => setNuevaFundacion({ ...nuevaFundacion, nombre: e.target.value })}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Dirección"
                                    value={nuevaFundacion.direccion}
                                    onChange={(e) => setNuevaFundacion({ ...nuevaFundacion, direccion: e.target.value })}
                                />
                            </div>
                            <div className="form-grid">
                                <input
                                    type="text"
                                    placeholder="Teléfono"
                                    value={nuevaFundacion.telefono}
                                    onChange={(e) => setNuevaFundacion({ ...nuevaFundacion, telefono: e.target.value })}
                                />
                                <input
                                    type="email"
                                    placeholder="Correo electrónico"
                                    value={nuevaFundacion.correo}
                                    onChange={(e) => setNuevaFundacion({ ...nuevaFundacion, correo: e.target.value })}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowCreateForm(false)} className="btn-secondary">Cancelar</button>
                                <button type="submit" className="btn-primary" disabled={loading}>
                                    {loading ? <Spinner /> : "Crear Fundación"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal para editar fundación */}
            {editingFundacion && (
                <div className="modal-overlay" onClick={() => setEditingFundacion(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Editar Fundación</h2>
                            <button onClick={() => setEditingFundacion(null)} className="btn-close-modal">×</button>
                        </div>
                        <form onSubmit={handleEditarFundacion} className="modal-form">
                            <div className="form-grid">
                                <input
                                    type="text"
                                    placeholder="Nombre de la fundación"
                                    value={editingFundacion.nombre}
                                    onChange={(e) => setEditingFundacion({ ...editingFundacion, nombre: e.target.value })}
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Dirección"
                                    value={editingFundacion.direccion}
                                    onChange={(e) => setEditingFundacion({ ...editingFundacion, direccion: e.target.value })}
                                />
                            </div>
                            <div className="form-grid">
                                <input
                                    type="text"
                                    placeholder="Teléfono"
                                    value={editingFundacion.telefono}
                                    onChange={(e) => setEditingFundacion({ ...editingFundacion, telefono: e.target.value })}
                                />
                                <input
                                    type="email"
                                    placeholder="Correo electrónico"
                                    value={editingFundacion.correo}
                                    onChange={(e) => setEditingFundacion({ ...editingFundacion, correo: e.target.value })}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setEditingFundacion(null)} className="btn-secondary">Cancelar</button>
                                <button type="submit" className="btn-primary" disabled={loading}>
                                    {loading ? <Spinner /> : "Actualizar Fundación"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabla de fundaciones */}
            <div className="table-container">
                {loading && fundaciones.length === 0 ? (
                    <div className="loading-container"><Spinner /></div>
                ) : (
                    <table className="dashboard-table">
                        <thead>
                            <tr className="table-header">
                                <th>ID</th>
                                <th>Nombre</th>
                                <th>Dirección</th>
                                <th>Teléfono</th>
                                <th>Correo</th>
                                <th>Administrador</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {fundaciones.map((f, index) => (
                                <tr className="table-row" key={`fundacion-${f.id_fundacion}-${index}`}>
                                    <td>{f.id_fundacion}</td>
                                    <td>{f.nombre}</td>
                                    <td>{f.direccion || '-'}</td>
                                    <td>{f.telefono || '-'}</td>
                                    <td>{f.correo || '-'}</td>
                                    <td>
                                        {f.admin_nombre ? (
                                            <div className="admin-info">
                                                <strong>{f.admin_nombre}</strong>
                                                <br />
                                                <small>{f.admin_correo}</small>
                                            </div>
                                        ) : (
                                            '-'
                                        )}
                                    </td>
                                    <td className="actions-cell">
                                        <button
                                            onClick={() => setEditingFundacion(f)}
                                            className="btn-edit"
                                            disabled={loading}
                                        >
                                            <EditIcon /> Editar
                                        </button>
                                        <button
                                            onClick={() => handleEliminarFundacion(f.id_fundacion)}
                                            className="btn-delete"
                                            disabled={loading}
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
