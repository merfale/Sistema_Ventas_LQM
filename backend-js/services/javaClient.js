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
  const response = await httpClient.get(`/api/categorias/${encodeURIComponent(id)}`);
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

async function actualizarCategoria(id, categoriaData) {
  const response = await httpClient.put(`/api/categorias/${encodeURIComponent(id)}`, categoriaData);
  return response.data;
}

async function eliminarCategoria(id) {
  await httpClient.delete(`/api/categorias/${encodeURIComponent(id)}`);
}

/**
 * Obtiene la lista completa de productos desde Spring Boot
 * @returns {Promise<Array>} Lista de productos
 */
async function getProductos(incluirInactivos = false) {
  const response = await httpClient.get('/api/productos', {
    params: incluirInactivos ? { incluirInactivos: true } : {}
  });
  return response.data;
}

/**
 * Obtiene un producto por su ID
 * @param {number|string} id 
 * @returns {Promise<Object>} Producto encontrado
 */
async function getProductoById(id) {
  const response = await httpClient.get(`/api/productos/${encodeURIComponent(id)}`);
  return response.data;
}

/**
 * Lista productos pertenecientes a una categoría específica
 * @param {number|string} categoriaId 
 * @returns {Promise<Array>} Lista de productos de la categoría
 */
async function getProductosByCategoria(categoriaId) {
  const response = await httpClient.get(`/api/productos/categoria/${encodeURIComponent(categoriaId)}`);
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
 * Actualiza un producto existente en Spring Boot
 * @param {number|string} id
 * @param {Object} productoData { nombre, precio, stockActual, categoria: { id } }
 * @returns {Promise<Object>} Producto actualizado
 */
async function actualizarProducto(id, productoData) {
  const response = await httpClient.put(`/api/productos/${encodeURIComponent(id)}`, productoData);
  return response.data;
}

async function eliminarProducto(id) {
  await httpClient.delete(`/api/productos/${encodeURIComponent(id)}`);
}

async function reactivarProducto(id) {
  const response = await httpClient.patch(`/api/productos/${encodeURIComponent(id)}/reactivar`);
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
  const response = await httpClient.get(`/api/ventas/${encodeURIComponent(id)}`);
  return response.data;
}

/**
 * Registra un ingreso de compra al almacén (actualiza stock, costo promedio y Kardex)
 * @param {Object} ingresoData { productoId, cantidadIngresada, precioCompra }
 * @returns {Promise<Object>} Resumen del ingreso registrado
 */
async function registrarIngreso(ingresoData) {
  const response = await httpClient.post('/api/ingresos', ingresoData);
  return response.data;
}

/**
 * Registra un ajuste manual de inventario (SOBRANTE, ROBO, MERMA)
 * @param {Object} ajusteData { productoId, cantidad, motivo }
 * @returns {Promise<Object>} Movimiento de ajuste registrado
 */
async function registrarAjuste(ajusteData) {
  const response = await httpClient.post('/api/ajustes-inventario', ajusteData);
  return response.data;
}

/**
 * Obtiene el reporte analítico del Kardex para un producto
 * @param {number|string} idProducto
 * @returns {Promise<Object>} Reporte Kardex
 */
async function getKardex(idProducto) {
  const response = await httpClient.get(`/api/kardex/${encodeURIComponent(idProducto)}`);
  return response.data;
}

/**
 * Gestión de Clientes
 */
async function getClientes() {
  const response = await httpClient.get('/api/clientes');
  return response.data;
}

async function getClienteById(id) {
  const response = await httpClient.get(`/api/clientes/${encodeURIComponent(id)}`);
  return response.data;
}

async function crearCliente(clienteData) {
  const response = await httpClient.post('/api/clientes', clienteData);
  return response.data;
}

async function actualizarCliente(id, clienteData) {
  const response = await httpClient.put(`/api/clientes/${encodeURIComponent(id)}`, clienteData);
  return response.data;
}

async function eliminarCliente(id) {
  await httpClient.delete(`/api/clientes/${encodeURIComponent(id)}`);
}

/**
 * Configuración general del negocio
 */
async function getConfiguracion() {
  const response = await httpClient.get('/api/configuracion');
  return response.data;
}

async function actualizarConfiguracion(configData) {
  const response = await httpClient.put('/api/configuracion', configData);
  return response.data;
}

module.exports = {
  httpClient,
  JAVA_BACKEND_URL,
  getHealth,
  getCategorias,
  getCategoriaById,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
  getProductos,
  getProductoById,
  getProductosByCategoria,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  reactivarProducto,
  crearVenta,
  getVentas,
  getVentaById,
  registrarIngreso,
  registrarAjuste,
  getKardex,
  getClientes,
  getClienteById,
  crearCliente,
  actualizarCliente,
  eliminarCliente,
  getConfiguracion,
  actualizarConfiguracion
};
