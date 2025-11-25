import { useEffect, useState, useCallback } from "react";
import { getMascotasByFundacion, createMascota, updateMascota, deleteMascota } from "../../services/api.js";
import "./FundacionDashboard.css";

// --- Iconos SVG para una UI más limpia ---
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>;
const PetIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 20.72a2 2 0 0 1-2.5 0L6 16.52a2 2 0 0 1-1-1.73V8.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6.29a2 2 0 0 1-1 1.73l-6 3.44Z"/><path d="M8 14v-2"/><path d="M16 14v-2"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/><path d="M12 3a2.4 2.4 0 0 0-1 4.25"/><path d="M12 3a2.4 2.4 0 0 1 1 4.25"/></svg>;
const Spinner = () => <div className="spinner"></div>;


// --- Componente: Tarjeta de Mascota ---
const MascotaCard = ({ mascota, onEdit, onDelete, loading }) => (
    <div className="mascota-card">
        <div className="card-image-container">
            <img src={mascota.foto || 'https://via.placeholder.com/300'} alt={mascota.nombre} className="card-image" />
            <span className={`status status-${mascota.estado}`}>{mascota.estado}</span>
        </div>
        <div className="card-content">
            <h3 className="card-title">{mascota.nombre}</h3>
            <p className="card-details">{mascota.especie} • {mascota.edad ? `${mascota.edad} años` : 'Edad desconocida'}</p>
            <p className="card-health-status">{mascota.estado_salud || 'Salud no especificada.'}</p>
        </div>
        <div className="card-actions">
            <button onClick={() => onEdit(mascota)} className="btn-icon btn-edit" disabled={loading}>
                <EditIcon /> Editar
            </button>
            <button onClick={() => onDelete(mascota.id_mascota)} className="btn-icon btn-delete" disabled={loading}>
                <TrashIcon /> Eliminar
            </button>
        </div>
    </div>
);

