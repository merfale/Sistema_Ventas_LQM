const express = require('express');
const path = require('path');
const axios = require('axios');
const javaClient = require('./services/javaClient');

const app = express();
const PORT = process.env.PORT || 3000;
const JAVA_BACKEND_URL = javaClient.JAVA_BACKEND_URL;

// Middleware para interpretar JSON
app.use(express.json());

// PM-42: Endpoints REST en backend JS usando funciones asíncronas (async/await)
// Estado del sistema y salud de conexión con Java
app.get('/api/health', async (req, res) => {
  try {
    const javaStatus = await javaClient.getHealth();
    res.json({
      status: 'OK',
      backendJs: 'ONLINE',
      backendJava: javaStatus
    });
  } catch (error) {
    res.status(502).json({
      status: 'DEGRADED',
      backendJs: 'ONLINE',
      backendJava: 'OFFLINE / NO DISPONIBLE',
      error: error.message
    });
  }
});

// Categorías
app.get('/api/categorias', async (req, res) => {
  try {
    const categorias = await javaClient.getCategorias();
    res.json(categorias);
  } catch (error) {
    handleError(res, error, 'Error al obtener categorías desde el backend Java');
  }
});

app.get('/api/categorias/:id', async (req, res) => {
  try {
    const categoria = await javaClient.getCategoriaById(req.params.id);
    res.json(categoria);
  } catch (error) {
    handleError(res, error, `Error al obtener categoría ${req.params.id}`);
  }
});

app.post('/api/categorias', async (req, res) => {
  try {
    const nuevaCategoria = await javaClient.crearCategoria(req.body);
    res.status(201).json(nuevaCategoria);
  } catch (error) {
    handleError(res, error, 'Error al crear categoría en backend Java');
  }
});

// Productos
app.get('/api/productos', async (req, res) => {
  try {
    const productos = await javaClient.getProductos();
    res.json(productos);
  } catch (error) {
    handleError(res, error, 'Error al obtener productos desde el backend Java');
  }
});

app.get('/api/productos/:id', async (req, res) => {
  try {
    const producto = await javaClient.getProductoById(req.params.id);
    res.json(producto);
  } catch (error) {
    handleError(res, error, `Error al obtener producto ${req.params.id}`);
  }
});

app.get('/api/productos/categoria/:categoriaId', async (req, res) => {
  try {
    const productos = await javaClient.getProductosByCategoria(req.params.categoriaId);
    res.json(productos);
  } catch (error) {
    handleError(res, error, `Error al obtener productos de categoría ${req.params.categoriaId}`);
  }
});

app.post('/api/productos', async (req, res) => {
  try {
    const nuevoProducto = await javaClient.crearProducto(req.body);
    res.status(201).json(nuevoProducto);
  } catch (error) {
    handleError(res, error, 'Error al crear producto en backend Java');
  }
});

// Ventas
app.get('/api/ventas', async (req, res) => {
  try {
    const ventas = await javaClient.getVentas();
    res.json(ventas);
  } catch (error) {
    handleError(res, error, 'Error al obtener ventas desde el backend Java');
  }
});

app.get('/api/ventas/:id', async (req, res) => {
  try {
    const venta = await javaClient.getVentaById(req.params.id);
    res.json(venta);
  } catch (error) {
    handleError(res, error, `Error al obtener venta ${req.params.id}`);
  }
});

app.post('/api/ventas', async (req, res) => {
  try {
    const ventaRegistrada = await javaClient.crearVenta(req.body);
    res.status(201).json(ventaRegistrada);
  } catch (error) {
    handleError(res, error, 'Error al registrar venta en backend Java');
  }
});

// Fallback para cualquier otra ruta bajo /api hacia el backend Spring Boot
app.use('/api', async (req, res) => {
  try {
    const url = `${JAVA_BACKEND_URL}/api${req.url}`;
    const response = await axios({
      method: req.method,
      url,
      data: req.body,
      params: req.query,
      headers: {
        'Content-Type': 'application/json'
      },
      validateStatus: () => true
    });
    res.status(response.status).json(response.data);
  } catch (error) {
    console.error('Error al comunicar con backend Java (fallback proxy):', error.message);
    res.status(502).json({
      mensaje: 'Error de comunicación con el backend Java (Spring Boot en puerto 8080).'
    });
  }
});

// Manejador centralizado de errores para respuestas de error de axios
function handleError(res, error, defaultMessage) {
  if (error.response) {
    return res.status(error.response.status).json(error.response.data);
  }
  console.error(defaultMessage, error.message);
  return res.status(502).json({
    mensaje: defaultMessage,
    error: error.message
  });
}

// Servir los archivos estáticos de la carpeta public
app.use(express.static(path.join(__dirname, '../public')));

// Levantar el servidor
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor Express iniciado y escuchando en http://localhost:${PORT}`);
    console.log(`Conectado al backend Spring Boot en ${JAVA_BACKEND_URL}`);
  });
}

module.exports = app;