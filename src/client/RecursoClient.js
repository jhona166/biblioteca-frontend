// src/client/RecursoClient.js
import axios from "axios";

const API_BASE = "http://localhost:8080/api/recursos";

// 🔎 Búsqueda general de recursos
const buscarRecursos = async (params = {}) => {
  const { query, categoria, tipo, nivel, anio } = params;

  const response = await axios.get(API_BASE, {
    params: {
      query: query || "",
      categoria: categoria || "",
      tipo: tipo || "",
      nivel: nivel || "",
      anio: anio || "",
    },
  });

  return response.data;
};

// Recomendados para un usuario (por ahora puedes probar con userId fijo)
const obtenerRecomendados = async (usuarioId) => {
  const response = await axios.get(`${API_BASE}/recomendados`, {
    params: { usuarioId },
  });
  return response.data;
};

//  Últimos recursos agregados
const obtenerRecientes = async () => {
  const response = await axios.get(`${API_BASE}/ultimos`);
  return response.data;
};

// ================== FACHADAS ================== //

export const buscarRecursosFachada = async (params) => {
  return await buscarRecursos(params);
};

export const obtenerRecomendadosFachada = async (usuarioId) => {
  return await obtenerRecomendados(usuarioId);
};

export const obtenerRecientesFachada = async () => {
  return await obtenerRecientes();
};
