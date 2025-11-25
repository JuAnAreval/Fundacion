import { useEffect, useState, useCallback } from "react";
import { getSolicitudesByFundacion, updateSolicitudEstado } from "../../services/api.js";
import "./Solicitudes.css";

// --- Icono para Ver Requisitos ---
const EyeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;

// --- Icono de Estrella (Modificado) ---
const StarIcon = ({ filled }) => (
    /* --- CAMBIO VISUAL ---
     * Se eliminaron width="16" y height="16" para que el tamaño
     * se controle mediante CSS (font-size en el botón padre).
    --- */
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={filled ? "gold" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '1em', height: '1em' }}>
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
);

// --- Iconos SVG para una UI más limpia ---
const XIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const Spinner = () => <div className="spinner"></div>;

// --- Componente: Estado Vacío ---
const EmptyState = () => (
    <div className="empty-state">
        <ClockIcon />
        <h2>No hay solicitudes pendientes</h2>
        <p>Las solicitudes de adopción aparecerán aquí cuando los usuarios soliciten mascotas de tu fundación.</p>
    </div>
);

// --- Iconos para Requisitos ---
const MapPinIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
const BriefcaseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>;
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>;
const BuildingIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><rect x="9" y="6" width="6" height="4"/><rect x="9" y="12" width="6" height="4"/><line x1="9" y1="18" x2="15" y2="18"/></svg>;
const BabyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>;
const PawIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 9.5c-.828 0-1.5.672-1.5 1.5s.672 1.5 1.5 1.5 1.5-.672 1.5-1.5-.672-1.5-1.5-1.5z"/><path d="M9.5 4.5c-.828 0-1.5.672-1.5 1.5s.672 1.5 1.5 1.5 1.5-.672 1.5-1.5-.672-1.5-1.5-1.5z"/><path d="M14.5 9.5c-.828 0-1.5.672-1.5 1.5s.672 1.5 1.5 1.5 1.5-.672 1.5-1.5-.672-1.5-1.5-1.5z"/><path d="M19.5 14.5c-.828 0-1.5.672-1.5 1.5s.672 1.5 1.5 1.5 1.5-.672 1.5-1.5-.672-1.5-1.5-1.5z"/><path d="M12 2l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/></svg>;
const TreeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3 7h6l-5 4 2 7-6-4-6 4 2-7-5-4h6z"/></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
const DollarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;

