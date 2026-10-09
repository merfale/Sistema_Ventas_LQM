// ==========================================
// 1. LÓGICA DEL MENÚ LATERAL
// ==========================================
const enlaces = document.querySelectorAll('.sidebar nav a');

enlaces.forEach(function(enlace) {
    enlace.addEventListener('click', function() {
        // Quitamos la selección anterior
        enlaces.forEach(function(item) {
            item.classList.remove('activo');
        });

        // Marcamos la opción seleccionada
        enlace.classList.add('activo');
    });
});


// ==========================================
// 2. LÓGICA DE LA TABLA DE PRODUCTOS
// ==========================================
const tablaProductos = document.getElementById('tablaProductos');
const mensaje = document.getElementById('mensaje');
const btnActualizar = document.getElementById('btnActualizar');

async function cargarProductos() {
    mensaje.textContent = 'Cargando productos...';
    tablaProductos.innerHTML = '';

    try {
        // Consultar el GET de productos
        const respuesta = await fetch('/api/productos');

        if (!respuesta.ok) {
            throw new Error('No se pudieron obtener los productos');
        }

        const datos = await respuesta.json();

        // Aceptar una lista directa o una lista dentro de "productos"
        const productos = Array.isArray(datos)
            ? datos
            : datos.productos;

        if (!Array.isArray(productos)) {
            throw new Error('La respuesta no contiene una lista de productos');
        }

        if (productos.length === 0) {
            mensaje.textContent = 'No hay productos registrados.';
            return;
        }

        // Llenar la tabla con los datos obtenidos
        productos.forEach(function(producto) {
            const fila = document.createElement('tr');

            const codigo = document.createElement('td');
            codigo.textContent = producto.codigo ?? producto.id ?? '-';

            const nombre = document.createElement('td');
            nombre.textContent = producto.nombre ?? '-';

            const precio = document.createElement('td');
            precio.textContent = producto.precio != null
                ? 'S/ ' + producto.precio
                : '-';

            const stock = document.createElement('td');
            stock.textContent = producto.stock ?? '-';

// ESTO ES LO NUEVO: Botón editar en la tabla
            const acciones = document.createElement('td');
            const btnEditar = document.createElement('button');
            btnEditar.textContent = 'Editar';
            btnEditar.className = 'btn-editar';
            btnEditar.addEventListener('click', () => abrirModal(producto));
            acciones.appendChild(btnEditar);



            fila.appendChild(codigo);
            fila.appendChild(nombre);
            fila.appendChild(precio);
            fila.appendChild(stock);
            fila.appendChild(acciones);

            tablaProductos.appendChild(fila);
        });

        // Mensaje de éxito
        mensaje.textContent = 'Productos cargados: ' + productos.length;

    } catch (error) {
        mensaje.textContent = 'Error al cargar los productos. Revisa el GET de la API.';
        console.error(error);
    }
}

// Evento para el botón de actualizar
btnActualizar.addEventListener('click', cargarProductos);

// Consultar los productos automáticamente al abrir el panel
cargarProductos();

// ==========================================
// 3. LÓGICA DEL MODAL Y CREAR/EDITAR
// ==========================================
const modalProducto = document.getElementById('modalProducto');
const btnNuevo = document.getElementById('btnNuevo');
const btnCerrarModal = document.getElementById('btnCerrarModal');
const formProducto = document.getElementById('formProducto');
const modalTitulo = document.getElementById('modalTitulo');

// Abrir el modal (sirve para Nuevo y para Editar)
function abrirModal(producto = null) {
    modalProducto.style.display = 'flex'; // Muestra el modal

    if (producto) {
        // MODO EDITAR: Llenar el formulario con los datos
        modalTitulo.textContent = 'Editar Producto';
        document.getElementById('productoId').value = producto.id ?? producto.codigo;
        document.getElementById('productoCodigo').value = producto.codigo ?? '';
        document.getElementById('productoNombre').value = producto.nombre ?? '';
        document.getElementById('productoPrecio').value = producto.precio ?? '';
        document.getElementById('productoStock').value = producto.stock ?? '';
    } else {
        // MODO NUEVO: Limpiar el formulario
        modalTitulo.textContent = 'Nuevo Producto';
        formProducto.reset();
        document.getElementById('productoId').value = '';
    }
}

// Cerrar el modal
function cerrarModal() {
    modalProducto.style.display = 'none';
}

btnNuevo.addEventListener('click', () => abrirModal());
btnCerrarModal.addEventListener('click', cerrarModal);

// Cerrar si se hace clic fuera de la caja blanca
window.addEventListener('click', (event) => {
    if (event.target === modalProducto) {
        cerrarModal();
    }
});

// Enviar los datos del formulario (POST o PUT)
formProducto.addEventListener('submit', async (e) => {
    e.preventDefault(); // Evita que recargue la página

    const id = document.getElementById('productoId').value;

    // Armamos el objeto con los datos del form
    const productoData = {
        codigo: document.getElementById('productoCodigo').value,
        nombre: document.getElementById('productoNombre').value,
        precio: parseFloat(document.getElementById('productoPrecio').value),
        stock: parseInt(document.getElementById('productoStock').value)
    };

    // Si hay un ID, es Editar (PUT). Si no hay ID, es Nuevo (POST).
    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `/api/productos/${id}` : '/api/productos';

    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productoData)
        });

        if (!respuesta.ok) {
            throw new Error(`Error al ${id ? 'editar' : 'crear'} el producto`);
        }

        cerrarModal();
        cargarProductos(); // Refrescamos la tabla para ver los cambios

    } catch (error) {
        alert('Ocurrió un error. Revisa la consola y tu backend.');
        console.error(error);
    }
});