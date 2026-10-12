const axios = require('axios');

const JAVA_BACKEND_URL = process.env.JAVA_BACKEND_URL || 'http://localhost:8080';

// Cliente HTTP configurado para comunicarse con Spring Boot
const httpClient = axios.create({
  baseURL: JAVA_BACKEND_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

/**
 * PM-42: Funciones asíncronas (async/await) para consumir endpoints de Java usando HTTP.
 */

/**
 * Consulta el estado del backend Java (Home endpoint)
 * @returns {Promise<Object>} Información de estado del backend Spring Boot
 */
async function getHealth() {
  const response = await httpClient.get('/');
  return response.data;
}

/**
 * Obtiene la lista completa de categorías desde Spring Boot
 * @returns {Promise<Array>} Lista de categorías
 */
async function getCategorias() {
  const response = await httpClient.get('/api/categorias');
  return response.data;
}

/**
 * Obtiene una categoría por su identificador
 * @param {number|string} id 
 * @returns {Promise<Object>} Categoría encontrada
 */
async function getCategoriaById(id) {
  const response = await httpClient.get(`/api/categorias/${id}`);
  return response.data;
}

/**
 * Registra una nueva categoría en Spring Boot enviando un JSON
 * @param {Object} categoriaData { nombre: string }
 * @returns {Promise<Object>} Categoría creada con su ID generado
 */
async function crearCategoria(categoriaData) {
  const response = await httpClient.post('/api/categorias', categoriaData);
  return response.data;
}

/**
 * Obtiene la lista completa de productos desde Spring Boot
 * @returns {Promise<Array>} Lista de productos
 */
async function getProductos() {
  const response = await httpClient.get('/api/productos');
  return response.data;
}

/**
 * Obtiene un producto por su ID
 * @param {number|string} id 
 * @returns {Promise<Object>} Producto encontrado
 */
async function getProductoById(id) {
  const response = await httpClient.get(`/api/productos/${id}`);
  return response.data;
}

/**
 * Lista productos pertenecientes a una categoría específica
 * @param {number|string} categoriaId 
 * @returns {Promise<Array>} Lista de productos de la categoría
 */
async function getProductosByCategoria(categoriaId) {
  const response = await httpClient.get(`/api/productos/categoria/${categoriaId}`);
  return response.data;
}

/**
 * Crea un nuevo producto enviando un payload JSON hacia Spring Boot
 * @param {Object} productoData { nombre, precio, stockActual, categoria: { id } }
 * @returns {Promise<Object>} Producto creado
 */
async function crearProducto(productoData) {
  const response = await httpClient.post('/api/productos', productoData);
  return response.data;
}

/**
 * Registra una venta atómica enviando cabecera y detalles en JSON a Spring Boot
 * @param {Object} ventaData { cliente, fecha, detalles: [{ productoId, cantidad, precioUnitario }] }
 * @returns {Promise<Object>} Venta procesada y registrada
 */
async function crearVenta(ventaData) {
  const response = await httpClient.post('/api/ventas', ventaData);
  return response.data;
}

/**
 * Obtiene el historial de ventas registradas
 * @returns {Promise<Array>} Lista de ventas
 */
async function getVentas() {
  const response = await httpClient.get('/api/ventas');
  return response.data;
}

/**
 * Obtiene el detalle de una venta por su ID
 * @param {number|string} id 
 * @returns {Promise<Object>} Datos y detalles de la venta
 */
async function getVentaById(id) {
  const response = await httpClient.get(`/api/ventas/${id}`);
  return response.data;
}

module.exports = {
  httpClient,
  JAVA_BACKEND_URL,
  getHealth,
  getCategorias,
  getCategoriaById,
  crearCategoria,
  getProductos,
  getProductoById,
  getProductosByCategoria,
  crearProducto,
  crearVenta,
  getVentas,
  getVentaById
};
