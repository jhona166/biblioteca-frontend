import axios from 'axios';

const URL_BASE = 'http://localhost:8080/api/usuarios';

// ================== FUNCIONES INTERNAS ================== //

const obtenerPorId = async (id) => {
    // http://localhost:8080/api/usuarios/1
    const data = await axios
        .get(`${URL_BASE}/${id}`)
        .then(r => r.data);
    console.log(data);
    return data;
};

const insertar = async (body) => {
    const data = await axios
        .post(`${URL_BASE}`, body)
        .then(r => r.data);
    return data;
};

const actualizar = async (id, body) => {
    const data = await axios
        .put(`${URL_BASE}/${id}`, body)
        .then(r => r.data);
    return data;
};

const eliminar = async (id) => {
    const data = await axios
        .delete(`${URL_BASE}/${id}`)
        .then(r => r.data);
    return data;
};

// ================== FACHADAS EXPORTADAS ================== //

export const obtenerPorIdFachada = async (id) => {
    return await obtenerPorId(id);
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
