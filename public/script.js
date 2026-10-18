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

// ==========================================
// 4. LÓGICA DE PUNTO DE VENTA (POS) - PM-68 a PM-71
// ==========================================

// Variables del carrito en memoria (PM-70)
let carritoPOS = [];
let productosCatalogoPOS = [];

// Elementos del DOM
const seccionInicio = document.getElementById('inicio');
const seccionProductos = document.querySelector('.productos');
const seccionVentas = document.getElementById('seccionVentas');

const posTablaCatalogo = document.getElementById('posTablaCatalogo');
const posTablaCarrito = document.getElementById('posTablaCarrito');
const posBuscador = document.getElementById('posBuscador');
const posTotalPagar = document.getElementById('posTotalPagar');
const btnPagarPOS = document.getElementById('btnPagarPOS');

// NAVEGACIÓN ENTRE PESTAÑAS (Moverse de Productos a Ventas)
document.querySelectorAll('.sidebar nav a').forEach(enlace => {
    enlace.addEventListener('click', (e) => {
        const destino = enlace.getAttribute('href');
        
       // Ocultar todas las secciones
               document.getElementById('inicio').style.display = 'none';
               document.querySelector('.productos').style.display = 'none';
               document.getElementById('seccionVentas').style.display = 'none';
               document.getElementById('inventario').style.display = 'none';

        // Mostrar la sección correcta
                if (destino === '#ventas') {
                    document.getElementById('seccionVentas').style.display = 'block';
                    inicializarPOS();
                } else if (destino === '#productos') {
                    document.querySelector('.productos').style.display = 'block';
                } else if (destino === '#inventario') {
                    document.getElementById('inventario').style.display = 'block';
                    cargarDropdownActivos();
                } else {
                    document.getElementById('inicio').style.display = 'block';
                }
    });
});

// Cargar catálogo para la caja
async function inicializarPOS() {
    try {
        const respuesta = await fetch('/api/productos');
        if (!respuesta.ok) throw new Error('Error al cargar catálogo');
        
        const datos = await respuesta.json();
        productosCatalogoPOS = Array.isArray(datos) ? datos : (datos.productos || []);
        
        renderizarCatalogoPOS(productosCatalogoPOS);
    } catch (error) {
        console.error('Error POS:', error);
    }
}

// Renderizar tabla de productos disponibles
function renderizarCatalogoPOS(lista) {
    posTablaCatalogo.innerHTML = '';
    
    lista.forEach(p => {
        const fila = document.createElement('tr');
        
        const stockActual = p.stock_actual ?? p.stock ?? 0;
        const estaAgotado = stockActual <= 0;

        fila.innerHTML = `
            <td>${p.nombre}</td>
            <td>S/ ${(p.precio || 0).toFixed(2)}</td>
            <td><strong style="color: ${estaAgotado ? 'red' : 'green'}">${stockActual}</strong></td>
            <td>
                <button class="btn-primario" ${estaAgotado ? 'disabled' : ''} style="padding: 4px 8px;">
                    ${estaAgotado ? 'Agotado' : '+ Agregar'}
                </button>
            </td>
        `;

        const btnAgregar = fila.querySelector('button');
        if (!estaAgotado) {
            btnAgregar.addEventListener('click', () => agregarAlCarritoPOS(p));
        }

        posTablaCatalogo.appendChild(fila);
    });
}

// Filtrar catálogo con el buscador
posBuscador.addEventListener('input', (e) => {
    const texto = e.target.value.toLowerCase();
    const filtrados = productosCatalogoPOS.filter(p => 
        (p.nombre && p.nombre.toLowerCase().includes(texto)) ||
        (p.codigo && p.codigo.toLowerCase().includes(texto))
    );
    renderizarCatalogoPOS(filtrados);
});

// PM-70: Lógica del Carrito en Memoria
function agregarAlCarritoPOS(producto) {
    const itemExistente = carritoPOS.find(item => item.id === producto.id);
    const stockDisponible = producto.stock_actual ?? producto.stock ?? 0;

    if (itemExistente) {
        if (itemExistente.cantidad + 1 > stockDisponible) {
            alert(`No hay suficiente stock. Límite disponible: ${stockDisponible}`);
            return;
        }
        itemExistente.cantidad += 1;
    } else {
        carritoPOS.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            cantidad: 1,
            stockMax: stockDisponible
        });
    }

    renderizarCarritoPOS();
}

