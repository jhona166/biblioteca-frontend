import axios from "axios";

const URL_BASE = "http://localhost:8080/api/asignaturas";

// ================== HELPERS ================== //
export const normalizarDescripcion = (descripcion) => {
  if (descripcion == null) return "";

  if (Array.isArray(descripcion)) {
    return descripcion
      .map((x) => (x == null ? "" : String(x)).trim())
      .filter(Boolean);
  }

  if (typeof descripcion === "object") {
    if (Array.isArray(descripcion.items)) return normalizarDescripcion(descripcion.items);
    return JSON.stringify(descripcion);
  }

  let s = String(descripcion).trim();
  if (!s || s === "{}") return "";

  // PostgreSQL array en texto: {"a","b"}
  if (s.startsWith("{") && s.endsWith("}")) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return "";

    const parts = inner
      .split('","')
      .map((p) => p.replace(/^"|"$/g, "").trim())
      .filter(Boolean);

    if (parts.length) return parts;
    return s;
  }

  // JSON
  if ((s.startsWith("[") && s.endsWith("]")) || (s.startsWith("{") && s.endsWith("}"))) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) return normalizarDescripcion(parsed);
      if (typeof parsed === "string") return parsed.trim();
      return JSON.stringify(parsed);
    } catch {}
  }

  if (s.includes("\n")) {
    const arr = s.split("\n").map((x) => x.trim()).filter(Boolean);
    return arr.length ? arr : s;
  }

  return s;
};

const normalizarSubject = (subj) => {
  if (!subj) return subj;
  return {
    ...subj,
    // si llega temario como string/pg-array, lo volvemos array
    temario: Array.isArray(subj.temario) ? subj.temario : normalizarDescripcion(subj.temario),
  };
};

// ================== CRUD NORMAL ================== //
const obtenerTodos = async () => (await axios.get(URL_BASE)).data;
const obtenerPorId = async (id) => (await axios.get(`${URL_BASE}/${id}`)).data;

const buscarPorNombre = async (nombre) =>
  (await axios.get(`${URL_BASE}/por-nombre`, { params: { nombre } })).data;

const buscarPorCodigo = async (codigo) =>
  (await axios.get(`${URL_BASE}/por-codigo/${codigo}`)).data;

const insertar = async (body) => (await axios.post(URL_BASE, body)).data;
const actualizar = async (id, body) => (await axios.put(`${URL_BASE}/${id}`, body)).data;
const eliminar = async (id) => (await axios.delete(`${URL_BASE}/${id}`)).data;

// ================== FACHADAS EXPORTADAS ================== //
export const obtenerTodosFachada = async () => await obtenerTodos();
export const obtenerPorIdFachada = async (id) => await obtenerPorId(id);
export const buscarPorNombreFachada = async (nombre) => await buscarPorNombre(nombre);
export const buscarPorCodigoFachada = async (codigo) => await buscarPorCodigo(codigo);
export const insertarFachada = async (body) => await insertar(body);
export const actualizarFachada = async (id, body) => await actualizar(id, body);
export const eliminarFachada = async (id) => await eliminar(id);

// ================== ✅ CON TEMAS ================== //
export const obtenerTodosConTemasFachada = async () => {
  const { data } = await axios.get(URL_BASE, { params: { temas: true } });
  return Array.isArray(data) ? data.map(normalizarSubject) : data;
};

export const obtenerPorIdConTemasFachada = async (id) => {
  const { data } = await axios.get(`${URL_BASE}/${id}`, { params: { temas: true } });
  return normalizarSubject(data);
};