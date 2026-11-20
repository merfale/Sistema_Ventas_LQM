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

app.put('/api/categorias/:id', async (req, res) => {
  try {
    const actualizada = await javaClient.actualizarCategoria(req.params.id, req.body);
    res.json(actualizada);
  } catch (error) {
    handleError(res, error, `Error al actualizar categoría ${req.params.id}`);
  }
});

app.delete('/api/categorias/:id', async (req, res) => {
  try {
    await javaClient.eliminarCategoria(req.params.id);
    res.status(204).end();
  } catch (error) {
    handleError(res, error, `Error al eliminar categoría ${req.params.id}`);
  }
});

// Productos
app.get('/api/productos', async (req, res) => {
  try {
    const incluirInactivos = req.query.incluirInactivos === 'true';
    const productos = await javaClient.getProductos(incluirInactivos);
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

app.put('/api/productos/:id', async (req, res) => {
  try {
    const productoActualizado = await javaClient.actualizarProducto(req.params.id, req.body);
    res.json(productoActualizado);
  } catch (error) {
    handleError(res, error, `Error al actualizar producto ${req.params.id} en backend Java`);
  }
});

app.delete('/api/productos/:id', async (req, res) => {
  try {
    await javaClient.eliminarProducto(req.params.id);
    res.status(204).end();
  } catch (error) {
    handleError(res, error, `Error al desactivar producto ${req.params.id}`);
  }
});

app.patch('/api/productos/:id/reactivar', async (req, res) => {
  try {
    const reactivado = await javaClient.reactivarProducto(req.params.id);
    res.json(reactivado);
  } catch (error) {
    handleError(res, error, `Error al reactivar producto ${req.params.id}`);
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

// Inventario y Kardex
app.post('/api/ingresos', async (req, res) => {
  try {
    const ingreso = await javaClient.registrarIngreso(req.body);
    res.status(201).json(ingreso);
  } catch (error) {
    handleError(res, error, 'Error al registrar ingreso de inventario');
  }
});

app.post('/api/ajustes-inventario', async (req, res) => {
  try {
    const ajuste = await javaClient.registrarAjuste(req.body);
    res.status(201).json(ajuste);
  } catch (error) {
    handleError(res, error, 'Error al registrar ajuste de inventario');
  }
});

app.get('/api/kardex/:idProducto', async (req, res) => {
  try {
    const reporte = await javaClient.getKardex(req.params.idProducto);
    res.json(reporte);
  } catch (error) {
    handleError(res, error, `Error al obtener Kardex del producto ${req.params.idProducto}`);
  }
});

// Clientes
app.get('/api/clientes', async (req, res) => {
  try {
    const clientes = await javaClient.getClientes();
    res.json(clientes);
  } catch (error) {
    handleError(res, error, 'Error al obtener clientes desde el backend Java');
  }
});

app.get('/api/clientes/:id', async (req, res) => {
  try {
    const cliente = await javaClient.getClienteById(req.params.id);
    res.json(cliente);
  } catch (error) {
    handleError(res, error, `Error al obtener cliente ${req.params.id}`);
  }
});

app.post('/api/clientes', async (req, res) => {
  try {
    const nuevoCliente = await javaClient.crearCliente(req.body);
    res.status(201).json(nuevoCliente);
  } catch (error) {
    handleError(res, error, 'Error al registrar cliente en backend Java');
  }
});

app.put('/api/clientes/:id', async (req, res) => {
  try {
    const actualizado = await javaClient.actualizarCliente(req.params.id, req.body);
    res.json(actualizado);
  } catch (error) {
    handleError(res, error, `Error al actualizar cliente ${req.params.id}`);
  }
});

app.delete('/api/clientes/:id', async (req, res) => {
  try {
    await javaClient.eliminarCliente(req.params.id);
    res.status(204).end();
  } catch (error) {
    handleError(res, error, `Error al eliminar cliente ${req.params.id}`);
  }
});

// Configuración del negocio
app.get('/api/configuracion', async (req, res) => {
  try {
    const config = await javaClient.getConfiguracion();
    res.json(config);
  } catch (error) {
    handleError(res, error, 'Error al obtener la configuración del sistema');
  }
});

app.put('/api/configuracion', async (req, res) => {
  try {
    const actualizada = await javaClient.actualizarConfiguracion(req.body);
    res.json(actualizada);
  } catch (error) {
    handleError(res, error, 'Error al guardar la configuración del sistema');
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
    if (response.data === '' || response.data === undefined) {
      return res.status(response.status).end();
    }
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
    const body = error.response.data;
    if (body && typeof body === 'object') {
      return res.status(error.response.status).json(body);
    }
    return res.status(error.response.status).json({
      mensaje: body || defaultMessage
    });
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