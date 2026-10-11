const express = require('express');
const path = require('path');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;
const JAVA_BACKEND_URL = process.env.JAVA_BACKEND_URL || 'http://localhost:8080';

// Middleware para interpretar JSON
app.use(express.json());

// Proxy de peticiones /api hacia el backend Spring Boot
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
    console.error('Error al comunicar con backend Java:', error.message);
    res.status(502).json({
      mensaje: 'Error de comunicación con el backend Java (Spring Boot en puerto 8080).'
    });
  }
});

// Servir los archivos estáticos de la carpeta public
app.use(express.static(path.join(__dirname, '../public')));

// Levantar el servidor
app.listen(PORT, () => {
  console.log(`Servidor iniciado y escuchando en http://localhost:${PORT}`);
});