import axios from "axios";

// === CONFIGURACIÓN GLOBAL ===
const API_URL = "http://localhost:5000"; // Usa SIEMPRE este puerto para el backend
function getToken() {
    return localStorage.getItem("token") || "";
}

// === AUTH ===
export const loginUser = async (correo, contrasena) => {
    const res = await axios.post(`${API_URL}/auth/login`, { correo, contrasena });
    return res.data;
};

export const registrarUsuario = async (usuario) => {
    const res = await axios.post(`${API_URL}/auth/register`, usuario);
    return res.data;
};

// === USUARIOS ===
export const getUsuarios = async () => {
    const res = await axios.get(`${API_URL}/usuarios`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
};

export const getUsuarioById = async (id) => {
    const res = await axios.get(`${API_URL}/usuarios/${id}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
};

export const createUsuario = async (usuario) => {
    const res = await axios.post(`${API_URL}/usuarios`, usuario, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
    });
    return res.data;
};

export const updateUsuario = async (id, usuario) => {
    const res = await axios.put(`${API_URL}/usuarios/${id}`, usuario, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
    });
    return res.data;
};

export const deleteUsuario = async (id) => {
    const res = await axios.delete(`${API_URL}/usuarios/${id}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
};

// === FUNDACIONES ===
export const getFundaciones = async () => {
    const res = await axios.get(`${API_URL}/fundaciones`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
};


export const updateFundacion = async (id, fundacion) => {
    const res = await axios.put(`${API_URL}/fundaciones/${id}`, fundacion, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
    });
    return res.data;
};

export const deleteFundacion = async (id) => {
    const res = await axios.delete(`${API_URL}/fundaciones/${id}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
};


export const updateMascota = async (id, mascota) => {
    const res = await axios.put(`${API_URL}/mascotas/${id}`, mascota, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
    });
    return res.data;
};

export const deleteMascota = async (id) => {
    const res = await axios.delete(`${API_URL}/mascotas/${id}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
};

export const createFundacion = async (fundacion, token) => {
    const res = await axios.post(`${API_URL}/fundaciones`, fundacion, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token || getToken()}`,
        },
    });
    return res.data;
};



// MASCOTAS
export const getMascotasByFundacion = async (idFundacion) => {
    const res = await axios.get(`${API_URL}/mascotas/fundacion/${idFundacion}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
};

export const createMascota = async (mascota, token) => {
    const res = await axios.post(`${API_URL}/mascotas`, mascota, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token || getToken()}`,
        },
    });
    return res.data;
};

// SOLICITUDES
export const getSolicitudesByFundacion = async (idFundacion) => {
    const res = await axios.get(`${API_URL}/solicitudes/fundacion/${idFundacion}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
    });
    return res.data;
};

export const updateSolicitudEstado = async (idSolicitud, estado, calificacion = null) => {
    const body = { estado };
    if (calificacion !== null) {
        body.calificacion = calificacion;
    }
    const res = await axios.put(`${API_URL}/solicitudes/${idSolicitud}/estado`, body, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
    });
    return res.data;
};
