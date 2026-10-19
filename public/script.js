// ==========================================
// 1. LÓGICA DEL MENÚ LATERAL Y NAVEGACIÓN
// ==========================================
const enlaces = document.querySelectorAll('.sidebar nav a');

enlaces.forEach(function(enlace) {
    enlace.addEventListener('click', function(e) {
        enlaces.forEach(item => item.classList.remove('activo'));
        enlace.classList.add('activo');

        const destino = enlace.getAttribute('href');

        const secciones = ['inicio', 'productos', 'seccionVentas', 'inventario', 'seccionClientes', 'seccionReportes', 'seccionConfiguracion'];
        secciones.forEach(id => {
            const el = document.getElementById(id) || document.querySelector('.' + id);
            if (el) el.style.display = 'none';
        });

        if (destino === '#ventas') {
            const secVentas = document.getElementById('seccionVentas');
            if (secVentas) secVentas.style.display = 'block';
            inicializarPOS();
        } else if (destino === '#productos') {
            const secProd = document.getElementById('productos');
            if (secProd) secProd.style.display = 'block';
            cargarProductos();
        } else if (destino === '#inventario') {
            const secInv = document.getElementById('inventario');
            if (secInv) secInv.style.display = 'block';
            cargarDropdownActivos();
        } else if (destino === '#clientes') {
            const secCli = document.getElementById('seccionClientes');
            if (secCli) secCli.style.display = 'block';
        } else if (destino === '#reportes') {
            const secRep = document.getElementById('seccionReportes');
            if (secRep) secRep.style.display = 'block';
        } else if (destino === '#configuracion') {
            const secConf = document.getElementById('seccionConfiguracion');
            if (secConf) secConf.style.display = 'block';
        } else {
            const secInicio = document.getElementById('inicio');
            if (secInicio) secInicio.style.display = 'block';
        }
    });
});

// ==========================================
// 2. LÓGICA DE LA TABLA DE PRODUCTOS
// ==========================================
const tablaProductos = document.getElementById('tablaProductos');
const mensaje = document.getElementById('mensaje');
const btnActualizar = document.getElementById('btnActualizar');

