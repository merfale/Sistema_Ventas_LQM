const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para interpretar JSON
app.use(express.json());

// Servir los archivos estáticos de la carpeta public
app.use(express.static(path.join(__dirname, '../public')));

// Levantar el servidor
app.listen(PORT, () => {
  console.log(`Servidor iniciado y escuchando en http://localhost:${PORT}`);
});