// --- Componente: Modal de Requisitos (Mejorado con Iconos y Colores) ---
const RequisitosModal = ({ solicitud, onClose }) => {
    const requisitos = [
        { label: 'Calificación Actual', value: solicitud.usuario_calificacion ? `${solicitud.usuario_calificacion} ⭐` : 'Sin calificar', icon: <StarIcon filled={true} />, color: '#fbbf24' },
        { label: 'Ciudad', value: solicitud.ciudad, icon: <MapPinIcon />, color: '#63b3ed' },
        { label: 'Dirección', value: solicitud.direccion, icon: <HomeIcon />, color: '#68d391' },
        { label: 'Ocupación', value: solicitud.ocupacion, icon: <BriefcaseIcon />, color: '#f6ad55' },
        { label: 'Propiedad de Vivienda', value: solicitud.vivienda_propiedad, icon: <HomeIcon />, color: '#fc8181' },
        { label: 'Tipo de Vivienda', value: solicitud.tipo_vivienda, icon: <BuildingIcon />, color: '#9f7aea' },
        { label: 'Tiene Niños', value: solicitud.tiene_ninos ? 'Sí' : 'No', icon: <BabyIcon />, color: '#fbb6ce' },
        { label: 'Tiene Mascotas', value: solicitud.tiene_mascotas ? 'Sí' : 'No', icon: <PawIcon />, color: '#a0aec0' },
        { label: 'Espacio Exterior', value: solicitud.espacio_exterior ? 'Sí' : 'No', icon: <TreeIcon />, color: '#48bb78' },
        { label: 'Tiempo Libre', value: solicitud.tiempo_libre, icon: <ClockIcon />, color: '#ed8936' },
        { label: 'Referencias', value: solicitud.referencias, icon: <UsersIcon />, color: '#4299e1' },
        { label: 'Aceptó Términos', value: solicitud.acepto_terminos ? 'Sí' : 'No', icon: <CheckIcon />, color: '#38a169' },
    ];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content requisitos-modal" onClick={(e) => e.stopPropagation()}>
                <button onClick={onClose} className="modal-close-btn">×</button>
                <h2>📋 Requisitos de {solicitud.usuario_nombre}</h2>
                <div className="requisitos-grid">
                    {requisitos.map((req, index) => (
                        <div key={index} className="requisito-item" style={{ borderLeft: `4px solid ${req.color}` }}>
                            <div className="requisito-header">
                                <span className="requisito-icon" style={{ color: req.color }}>{req.icon}</span>
                                <span className="requisito-label">{req.label}</span>
                            </div>
                            <span className="requisito-value">{req.value || 'No especificado'}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

// --- Componente: Modal de Calificación ---
const CalificacionModal = ({ solicitud, onConfirm, onClose }) => {
    const [calificacion, setCalificacion] = useState(5);

    const handleSubmit = () => {
        onConfirm(calificacion);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <h2>Calificar Adoptante</h2>
                <p>Califica a {solicitud.usuario_nombre} por su solicitud de adopción de {solicitud.mascota_nombre}:</p>
                <div className="stars-container">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            className="star-button"
                            onClick={() => setCalificacion(star)}
                        >
                            <StarIcon filled={star <= calificacion} />
                        </button>
                    ))}
                </div>
                <p>Calificación seleccionada: {calificacion} estrella{calificacion !== 1 ? 's' : ''}</p>
                <div className="modal-buttons">
                    <button onClick={onClose} className="btn-cancel">Cancelar</button>
                    <button onClick={handleSubmit} className="btn-confirm">Confirmar Aprobación</button>
                </div>
            </div>
        </div>
    );
};

// --- Componente: Fila de Solicitud ---
const SolicitudRow = ({ solicitud, onApprove, onReject, onViewRequisitos, loading }) => {

    return (
        <tr>
            <td>
                <div className="user-info">
                    <div className="user-details">
                        <h4>{solicitud.usuario_nombre}</h4>
                        <p>{solicitud.usuario_correo}</p>
                    </div>
                </div>
            </td>
            <td>
                <div className="pet-info">
                    <img
                        src={solicitud.mascota_foto || 'https://via.placeholder.com/50'}
                        alt={solicitud.mascota_nombre}
                        className="pet-image"
                    />
                    <div className="pet-details">
                        <h4>{solicitud.mascota_nombre}</h4>
                        <p>{solicitud.mascota_especie} • {solicitud.mascota_edad ? `${solicitud.mascota_edad} años` : 'Edad desconocida'}</p>
                    </div>
                </div>
            </td>
            <td>ID: {solicitud.id_solicitud}</td>
            <td>
                <span className={`status-badge status-${solicitud.estado}`}>
                    {solicitud.estado}
                </span>
            </td>
            <td>
                <button
                    onClick={() => onViewRequisitos(solicitud)}
                    className="btn-view-requisitos"
                >
                    <EyeIcon /> Ver Requisitos
                </button>
            </td>
            <td className="actions-column">
                {solicitud.estado === 'pendiente' && (
                    <>
                        <button
                            onClick={() => onApprove(solicitud.id_solicitud)}
                            className="btn-approve"
                            disabled={loading}
                        >
                            {loading ? <Spinner /> : <><CheckIcon /> Aprobar</>}
                        </button>
                        <button
                            onClick={() => onReject(solicitud.id_solicitud)}
                            className="btn-reject"
                            disabled={loading}
                        >
                            {loading ? <Spinner /> : <><XIcon /> Rechazar</>}
                        </button>
                    </>
                )}
            </td>
        </tr>
    );
};

// --- COMPONENTE PRINCIPAL DEL DASHBOARD ---
export default function Solicitudes() {
    const [solicitudes, setSolicitudes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState('');
    const [modalRequisitos, setModalRequisitos] = useState(null);
    const [modalCalificacion, setModalCalificacion] = useState(null);

    const usuario = JSON.parse(localStorage.getItem("usuario"));

    // LÓGICA
    const showNotification = (message) => {
        setNotification(message);
        setTimeout(() => setNotification(''), 3000);
    };

    const fetchSolicitudes = useCallback(async () => {
        if (!usuario?.id_fundacion) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getSolicitudesByFundacion(usuario.id_fundacion);
            setSolicitudes(data);
        } catch (err) {
            console.error(err);
            setError("No se pudieron cargar las solicitudes.");
        } finally {
            setLoading(false);
        }
    }, [usuario?.id_fundacion]);

    useEffect(() => {
        fetchSolicitudes();
    }, [fetchSolicitudes]);

    const handleApprove = async (idSolicitud) => {
        const solicitud = solicitudes.find(s => s.id_solicitud === idSolicitud);
        setModalCalificacion(solicitud);
    };

    const confirmApprove = async (calificacion) => {
        setLoading(true);
        try {
            await updateSolicitudEstado(modalCalificacion.id_solicitud, 'aprobada', calificacion);
            showNotification("Solicitud aprobada correctamente");
            setModalCalificacion(null);
            fetchSolicitudes();
        } catch (err) {
            console.error(err);
            showNotification("Error al aprobar la solicitud");
        } finally {
            setLoading(false);
        }
    };

    const handleViewRequisitos = (solicitud) => {
        setModalRequisitos(solicitud);
    };

    const handleReject = async (idSolicitud) => {
        if (!window.confirm("¿Estás seguro de que quieres rechazar esta solicitud?")) return;

        setLoading(true);
        try {
            await updateSolicitudEstado(idSolicitud, 'rechazada');
            showNotification("Solicitud rechazada correctamente");
            fetchSolicitudes();
        } catch (err) {
            console.error(err);
            showNotification("Error al rechazar la solicitud");
        } finally {
            setLoading(false);
        }
    };

    const renderContent = () => {
        if (loading && solicitudes.length === 0) return <div className="loading-container"><Spinner /></div>;
        if (error) return <p className="error-message">{error}</p>;
        if (solicitudes.length === 0) return <EmptyState />;

        return (
            <div className="solicitudes-table-container">
                <table className="solicitudes-table">
                    <thead>
                        <tr>
                            <th>Solicitante</th>
                            <th>Mascota</th>
                            <th>ID Solicitud</th>
                            <th>Estado</th>
                            <th>Requisitos</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {solicitudes.map((solicitud) => (
                            <SolicitudRow
                                key={solicitud.id_solicitud}
                                solicitud={solicitud}
                                onApprove={handleApprove}
                                onReject={handleReject}
                                onViewRequisitos={handleViewRequisitos}
                                loading={loading}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="solicitudes-dashboard">
            {notification && <div className="notification">{notification}</div>}

            <header className="dashboard-header">
                <div>
                    <h1>Solicitudes de Adopción</h1>
                    <p>Gestiona las solicitudes de adopción para {usuario?.nombre}</p>
                </div>
            </header>

            <main className="dashboard-content">
                {renderContent()}
            </main>

            {modalRequisitos && (
                <RequisitosModal
                    solicitud={modalRequisitos}
                    onClose={() => setModalRequisitos(null)}
                />
            )}

            {modalCalificacion && (
                <CalificacionModal
                    solicitud={modalCalificacion}
                    onConfirm={confirmApprove}
                    onClose={() => setModalCalificacion(null)}
                />
            )}
        </div>
    );
}