function renderizarCarritoPOS() {
    posTablaCarrito.innerHTML = '';
    let total = 0;

    carritoPOS.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${item.nombre}</td>
            <td>
                <button class="btn-menos" style="padding: 2px 6px;">-</button>
                <span style="margin: 0 5px;">${item.cantidad}</span>
                <button class="btn-mas" style="padding: 2px 6px;">+</button>
            </td>
            <td>S/ ${subtotal.toFixed(2)}</td>
            <td><button class="btn-eliminar" style="color: red; border: none; background: none; cursor: pointer;">❌</button></td>
        `;

        // Evento restar
        fila.querySelector('.btn-menos').addEventListener('click', () => {
            if (item.cantidad > 1) {
                item.cantidad--;
            } else {
                carritoPOS.splice(index, 1);
            }
            renderizarCarritoPOS();
        });

        // Evento sumar
        fila.querySelector('.btn-mas').addEventListener('click', () => {
            if (item.cantidad + 1 > item.stockMax) {
                alert(`Stock máximo alcanzado (${item.stockMax})`);
                return;
            }
            item.cantidad++;
            renderizarCarritoPOS();
        });

        // Evento eliminar
        fila.querySelector('.btn-eliminar').addEventListener('click', () => {
            carritoPOS.splice(index, 1);
            renderizarCarritoPOS();
        });

        posTablaCarrito.appendChild(fila);
    });

    posTotalPagar.textContent = `S/ ${total.toFixed(2)}`;
}

// PM-71: Conectar el botón Pagar al POST de Ventas
btnPagarPOS.addEventListener('click', async () => {
    if (carritoPOS.length === 0) {
        alert('Agrega al menos un producto al carrito para realizar la venta.');
        return;
    }

    const payload = {
        fecha: new Date().toISOString(),
        detalles: carritoPOS.map(item => ({
            productoId: item.id,
            cantidad: item.cantidad,
            precioUnitario: item.precio
        }))
    };

    try {
        const respuesta = await fetch('/api/ventas', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!respuesta.ok) {
            const errorData = await respuesta.json().catch(() => ({}));
            throw new Error(errorData.mensaje || errorData.message || 'Error al procesar la venta. Verifique el stock.');
        }

        const ventaRealizada = await respuesta.json();
        alert('✅ ¡Venta registrada exitosamente!');

        // Limpiar carrito y recargar catálogo de productos
        carritoPOS = [];
        renderizarCarritoPOS();
        inicializarPOS();

    } catch (error) {
        alert(`❌ ${error.message}`);
        console.error('Error al procesar la venta:', error);
    }
});


// ==========================================
// 5. LÓGICA DEL SELECTOR (DROPDOWN) DE PRODUCTOS ACTIVOS
// ==========================================

async function cargarDropdownActivos() {
    const selector = document.getElementById('selectorProductosActivos');

    // Si no encuentra el selector en el HTML, no hace nada para no dar error
    if (!selector) return;

    try {
        const respuesta = await fetch('/api/productos');
        if (!respuesta.ok) throw new Error('Error al traer productos para el dropdown');

        const datos = await respuesta.json();
        const productos = Array.isArray(datos) ? datos : (datos.productos || []);

        // Limpiamos el texto de "Cargando..."
        selector.innerHTML = '<option value="">-- Elige un producto --</option>';

        // FILTRO: Solo productos con stock mayor a 0 (Activos)
        const productosActivos = productos.filter(p => {
            const stockActual = p.stock_actual ?? p.stock ?? 0;
            return stockActual > 0;
        });

        // Llenamos el dropdown con los que pasaron el filtro
        productosActivos.forEach(p => {
            const opcion = document.createElement('option');
            opcion.value = p.id ?? p.codigo; // El valor que se envía al backend
            opcion.textContent = `${p.nombre} - S/ ${(p.precio || 0).toFixed(2)}`; // Lo que lee el usuario
            selector.appendChild(opcion);
        });

    } catch (error) {
        console.error('Error cargando el dropdown:', error);
        selector.innerHTML = '<option value="">Error al cargar data</option>';
    }
}

// Llamamos a la función para que se ejecute al cargar el archivo
cargarDropdownActivos();


// ==========================================
// 6. LÓGICA DEL REPORTE KARDEX (AL SELECCIONAR PRODUCTO)
// ==========================================
const dropdownProductos = document.getElementById('selectorProductosActivos');
const contenedorKardex = document.getElementById('contenedorKardex');
const tablaKardexBody = document.getElementById('tablaKardexBody');

// El evento 'change' se dispara cuando eliges una opción distinta en el dropdown
dropdownProductos.addEventListener('change', async (event) => {
    // Obtenemos el ID del producto que acabamos de seleccionar
    const idSeleccionado = event.target.value;

    // Si el usuario vuelve a la opción vacía "-- Elige un producto --", ocultamos la tabla
    if (!idSeleccionado) {
        contenedorKardex.style.display = 'none';
        return;
    }

    try {
        // Mostramos la tarjeta del Kardex con un mensaje de carga
        contenedorKardex.style.display = 'block';
        tablaKardexBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Cargando historial...</td></tr>';

        // Disparamos la petición GET al backend (Ajusta la URL a la que use tu Java/Node)
        const respuesta = await fetch(`/api/kardex/producto/${idSeleccionado}`);

        if (!respuesta.ok) throw new Error('Error al traer el Kardex desde el servidor');

        const movimientos = await respuesta.json();

        // Limpiamos la tabla
        tablaKardexBody.innerHTML = '';

        if (movimientos.length === 0) {
            tablaKardexBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No hay movimientos para este producto.</td></tr>';
            return;
        }

        // Llenamos la tabla dinámica con los resultados
                movimientos.forEach(mov => {
                    const fila = document.createElement('tr');

                    // CORRECCIÓN 1: Ahora usamos 'ENTRADA' en vez de 'INGRESO'
                    const tipoColor = mov.tipo === 'ENTRADA' ? 'green' : (mov.tipo === 'SALIDA' ? 'red' : 'black');

                    // CORRECCIÓN 2: Usamos mov.referenciaTipo en vez de mov.detalle
                    fila.innerHTML = `
                        <td>${new Date(mov.fecha).toLocaleString()}</td>
                        <td style="color: ${tipoColor}; font-weight: bold;">${mov.tipo}</td>
                        <td>${mov.cantidad}</td>
                        <td>${mov.referenciaTipo || '-'} ${mov.referenciaId ? '(ID: ' + mov.referenciaId + ')' : ''}</td>
                    `;
                    tablaKardexBody.appendChild(fila);
                });

    } catch (error) {
        console.error('Error al cargar el Kardex:', error);
        tablaKardexBody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:red;">Error al conectar. Verifica la ruta en el backend.</td></tr>';
    }
});