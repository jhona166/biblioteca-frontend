import axios from "axios";

const API_BASE = "http://localhost:8080";
const API_HISTORIAL = `${API_BASE}/api/historial`;

export const obtenerHistorialFachada = async (usuarioId, page = 0, size = 20) => {
  const resp = await axios.get(`${API_HISTORIAL}/usuario/${usuarioId}`, {
    params: { page, size },
  });
  return resp.data;
};

// (opcional pero recomendado) para guardar clicks desde cualquier parte
export const registrarClickHistorialFachada = async (payload) => {
  // payload = {usuarioId, fuente, recursoId?, titulo?, url?, year?}
  const resp = await axios.post(`${API_HISTORIAL}/click`, payload);
  return resp.data;
};



