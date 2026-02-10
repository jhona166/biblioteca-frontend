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

// Obtener recursos por materia
const obtenerRecursosPorMateria = async (materiaId) => {
  try {
    const response = await axios.get(`${API_BASE}/por-materia`, {
      params: { materiaId },
      timeout: 10000,
    });
    return response.data || [];
  } catch (e) {
    console.error("Error obteniendo recursos por materia:", e);
    return [];
  }
};

// Guardar un recurso (por ejemplo, desde OpenAlex)
const guardarRecurso = async (recurso) => {
  try {
    const response = await axios.post(API_BASE, null, {
      params: recurso,
      timeout: 10000,
    });
    return response.data;
  } catch (e) {
    // Lanzar un error normalizado para que el componente lo muestre
    const serverData = e?.response?.data;
    const message = serverData || e.message || "Network Error";
    const err = new Error(typeof message === "string" ? message : JSON.stringify(message));
    err.original = e;
    throw err;
  }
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

export const guardarRecursoFachada = async (recurso) => {
  return await guardarRecurso(recurso);
};
