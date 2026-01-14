import axios from "axios";

const URL_BASE = "http://localhost:8080/api/asignaturas";

// ================== FUNCIONES INTERNAS ================== //

const obtenerTodos = async () => {
  // GET http://localhost:8080/api/asignaturas
  const data = await axios.get(`${URL_BASE}`).then((r) => r.data);
  return data;
};

const obtenerPorId = async (id) => {
  // GET http://localhost:8080/api/asignaturas/1
  const data = await axios.get(`${URL_BASE}/${id}`).then((r) => r.data);
  return data;
};

const buscarPorNombre = async (nombre) => {
  // GET http://localhost:8080/api/asignaturas/por-nombre?nombre=materiales
  const data = await axios
    .get(`${URL_BASE}/por-nombre`, { params: { nombre } })
    .then((r) => r.data);
  return data;
};

const buscarPorCodigo = async (codigo) => {
  // GET http://localhost:8080/api/asignaturas/por-codigo/S1M01
  const data = await axios
    .get(`${URL_BASE}/por-codigo/${codigo}`)
    .then((r) => r.data);
  return data;
};

const insertar = async (body) => {
  // POST http://localhost:8080/api/asignaturas
  const data = await axios.post(`${URL_BASE}`, body).then((r) => r.data);
  return data;
};

const actualizar = async (id, body) => {
  // PUT http://localhost:8080/api/asignaturas/1
  const data = await axios.put(`${URL_BASE}/${id}`, body).then((r) => r.data);
  return data;
};

const eliminar = async (id) => {
  // DELETE http://localhost:8080/api/asignaturas/1
  const data = await axios.delete(`${URL_BASE}/${id}`).then((r) => r.data);
  return data;
};

// ================== FACHADAS EXPORTADAS ================== //

export const obtenerTodosFachada = async () => {
  return await obtenerTodos();
};

export const obtenerPorIdFachada = async (id) => {
  return await obtenerPorId(id);
};

export const buscarPorNombreFachada = async (nombre) => {
  return await buscarPorNombre(nombre);
};

export const buscarPorCodigoFachada = async (codigo) => {
  return await buscarPorCodigo(codigo);
};

export const insertarFachada = async (body) => {
  return await insertar(body);
};

export const actualizarFachada = async (id, body) => {
  return await actualizar(id, body);
};

export const eliminarFachada = async (id) => {
  return await eliminar(id);
};
