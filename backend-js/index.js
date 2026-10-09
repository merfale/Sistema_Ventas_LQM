const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para interpretar JSON
app.use(express.json());


// Permite mostrar los archivos del frontend
app.use(express.static('public'));


// Ruta de prueba
app.get('/', (req, res) => {
  res.send('Servidor Backend JavaScript - Panadería Miguelito listo.');
});

// Levantar el servidor
app.listen(PORT, () => {
  console.log(`Servidor iniciado y escuchando en http://localhost:${PORT}`);
});