// --- Componente: Modal del Formulario ---
const MascotaFormModal = ({ show, onClose, onSubmit, loading, mascotaEdit }) => {
    const [nuevaMascota, setNuevaMascota] = useState({
        nombre: "", especie: "perro", edad: "", estado: "disponible", estado_salud: "", file: null
    });

    useEffect(() => {
        if (mascotaEdit) {
            setNuevaMascota({
                nombre: mascotaEdit.nombre || "",
                especie: mascotaEdit.especie || "perro",
                edad: mascotaEdit.edad || "",
                estado: mascotaEdit.estado || "disponible",
                estado_salud: mascotaEdit.estado_salud || "",
                file: null
            });
        } else {
            setNuevaMascota({ nombre: "", especie: "perro", edad: "", estado: "disponible", estado_salud: "", file: null });
        }
    }, [mascotaEdit]);

    const handleChange = (e) => {
        const { name, value, type, files } = e.target;
        setNuevaMascota(prev => ({ ...prev, [name]: type === 'file' ? files[0] : value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(nuevaMascota, mascotaEdit);
        if (!mascotaEdit) {
            setNuevaMascota({ nombre: "", especie: "perro", edad: "", estado: "disponible", estado_salud: "", file: null });
        }
    };

    if (!show) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{mascotaEdit ? "Editar Mascota" : "Registrar Nueva Mascota"}</h2>
                    <button onClick={onClose} className="btn-close-modal">×</button>
                </div>
                <form onSubmit={handleSubmit} className="modal-form">
                    <div className="form-grid">
                        <input name="nombre" type="text" placeholder="Nombre de la mascota" value={nuevaMascota.nombre} onChange={handleChange} required />
                        <input name="edad" type="number" placeholder="Edad (años)" value={nuevaMascota.edad} onChange={handleChange} />
                    </div>
                    <div className="form-grid">
                        <select name="especie" value={nuevaMascota.especie} onChange={handleChange}>
                            <option value="perro">Perro</option>
                            <option value="gato">Gato</option>
                            <option value="otro">Otro</option>
                        </select>
                        <select name="estado" value={nuevaMascota.estado} onChange={handleChange}>
                            <option value="disponible">Disponible</option>
                            <option value="adoptada">Adoptada</option>
                        </select>
                    </div>
                    <textarea name="estado_salud" placeholder="Describe brevemente su estado de salud..." value={nuevaMascota.estado_salud} onChange={handleChange} />
                    <label htmlFor="file-upload" className="custom-file-upload">
                        {nuevaMascota.file ? `Archivo: ${nuevaMascota.file.name}` : 'Seleccionar Foto (opcional)'}
                    </label>
                    <input id="file-upload" name="file" type="file" accept="image/*" onChange={handleChange} />
                    <div className="modal-actions">
                        <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? <Spinner /> : (mascotaEdit ? "Actualizar Mascota" : "Guardar Mascota")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- Componente: Estado Vacío ---
const EmptyState = ({ onAdd }) => (
    <div className="empty-state">
        <PetIcon />
        <h2>Aún no hay mascotas registradas</h2>
        <p>Parece que todo está tranquilo por aquí. ¡Añade tu primera mascota para empezar!</p>
        <button onClick={onAdd} className="btn-primary">
            <PlusIcon /> Añadir Mascota
        </button>
    </div>
);


// --- COMPONENTE PRINCIPAL DEL DASHBOARD ---
export default function FundacionDashboard() {
    const [mascotas, setMascotas] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState('');
    const [mascotaEdit, setMascotaEdit] = useState(null);

    const usuario = JSON.parse(localStorage.getItem("usuario"));
    const token = localStorage.getItem("token");

    // LÓGICA (Sin cambios)
    const showNotification = (message) => {
        setNotification(message);
        setTimeout(() => setNotification(''), 3000);
    };

    const fetchMascotas = useCallback(async () => {
        if (!usuario?.id_fundacion) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getMascotasByFundacion(usuario.id_fundacion);
            setMascotas(data);
        } catch (err) {
            console.error(err);
            setError("No se pudieron cargar las mascotas.");
        } finally {
            setLoading(false);
        }
    }, [usuario?.id_fundacion]);

    useEffect(() => {
        fetchMascotas();
    }, [fetchMascotas]);

    const handleUploadImage = async (file) => {
        if (!file) return "";
        if (!file.type.startsWith("image/")) {
            showNotification("Error: El archivo no es una imagen válida");
            return "";
        }
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "mascotas_preset");
        formData.append("folder", `fundacion_${usuario.id_fundacion}`);
        formData.append("api_key", import.meta.env.VITE_CLOUDINARY_API_KEY);
        try {
            const res = await fetch(`https://api.cloudinary.com/v1_1/${import.meta.env.VITE_CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body: formData });
            const data = await res.json();
            if (data.error) throw new Error(data.error.message);
            return data.secure_url;
        } catch (err) {
            console.error("Error subiendo imagen a Cloudinary", err);
            showNotification("Error al subir la imagen.");
            return "";
        }
    };
    
    const handleCrearMascota = async (nuevaMascotaData, mascotaEdit) => {
        if (!nuevaMascotaData.nombre || !nuevaMascotaData.especie) return showNotification("Nombre y especie son obligatorios");
        if (!usuario?.id_fundacion) return showNotification("Usuario no tiene fundación asignada");

        setLoading(true);
        try {
            let fotoUrl = mascotaEdit?.foto || "";
            if (nuevaMascotaData.file) {
                fotoUrl = await handleUploadImage(nuevaMascotaData.file);
            }

            if (mascotaEdit) {
                // Actualizar mascota existente
                await updateMascota(mascotaEdit.id_mascota, {
                    nombre: nuevaMascotaData.nombre,
                    especie: nuevaMascotaData.especie,
                    edad: nuevaMascotaData.edad || null,
                    estado: nuevaMascotaData.estado.toLowerCase(),
                    estado_salud: nuevaMascotaData.estado_salud,
                    foto: fotoUrl
                });
                showNotification("Mascota actualizada correctamente");
            } else {
                // Crear nueva mascota
                await createMascota({
                    nombre: nuevaMascotaData.nombre,
                    especie: nuevaMascotaData.especie,
                    edad: nuevaMascotaData.edad || null,
                    estado: nuevaMascotaData.estado.toLowerCase(),
                    estado_salud: nuevaMascotaData.estado_salud,
                    foto: fotoUrl,
                    id_fundacion: usuario.id_fundacion
                }, token);
                showNotification("Mascota registrada correctamente");
            }

            setShowForm(false);
            setMascotaEdit(null);
            fetchMascotas();
        } catch (err) {
            console.error(err);
            showNotification(mascotaEdit ? "Error al actualizar la mascota" : "Error al registrar la mascota");
        } finally {
            setLoading(false);
        }
    };

    const handleEditarMascota = (mascota) => {
        setMascotaEdit(mascota);
        setShowForm(true);
    };

    const handleEliminarMascota = async (idMascota) => {
        if (!window.confirm("¿Estás seguro de que quieres eliminar esta mascota? Esta acción no se puede deshacer.")) return;

        setLoading(true);
        try {
            await deleteMascota(idMascota, token);
            showNotification("Mascota eliminada correctamente");
            fetchMascotas();
        } catch (err) {
            console.error(err);
            showNotification("Error al eliminar la mascota");
        } finally {
            setLoading(false);
        }
    };
    
    const renderContent = () => {
        if (loading && mascotas.length === 0) return <div className="loading-container"><Spinner /></div>;
        if (error) return <p className="error-message">{error}</p>;
        if (mascotas.length === 0) return <EmptyState onAdd={() => setShowForm(true)} />;
        
        return (
            <div className="mascotas-grid">
                {mascotas.map((m) => (
                    <MascotaCard key={m.id_mascota} mascota={m} onEdit={handleEditarMascota} onDelete={handleEliminarMascota} loading={loading} />
                ))}
            </div>
        );
    };

    return (
        <div className="fundacion-dashboard">
            {notification && <div className="notification">{notification}</div>}

            <header className="dashboard-header">
                <div>
                    <h1>Panel de Gestión</h1>
                    <p>Administra las mascotas de la fundación {usuario?.nombre}</p>
                </div>
                <button onClick={() => setShowForm(true)} className="btn-primary" disabled={loading}>
                    <PlusIcon /> Agregar Mascota
                </button>
            </header>
            
            <MascotaFormModal
                show={showForm}
                onClose={() => {
                    setShowForm(false);
                    setMascotaEdit(null);
                }}
                onSubmit={handleCrearMascota}
                loading={loading}
                mascotaEdit={mascotaEdit}
            />

            <main className="dashboard-content">
                {renderContent()}
            </main>
        </div>
    );
}