async function cargarProductos() {
    if (!mensaje || !tablaProductos) return;
    mensaje.textContent = 'Cargando productos...';
    tablaProductos.innerHTML = '';

    try {
        const respuesta = await fetch('/api/productos');

        if (!respuesta.ok) {
            throw new Error('No se pudieron obtener los productos');
        }

        const datos = await respuesta.json();
        const productos = Array.isArray(datos) ? datos : datos.productos;

        if (!Array.isArray(productos)) {
            throw new Error('La respuesta no contiene una lista de productos');
        }

        if (productos.length === 0) {
            mensaje.textContent = 'No hay productos registrados.';
            return;
        }

        productos.forEach(function(producto) {
            const fila = document.createElement('tr');

            const codigo = document.createElement('td');
            codigo.textContent = producto.codigo ?? producto.id ?? '-';

            const nombre = document.createElement('td');
            nombre.textContent = producto.nombre ?? '-';

            const precio = document.createElement('td');
            precio.textContent = producto.precio != null
                ? 'S/ ' + Number(producto.precio).toFixed(2)
                : '-';

            const stock = document.createElement('td');
            stock.textContent = producto.stockActual ?? producto.stock_actual ?? producto.stock ?? 0;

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

        mensaje.textContent = 'Productos cargados: ' + productos.length;

    } catch (error) {
        mensaje.textContent = 'Error al cargar los productos. Revisa la consola y la API.';
        console.error(error);
    }
}

// Evento para el botón de actualizar
if (btnActualizar) {
    btnActualizar.addEventListener('click', cargarProductos);
}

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
    if (!modalProducto) return;
    modalProducto.style.display = 'flex'; // Muestra el modal

    if (producto) {
        // MODO EDITAR: Llenar el formulario con los datos
        modalTitulo.textContent = 'Editar Producto';
        document.getElementById('productoId').value = producto.id ?? producto.codigo;
        document.getElementById('productoCodigo').value = producto.codigo ?? '';
        document.getElementById('productoNombre').value = producto.nombre ?? '';
        document.getElementById('productoPrecio').value = producto.precio ?? '';
        document.getElementById('productoStock').value = producto.stockActual ?? producto.stock_actual ?? producto.stock ?? '';
    } else {
        // MODO NUEVO: Limpiar el formulario
        modalTitulo.textContent = 'Nuevo Producto';
        formProducto.reset();
        document.getElementById('productoId').value = '';
    }
}

// Cerrar el modal
function cerrarModal() {
    if (modalProducto) modalProducto.style.display = 'none';
}

if (btnNuevo) btnNuevo.addEventListener('click', () => abrirModal());
if (btnCerrarModal) btnCerrarModal.addEventListener('click', cerrarModal);

// Cerrar si se hace clic fuera de la caja blanca
window.addEventListener('click', (event) => {
    if (event.target === modalProducto) {
        cerrarModal();
    }
});

// Enviar los datos del formulario (POST o PUT)
if (formProducto) {
    formProducto.addEventListener('submit', async (e) => {
        e.preventDefault(); // Evita que recargue la página

        const id = document.getElementById('productoId').value;
        const categoriaSelect = document.getElementById('productoCategoria');
        const categoriaId = categoriaSelect ? parseInt(categoriaSelect.value) : 1;

        // Armamos el objeto con los datos del form
        const productoData = {
            codigo: document.getElementById('productoCodigo').value,
            nombre: document.getElementById('productoNombre').value,
            precio: parseFloat(document.getElementById('productoPrecio').value),
            stockActual: parseInt(document.getElementById('productoStock').value),
            categoria: {
                id: categoriaId
            }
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
}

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
        
        const stockActual = p.stockActual ?? p.stock_actual ?? p.stock ?? 0;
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
if (posBuscador) {
    posBuscador.addEventListener('input', (e) => {
        const texto = e.target.value.toLowerCase();
        const filtrados = productosCatalogoPOS.filter(p => 
            (p.nombre && p.nombre.toLowerCase().includes(texto)) ||
            (p.codigo && p.codigo.toLowerCase().includes(texto))
        );
        renderizarCatalogoPOS(filtrados);
    });
}

// PM-70: Lógica del Carrito en Memoria
function agregarAlCarritoPOS(producto) {
    const itemExistente = carritoPOS.find(item => item.id === producto.id);
    const stockDisponible = producto.stockActual ?? producto.stock_actual ?? producto.stock ?? 0;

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
    if (!posTablaCarrito) return;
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

    if (posTotalPagar) {
        posTotalPagar.textContent = `S/ ${total.toFixed(2)}`;
    }
}

// PM-71: Conectar el botón Pagar al POST de Ventas
if(btnPagarPOS) {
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

        await respuesta.json();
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
}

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

        productos.forEach(p => {
            const stock = p.stockActual ?? p.stock_actual ?? p.stock ?? 0;
            const opcion = document.createElement('option');
            opcion.value = p.id ?? p.codigo;
            opcion.textContent = `${p.nombre} (Stock actual: ${stock}) - S/ ${(p.precio || 0).toFixed(2)}`;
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
if (dropdownProductos) {
dropdownProductos.addEventListener('change', async (event) => {
    // Obtenemos el ID del producto que acabamos de seleccionar
    const idSeleccionado = event.target.value;

    // Si el usuario vuelve a la opción vacía "-- Elige un producto --", ocultamos la tabla
    if (!idSeleccionado) {
        if (contenedorKardex) contenedorKardex.style.display = 'none';
        return;
    }

    try {
        // Mostramos la tarjeta del Kardex con un mensaje de carga
        if (contenedorKardex) contenedorKardex.style.display = 'block';
        if (tablaKardexBody) {
            tablaKardexBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Cargando historial...</td></tr>';
        }

        // Disparamos la petición GET al backend (Ajusta la URL a la que use tu Java/Node)
        const respuesta = await fetch(`/api/kardex/${idSeleccionado}`);

        if (!respuesta.ok) throw new Error('Error al traer el Kardex desde el servidor');

        const reporteKardex = await respuesta.json();
        const movimientos = reporteKardex.movimientos || [];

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

                    // Formato de fecha
                const fechaFormateada = mov.fecha ? new Date(mov.fecha).toLocaleString() : '-';

                // Entradas
                const entCant = mov.entradaCantidad != null ? mov.entradaCantidad : '-';
                const entVal = mov.entradaCostoTotal != null ? `S/ ${Number(mov.entradaCostoTotal).toFixed(2)}` : '-';

                // Salidas
                const salCant = mov.salidaCantidad != null ? mov.salidaCantidad : '-';
                const salVal = mov.salidaCostoTotal != null ? `S/ ${Number(mov.salidaCostoTotal).toFixed(2)}` : '-';

                // Saldos
                const saldCant = mov.saldoCantidad != null ? mov.saldoCantidad : '-';
                const saldVal = mov.saldoCostoTotal != null ? `S/ ${Number(mov.saldoCostoTotal).toFixed(2)}` : '-';

                fila.innerHTML = `
                    <td>${fechaFormateada}</td>
                    <td><strong>${mov.concepto || mov.tipo || '-'}</strong></td>
                    <td style="color: green; background-color: #f1f8e9;">${entCant}</td>
                    <td style="color: green; background-color: #f1f8e9;">${entVal}</td>
                    <td style="color: red; background-color: #ffebee;">${salCant}</td>
                    <td style="color: red; background-color: #ffebee;">${salVal}</td>
                    <td style="font-weight: bold; color: #1565c0; background-color: #e3f2fd;">${saldCant}</td>
                    <td style="font-weight: bold; color: #1565c0; background-color: #e3f2fd;">${saldVal}</td>
                `;

                tablaKardexBody.appendChild(fila);
            });

    } catch (error) {
        console.error('Error al cargar el Kardex:', error);
        if (tablaKardexBody) {
                tablaKardexBody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:red;">Error al conectar. Verifica la ruta en el backend.</td></tr>';
            }
    }
});
}