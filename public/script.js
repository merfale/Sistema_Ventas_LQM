// ==========================================
// UTILIDADES
// ==========================================
function escapeHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatoMoneda(valor) {
    const num = Number(valor ?? 0);
    return `S/ ${(Number.isFinite(num) ? num : 0).toFixed(2)}`;
}

async function extraerMensajeError(respuesta, fallback) {
    const data = await respuesta.json().catch(() => ({}));
    return data.mensaje || data.message || data.error || fallback;
}

function setEstadoMensaje(el, texto, tipo = '') {
    if (!el) return;
    el.className = 'estado-msg';
    if (tipo === 'ok') el.classList.add('es-ok');
    else if (tipo === 'error') el.classList.add('es-error');
    else if (tipo === 'cargando') el.classList.add('es-cargando');
    el.textContent = texto || '';
}

function mostrarToast(texto, tipo = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;

    const indicador = document.createElement('span');
    indicador.className = 'toast-indicador';
    indicador.setAttribute('aria-hidden', 'true');

    const cuerpo = document.createElement('span');
    cuerpo.textContent = texto;

    toast.appendChild(indicador);
    toast.appendChild(cuerpo);
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3800);
}

const SVG_ICONO_QUITAR = `
<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
</svg>`;

const SVG_ICONO_QR = `
<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="4" y="4" width="6" height="6" rx="1"></rect>
    <rect x="14" y="4" width="6" height="6" rx="1"></rect>
    <rect x="4" y="14" width="6" height="6" rx="1"></rect>
    <path d="M14 14h2v2h-2zM18 14h2v2h-2zM14 18h6v2h-6z"></path>
</svg>`;

// ==========================================
// 1. LÓGICA DEL MENÚ LATERAL Y NAVEGACIÓN (CON HASH)
// ==========================================
const enlaces = document.querySelectorAll('.sidebar nav a');

const MAPA_SECCIONES = {
    '#inicio': 'inicio',
    '#productos': 'productos',
    '#ventas': 'seccionVentas',
    '#inventario': 'inventario',
    '#clientes': 'seccionClientes',
    '#reportes': 'seccionReportes',
    '#configuracion': 'seccionConfiguracion'
};

const NOMBRES_SECCIONES = {
    '#inicio': 'Inicio',
    '#productos': 'Productos',
    '#ventas': 'Punto de Venta',
    '#clientes': 'Clientes',
    '#inventario': 'Inventario',
    '#reportes': 'Reportes',
    '#configuracion': 'Configuración'
};

let configNegocioCache = {
    nombreNegocio: 'Panadería Miguelito',
    ruc: '',
    direccion: '',
    telefono: '',
    serieComprobante: 'B001',
    mensajeTicket: '¡Gracias por su preferencia!',
    umbralStockBajo: 5
};

function sincronizarMarcaUI() {
    const nombre = configNegocioCache.nombreNegocio || 'Panadería Miguelito';
    const nombreCorto = nombre.replace(/^panader[íi]a\s+/i, '').trim() || nombre;
    const serie = (configNegocioCache.serieComprobante || 'B001').toUpperCase();

    const marcaSidebar = document.getElementById('sidebarMarcaTexto');
    if (marcaSidebar) marcaSidebar.textContent = nombreCorto;

    const pieSidebar = document.getElementById('sidebarPieNegocio');
    if (pieSidebar) pieSidebar.textContent = `Serie ${serie}`;

    const headerVista = document.getElementById('headerVistaActual');
    if (headerVista) {
        headerVista.textContent = configNegocioCache.ruc
            ? `${nombre} · RUC ${configNegocioCache.ruc}`
            : nombre;
    }

    document.title = nombre;
}

function navegarA(destino, actualizarHash = true) {
    const destinoValido = MAPA_SECCIONES[destino] ? destino : '#inicio';

    if (actualizarHash && window.location.hash !== destinoValido) {
        history.pushState(null, '', destinoValido);
    }

    enlaces.forEach(item => {
        item.classList.toggle('activo', item.getAttribute('href') === destinoValido);
    });

    Object.values(MAPA_SECCIONES).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    const targetEl = document.getElementById(MAPA_SECCIONES[destinoValido]);
    if (targetEl) targetEl.style.display = 'block';

    if (destinoValido === '#inicio') {
        cargarResumenInicio();
        cargarAnaliticaLQM();
    } else if (destinoValido === '#productos') {
        cargarProductos();
        cargarCategoriasSelect();
    } else if (destinoValido === '#ventas') {
        inicializarPOS();
        cargarClientesDatalist();
    } else if (destinoValido === '#clientes') {
        cargarClientes();
    } else if (destinoValido === '#inventario') {
        cargarDropdownActivos();
    } else if (destinoValido === '#reportes') {
        cargarReportesVentas();
    } else if (destinoValido === '#configuracion') {
        cargarConfiguracionNegocio();
        cargarTablaCategoriasConfig();
    }
}

enlaces.forEach(enlace => {
    enlace.addEventListener('click', (e) => {
        e.preventDefault();
        navegarA(enlace.getAttribute('href'));
    });
});

document.querySelectorAll('.tarjeta-clickable[data-destino]').forEach(tarjeta => {
    tarjeta.addEventListener('click', () => {
        navegarA(tarjeta.getAttribute('data-destino'));
    });
    tarjeta.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navegarA(tarjeta.getAttribute('data-destino'));
        }
    });
});

window.addEventListener('hashchange', () => {
    navegarA(window.location.hash || '#inicio', false);
});

// ==========================================
// 1B. RESUMEN DEL PANEL DE INICIO
// ==========================================
async function cargarResumenInicio() {
    const elProd = document.getElementById('resumenProductos');
    const elVentas = document.getElementById('resumenVentas');
    const elStock = document.getElementById('resumenStockBajo');

    try {
        const [resProd, resVentas] = await Promise.all([
            fetch('/api/productos'),
            fetch('/api/ventas')
        ]);

        if (resProd.ok) {
            const productos = await resProd.json();
            const lista = Array.isArray(productos) ? productos : (productos.productos || []);
            const umbral = Number(configNegocioCache.umbralStockBajo ?? 5);
            const stockBajo = lista.filter(p => (p.stockActual ?? 0) <= umbral).length;
            if (elProd) elProd.textContent = `${lista.length} registrados`;
            if (elStock) {
                elStock.className = `resumen-kpi ${stockBajo > 0 ? 'estado-alerta' : 'estado-ok'}`;
                elStock.textContent = stockBajo > 0
                    ? `${stockBajo} con stock bajo (≤ ${umbral})`
                    : 'Stock saludable';
            }
        }

        if (resVentas.ok) {
            const ventas = await resVentas.json();
            const listaV = Array.isArray(ventas) ? ventas : [];
            const totalMonto = listaV.reduce((acc, v) => acc + Number(v.total ?? 0), 0);
            if (elVentas) elVentas.textContent = `${listaV.length} ventas · ${formatoMoneda(totalMonto)}`;
        }
    } catch (error) {
        console.error('Error cargando resumen de inicio:', error);
    }
}

// ==========================================
// 2. LÓGICA DE LA TABLA DE PRODUCTOS Y CATEGORÍAS
// ==========================================
const tablaProductos = document.getElementById('tablaProductos');
const mensaje = document.getElementById('mensaje');
const btnActualizar = document.getElementById('btnActualizar');
const filtroProductos = document.getElementById('filtroProductos');
const chkMostrarInactivos = document.getElementById('chkMostrarInactivos');
let categoriasCache = [];
let productosCache = [];

async function cargarCategoriasSelect() {
    const select = document.getElementById('productoCategoria');
    if (!select) return;

    try {
        const respuesta = await fetch('/api/categorias');
        if (!respuesta.ok) throw new Error('No se pudieron cargar las categorías');

        const categorias = await respuesta.json();
        categoriasCache = Array.isArray(categorias) ? categorias : [];

        const valorPrevio = select.value;
        select.innerHTML = '';

        if (categoriasCache.length === 0) {
            select.innerHTML = '<option value="">Sin categorías disponibles</option>';
            return;
        }

        categoriasCache.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat.id;
            opt.textContent = cat.nombre;
            select.appendChild(opt);
        });

        if (valorPrevio && categoriasCache.some(c => String(c.id) === String(valorPrevio))) {
            select.value = valorPrevio;
        }
    } catch (error) {
        console.error('Error al cargar categorías:', error);
        select.innerHTML = '<option value="">Error al cargar categorías</option>';
    }
}

function crearPastillaStock(stockActual, esInactivo = false) {
    const span = document.createElement('span');
    const umbral = Number(configNegocioCache.umbralStockBajo ?? 5);

    if (esInactivo) {
        span.className = 'estado-pastilla badge-inactivo';
        span.textContent = String(stockActual);
        return span;
    }
    if (stockActual <= 0) {
        span.className = 'estado-pastilla pastilla-agotado';
        span.textContent = 'Agotado (0)';
    } else if (stockActual <= umbral) {
        span.className = 'estado-pastilla pastilla-bajo';
        span.textContent = `${stockActual} u.`;
    } else {
        span.className = 'estado-pastilla pastilla-ok';
        span.textContent = `${stockActual} u.`;
    }
    return span;
}

function renderizarTablaProductos(lista) {
    if (!tablaProductos || !mensaje) return;
    tablaProductos.innerHTML = '';

    if (lista.length === 0) {
        tablaProductos.innerHTML = '<tr><td colspan="6" class="celda-vacia">No hay productos que coincidan con la búsqueda.</td></tr>';
        mensaje.textContent = `Mostrando 0 de ${productosCache.length} productos`;
        return;
    }

    lista.forEach(producto => {
        const fila = document.createElement('tr');
        const esInactivo = producto.activo === false;
        if (esInactivo) fila.className = 'fila-inactiva';

        const codigo = document.createElement('td');
        codigo.className = 'col-codigo';
        codigo.textContent = producto.id ?? '-';

        const nombre = document.createElement('td');
        const strongNom = document.createElement('strong');
        strongNom.textContent = producto.nombre ?? '-';
        nombre.appendChild(strongNom);

        if (esInactivo) {
            const badge = document.createElement('span');
            badge.className = 'badge-inactivo';
            badge.textContent = 'Inactivo';
            nombre.appendChild(badge);
        }

        const categoria = document.createElement('td');
        const catTag = document.createElement('span');
        catTag.className = 'etiqueta-categoria';
        catTag.textContent = producto.categoria?.nombre ?? '-';
        categoria.appendChild(catTag);

        const precio = document.createElement('td');
        precio.className = 'col-num';
        precio.textContent = producto.precio != null ? formatoMoneda(producto.precio) : '-';

        const valorStock = producto.stockActual ?? producto.stock_actual ?? producto.stock ?? 0;
        const stock = document.createElement('td');
        stock.className = 'col-num';
        stock.appendChild(crearPastillaStock(valorStock, esInactivo));

        const acciones = document.createElement('td');
        acciones.className = 'col-accion';
        const grupoAcc = document.createElement('div');
        grupoAcc.className = 'celda-acciones';

        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.textContent = 'Editar';
        btnEditar.className = 'btn-editar';
        btnEditar.addEventListener('click', () => abrirModal(producto));
        grupoAcc.appendChild(btnEditar);

        if (esInactivo) {
            const btnReactivar = document.createElement('button');
            btnReactivar.type = 'button';
            btnReactivar.textContent = 'Reactivar';
            btnReactivar.className = 'btn-reactivar';
            btnReactivar.addEventListener('click', () => reactivarProductoUI(producto));
            grupoAcc.appendChild(btnReactivar);
        } else {
            const btnDesactivar = document.createElement('button');
            btnDesactivar.type = 'button';
            btnDesactivar.textContent = 'Eliminar';
            btnDesactivar.className = 'btn-peligro';
            btnDesactivar.addEventListener('click', () => desactivarProductoUI(producto));
            grupoAcc.appendChild(btnDesactivar);
        }

        acciones.appendChild(grupoAcc);

        fila.appendChild(codigo);
        fila.appendChild(nombre);
        fila.appendChild(categoria);
        fila.appendChild(precio);
        fila.appendChild(stock);
        fila.appendChild(acciones);

        tablaProductos.appendChild(fila);
    });

    mensaje.textContent = lista.length === productosCache.length
        ? `Productos cargados: ${productosCache.length}`
        : `Mostrando ${lista.length} de ${productosCache.length} productos`;
}

function aplicarFiltroProductos() {
    const texto = (filtroProductos?.value || '').trim().toLowerCase();
    if (!texto) {
        renderizarTablaProductos(productosCache);
        return;
    }
    const filtrados = productosCache.filter(p =>
        (p.nombre && p.nombre.toLowerCase().includes(texto)) ||
        (p.categoria?.nombre && p.categoria.nombre.toLowerCase().includes(texto)) ||
        (p.id != null && String(p.id).includes(texto))
    );
    renderizarTablaProductos(filtrados);
}

async function desactivarProductoUI(producto) {
    if (!confirm(`¿Desactivar el producto "${producto.nombre}"? Se ocultará del catálogo y POS, pero conservará su historial de ventas y Kardex.`)) {
        return;
    }
    try {
        const respuesta = await fetch(`/api/productos/${encodeURIComponent(producto.id)}`, {
            method: 'DELETE'
        });
        if (!respuesta.ok) {
            throw new Error(await extraerMensajeError(respuesta, 'No se pudo desactivar el producto'));
        }
        mostrarToast(`Producto "${producto.nombre}" desactivado.`, 'ok');
        await cargarProductos();
    } catch (error) {
        mostrarToast(error.message, 'error');
    }
}

async function reactivarProductoUI(producto) {
    try {
        const respuesta = await fetch(`/api/productos/${encodeURIComponent(producto.id)}/reactivar`, {
            method: 'PATCH'
        });
        if (!respuesta.ok) {
            throw new Error(await extraerMensajeError(respuesta, 'No se pudo reactivar el producto'));
        }
        mostrarToast(`Producto "${producto.nombre}" reactivado.`, 'ok');
        await cargarProductos();
    } catch (error) {
        mostrarToast(error.message, 'error');
    }
}

async function cargarProductos() {
    if (!mensaje || !tablaProductos) return;
    mensaje.textContent = 'Cargando productos...';
    tablaProductos.innerHTML = '';

    try {
        const incluirInactivos = Boolean(chkMostrarInactivos?.checked);
        const url = incluirInactivos ? '/api/productos?incluirInactivos=true' : '/api/productos';
        const respuesta = await fetch(url);

        if (!respuesta.ok) {
            throw new Error(await extraerMensajeError(respuesta, 'No se pudieron obtener los productos'));
        }

        const datos = await respuesta.json();
        const productos = Array.isArray(datos) ? datos : datos.productos;

        if (!Array.isArray(productos)) {
            throw new Error('La respuesta no contiene una lista de productos');
        }

        productosCache = productos;

        if (productosCache.length === 0) {
            mensaje.textContent = 'No hay productos registrados.';
            return;
        }

        aplicarFiltroProductos();
    } catch (error) {
        mensaje.textContent = 'Error al cargar los productos.';
        console.error(error);
    }
}

if (btnActualizar) btnActualizar.addEventListener('click', cargarProductos);
if (filtroProductos) filtroProductos.addEventListener('input', aplicarFiltroProductos);
if (chkMostrarInactivos) chkMostrarInactivos.addEventListener('change', cargarProductos);

// ==========================================
// 3. LÓGICA DEL MODAL Y CREAR/EDITAR PRODUCTO
// ==========================================
const modalProducto = document.getElementById('modalProducto');
const btnNuevo = document.getElementById('btnNuevo');
const btnCerrarModal = document.getElementById('btnCerrarModal');
const formProducto = document.getElementById('formProducto');
const modalTitulo = document.getElementById('modalTitulo');

async function abrirModal(producto = null) {
    if (!modalProducto) return;

    if (categoriasCache.length === 0) {
        await cargarCategoriasSelect();
    }

    const campoCodigoGrupo = document.getElementById('campoCodigoGrupo');
    const categoriaSelect = document.getElementById('productoCategoria');

    if (producto) {
        modalTitulo.textContent = 'Editar producto';
        if (campoCodigoGrupo) campoCodigoGrupo.style.display = 'flex';
        document.getElementById('productoId').value = producto.id ?? '';
        document.getElementById('productoCodigo').value = producto.id ?? '';
        document.getElementById('productoNombre').value = producto.nombre ?? '';
        document.getElementById('productoPrecio').value = producto.precio ?? '';
        document.getElementById('productoStock').value = producto.stockActual ?? producto.stock_actual ?? producto.stock ?? '';
        if (categoriaSelect && producto.categoria?.id != null) {
            categoriaSelect.value = String(producto.categoria.id);
        }
    } else {
        modalTitulo.textContent = 'Nuevo producto';
        if (campoCodigoGrupo) campoCodigoGrupo.style.display = 'none';
        formProducto.reset();
        document.getElementById('productoId').value = '';
    }

    modalProducto.style.display = 'flex';
    document.getElementById('productoNombre')?.focus();
}

function cerrarModal() {
    if (modalProducto) modalProducto.style.display = 'none';
}

if (btnNuevo) btnNuevo.addEventListener('click', () => abrirModal());
if (btnCerrarModal) btnCerrarModal.addEventListener('click', cerrarModal);

if (formProducto) {
    formProducto.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btnGuardar = document.getElementById('btnGuardarProducto');
        const id = document.getElementById('productoId').value;
        const categoriaSelect = document.getElementById('productoCategoria');
        const categoriaId = categoriaSelect ? parseInt(categoriaSelect.value, 10) : NaN;

        if (!Number.isInteger(categoriaId) || categoriaId <= 0) {
            mostrarToast('Por favor selecciona una categoría válida.', 'error');
            return;
        }

        const productoData = {
            nombre: document.getElementById('productoNombre').value.trim(),
            precio: parseFloat(document.getElementById('productoPrecio').value),
            stockActual: parseInt(document.getElementById('productoStock').value, 10),
            categoria: {
                id: categoriaId
            }
        };

        const metodo = id ? 'PUT' : 'POST';
        const url = id ? `/api/productos/${encodeURIComponent(id)}` : '/api/productos';

        if (btnGuardar) btnGuardar.disabled = true;
        try {
            const respuesta = await fetch(url, {
                method: metodo,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productoData)
            });

            if (!respuesta.ok) {
                throw new Error(await extraerMensajeError(respuesta, `Error al ${id ? 'editar' : 'crear'} el producto`));
            }

            cerrarModal();
            mostrarToast(`Producto ${id ? 'actualizado' : 'creado'} correctamente.`, 'ok');
            await cargarProductos();
        } catch (error) {
            mostrarToast(error.message, 'error');
            console.error(error);
        } finally {
            if (btnGuardar) btnGuardar.disabled = false;
        }
    });
}

// ==========================================
// 4. LÓGICA DE PUNTO DE VENTA (POS) - PM-68 a PM-71
// ==========================================
let carritoPOS = [];
let productosCatalogoPOS = [];

const posTablaCatalogo = document.getElementById('posTablaCatalogo');
const posTablaCarrito = document.getElementById('posTablaCarrito');
const posBuscador = document.getElementById('posBuscador');
const posTotalPagar = document.getElementById('posTotalPagar');
const posSelectorCliente = document.getElementById('posSelectorCliente');
const posCliente = document.getElementById('posCliente');
const btnPagarPOS = document.getElementById('btnPagarPOS');

if (posSelectorCliente) {
    posSelectorCliente.addEventListener('change', () => {
        if (posCliente) {
            posCliente.value = posSelectorCliente.value;
        }
    });
}

if (posCliente) {
    posCliente.addEventListener('input', () => {
        if (posSelectorCliente && posSelectorCliente.value !== posCliente.value) {
            const existe = Array.from(posSelectorCliente.options).some(opt => opt.value === posCliente.value);
            posSelectorCliente.value = existe ? posCliente.value : '';
        }
    });
}

function sincronizarCarritoConCatalogo() {
    if (carritoPOS.length === 0) return;
    const porId = new Map(productosCatalogoPOS.map(p => [p.id, p]));
    carritoPOS = carritoPOS
        .map(item => {
            const actualizado = porId.get(item.id);
            if (!actualizado) return null;
            const stockMax = actualizado.stockActual ?? 0;
            if (stockMax <= 0) return null;
            return {
                ...item,
                nombre: actualizado.nombre,
                precio: Number(actualizado.precio ?? 0),
                stockMax,
                cantidad: Math.min(item.cantidad, stockMax)
            };
        })
        .filter(Boolean);
}

async function inicializarPOS() {
    try {
        const respuesta = await fetch('/api/productos');
        if (!respuesta.ok) throw new Error('Error al cargar catálogo');

        const datos = await respuesta.json();
        productosCatalogoPOS = Array.isArray(datos) ? datos : (datos.productos || []);

        sincronizarCarritoConCatalogo();
        aplicarFiltroCatalogoPOS();
        renderizarCarritoPOS();
    } catch (error) {
        console.error('Error POS:', error);
        mostrarToast('No se pudo cargar el catálogo del POS.', 'error');
    }
}

function aplicarFiltroCatalogoPOS() {
    const texto = (posBuscador?.value || '').trim().toLowerCase();
    if (!texto) {
        renderizarCatalogoPOS(productosCatalogoPOS);
        return;
    }
    const filtrados = productosCatalogoPOS.filter(p =>
        (p.nombre && p.nombre.toLowerCase().includes(texto)) ||
        (p.id != null && String(p.id).includes(texto))
    );
    renderizarCatalogoPOS(filtrados);
}

function renderizarCatalogoPOS(lista) {
    if (!posTablaCatalogo) return;
    posTablaCatalogo.innerHTML = '';

    if (lista.length === 0) {
        posTablaCatalogo.innerHTML = '<tr><td colspan="4" class="celda-vacia">No se encontraron productos.</td></tr>';
        return;
    }

    const umbral = Number(configNegocioCache.umbralStockBajo ?? 5);

    lista.forEach(p => {
        const fila = document.createElement('tr');
        const stockActual = p.stockActual ?? p.stock_actual ?? p.stock ?? 0;
        const estaAgotado = stockActual <= 0;

        let clasePastilla = 'pastilla-ok';
        let textoPastilla = `${stockActual} u.`;
        if (estaAgotado) {
            clasePastilla = 'pastilla-agotado';
            textoPastilla = 'Agotado';
        } else if (stockActual <= umbral) {
            clasePastilla = 'pastilla-bajo';
            textoPastilla = `${stockActual} u.`;
        }

        fila.innerHTML = `
            <td>
                <strong>${escapeHtml(p.nombre)}</strong>
                <span class="celda-subtexto stock-movil-pos">${escapeHtml(textoPastilla)}</span>
            </td>
            <td class="col-num">${formatoMoneda(p.precio)}</td>
            <td class="col-num col-stock-pos"><span class="estado-pastilla ${clasePastilla}">${escapeHtml(textoPastilla)}</span></td>
            <td class="col-accion">
                <button type="button" class="${estaAgotado ? 'btn-secundario' : 'btn-primario'} btn-tabla-accion" ${estaAgotado ? 'disabled' : ''}>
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

if (posBuscador) {
    posBuscador.addEventListener('input', aplicarFiltroCatalogoPOS);
}

function agregarAlCarritoPOS(producto) {
    const itemExistente = carritoPOS.find(item => item.id === producto.id);
    const stockDisponible = producto.stockActual ?? producto.stock_actual ?? producto.stock ?? 0;

    if (itemExistente) {
        if (itemExistente.cantidad + 1 > stockDisponible) {
            mostrarToast(`Stock máximo disponible para ${producto.nombre}: ${stockDisponible}`, 'error');
            return;
        }
        itemExistente.cantidad += 1;
        itemExistente.stockMax = stockDisponible;
    } else {
        carritoPOS.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: Number(producto.precio ?? 0),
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

    if (carritoPOS.length === 0) {
        posTablaCarrito.innerHTML = '<tr><td colspan="4" class="celda-vacia">El carrito está vacío.</td></tr>';
        if (posTotalPagar) posTotalPagar.textContent = formatoMoneda(0);
        return;
    }

    carritoPOS.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${escapeHtml(item.nombre)}</td>
            <td class="col-centro">
                <div class="control-cantidad">
                    <button type="button" class="btn-menos" aria-label="Disminuir cantidad">-</button>
                    <span class="cantidad-valor">${item.cantidad}</span>
                    <button type="button" class="btn-mas" aria-label="Aumentar cantidad">+</button>
                </div>
            </td>
            <td class="col-num">${formatoMoneda(subtotal)}</td>
            <td class="col-icono">
                <button type="button" class="btn-eliminar" aria-label="Quitar ítem">${SVG_ICONO_QUITAR}</button>
            </td>
        `;

        fila.querySelector('.btn-menos').addEventListener('click', () => {
            if (item.cantidad > 1) {
                item.cantidad--;
            } else {
                carritoPOS.splice(index, 1);
            }
            renderizarCarritoPOS();
        });

        fila.querySelector('.btn-mas').addEventListener('click', () => {
            if (item.cantidad + 1 > item.stockMax) {
                mostrarToast(`Stock máximo alcanzado (${item.stockMax})`, 'error');
                return;
            }
            item.cantidad++;
            renderizarCarritoPOS();
        });

        fila.querySelector('.btn-eliminar').addEventListener('click', () => {
            carritoPOS.splice(index, 1);
            renderizarCarritoPOS();
        });

        posTablaCarrito.appendChild(fila);
    });

    if (posTotalPagar) {
        posTotalPagar.textContent = formatoMoneda(total);
    }
}

if (btnPagarPOS) {
    btnPagarPOS.addEventListener('click', async () => {
        if (carritoPOS.length === 0) {
            mostrarToast('Agrega al menos un producto al carrito para realizar la venta.', 'info');
            return;
        }

        const clienteNombre = posCliente ? posCliente.value.trim() : '';
        const payload = {
            fecha: new Date().toISOString(),
            cliente: clienteNombre || undefined,
            detalles: carritoPOS.map(item => ({
                productoId: item.id,
                cantidad: item.cantidad,
                precioUnitario: item.precio
            }))
        };

        btnPagarPOS.disabled = true;
        try {
            const respuesta = await fetch('/api/ventas', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!respuesta.ok) {
                throw new Error(await extraerMensajeError(respuesta, 'Error al procesar la venta. Verifique el stock.'));
            }

            const venta = await respuesta.json();
            mostrarToast(`Venta #${venta.id} registrada por ${formatoMoneda(venta.total)}.`, 'ok');

            carritoPOS = [];
            if (posCliente) posCliente.value = '';
            if (posSelectorCliente) posSelectorCliente.value = '';
            renderizarCarritoPOS();
            mostrarComprobanteVenta(venta);
            await inicializarPOS();
        } catch (error) {
            mostrarToast(error.message, 'error');
            console.error('Error al procesar la venta:', error);
        } finally {
            btnPagarPOS.disabled = false;
        }
    });
}

// ==========================================
// 5. INVENTARIO: SELECTORES, INGRESOS Y AJUSTES
// ==========================================
async function cargarDropdownActivos(idSeleccionadoPrevio = null) {
    const selectorIngreso = document.getElementById('selectorProductosActivos');
    const selectorAjuste = document.getElementById('selectorProductoAjuste');
    const selectores = [selectorIngreso, selectorAjuste].filter(Boolean);

    if (selectores.length === 0) return;

    try {
        const respuesta = await fetch('/api/productos');
        if (!respuesta.ok) throw new Error('Error al traer productos para el dropdown');

        const datos = await respuesta.json();
        const productos = Array.isArray(datos) ? datos : (datos.productos || []);

        selectores.forEach(selector => {
            const valorPrevio = idSeleccionadoPrevio ?? selector.value;
            selector.innerHTML = '<option value="">Seleccionar producto...</option>';

            productos.forEach(p => {
                const stock = p.stockActual ?? p.stock_actual ?? p.stock ?? 0;
                const opcion = document.createElement('option');
                opcion.value = p.id;
                opcion.textContent = `${p.nombre} (Stock: ${stock}) - ${formatoMoneda(p.precio)}`;
                selector.appendChild(opcion);
            });

            if (valorPrevio && productos.some(p => String(p.id) === String(valorPrevio))) {
                selector.value = String(valorPrevio);
            }
        });
    } catch (error) {
        console.error('Error cargando el dropdown:', error);
        selectores.forEach(selector => {
            selector.innerHTML = '<option value="">Error al cargar datos</option>';
        });
    }
}

const formIngresoStock = document.getElementById('formIngresoStock');
if (formIngresoStock) {
    formIngresoStock.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('btnGuardarIngreso');
        const msgEl = document.getElementById('mensajeIngreso');
        const productoId = parseInt(document.getElementById('selectorProductosActivos').value, 10);
        const cantidadIngresada = parseInt(document.getElementById('cantidadIngreso').value, 10);
        const precioCompra = parseFloat(document.getElementById('precioCompraIngreso').value);

        if (!Number.isInteger(productoId) || productoId <= 0) {
            mostrarToast('Selecciona un producto válido.', 'error');
            return;
        }

        if (btn) btn.disabled = true;
        setEstadoMensaje(msgEl, 'Registrando ingreso...', 'cargando');

        try {
            const respuesta = await fetch('/api/ingresos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productoId, cantidadIngresada, precioCompra })
            });

            if (!respuesta.ok) {
                throw new Error(await extraerMensajeError(respuesta, 'No se pudo registrar el ingreso'));
            }

            const resData = await respuesta.json();
            setEstadoMensaje(
                msgEl,
                `Ingreso guardado. Nuevo stock: ${resData.stockActual} · Costo promedio: ${formatoMoneda(resData.costoPromedio)}`,
                'ok'
            );

            document.getElementById('cantidadIngreso').value = '';
            document.getElementById('precioCompraIngreso').value = '';
            await cargarDropdownActivos(productoId);
            await cargarKardexProducto(productoId);
        } catch (error) {
            setEstadoMensaje(msgEl, error.message, 'error');
            console.error('Error al registrar ingreso:', error);
        } finally {
            if (btn) btn.disabled = false;
        }
    });
}

const formAjusteInventario = document.getElementById('formAjusteInventario');
if (formAjusteInventario) {
    formAjusteInventario.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('btnGuardarAjuste');
        const msgEl = document.getElementById('mensajeAjuste');
        const productoId = parseInt(document.getElementById('selectorProductoAjuste').value, 10);
        const motivo = document.getElementById('motivoAjuste').value;
        const cantidad = parseInt(document.getElementById('cantidadAjuste').value, 10);

        if (!Number.isInteger(productoId) || productoId <= 0) {
            mostrarToast('Selecciona un producto válido.', 'error');
            return;
        }

        if (btn) btn.disabled = true;
        setEstadoMensaje(msgEl, 'Registrando ajuste...', 'cargando');

        try {
            const respuesta = await fetch('/api/ajustes-inventario', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productoId, cantidad, motivo })
            });

            if (!respuesta.ok) {
                throw new Error(await extraerMensajeError(respuesta, 'No se pudo registrar el ajuste'));
            }

            const resData = await respuesta.json();
            setEstadoMensaje(
                msgEl,
                `Ajuste (${resData.motivo}) guardado. Stock actual: ${resData.stockActual}`,
                'ok'
            );

            document.getElementById('cantidadAjuste').value = '';
            await cargarDropdownActivos(productoId);
            await cargarKardexProducto(productoId);
        } catch (error) {
            setEstadoMensaje(msgEl, error.message, 'error');
            console.error('Error al registrar ajuste:', error);
        } finally {
            if (btn) btn.disabled = false;
        }
    });
}

// ==========================================
// 6. LÓGICA DEL REPORTE KARDEX (AL SELECCIONAR PRODUCTO)
// ==========================================
const dropdownProductos = document.getElementById('selectorProductosActivos');
const dropdownAjuste = document.getElementById('selectorProductoAjuste');
const contenedorKardex = document.getElementById('contenedorKardex');
const tablaKardexBody = document.getElementById('tablaKardexBody');
const kardexResumen = document.getElementById('kardexResumen');

async function cargarKardexProducto(idSeleccionado) {
    if (!idSeleccionado) {
        if (contenedorKardex) contenedorKardex.style.display = 'none';
        return;
    }

    try {
        if (contenedorKardex) contenedorKardex.style.display = 'block';
        if (tablaKardexBody) {
            tablaKardexBody.innerHTML = '<tr><td colspan="8" class="celda-vacia">Cargando historial...</td></tr>';
        }

        const respuesta = await fetch(`/api/kardex/${encodeURIComponent(idSeleccionado)}`);
        if (!respuesta.ok) {
            throw new Error(await extraerMensajeError(respuesta, 'Error al traer el Kardex desde el servidor'));
        }

        const reporteKardex = await respuesta.json();
        const movimientos = reporteKardex.movimientos || [];

        if (kardexResumen) {
            kardexResumen.innerHTML = `
                <span>Producto<strong>${escapeHtml(reporteKardex.productoNombre)}</strong></span>
                <span>Stock actual<strong>${reporteKardex.stockActual ?? 0} u.</strong></span>
                <span>Costo prom.<strong>${formatoMoneda(reporteKardex.costoPromedioActual)}</strong></span>
                <span>Valor inventario<strong>${formatoMoneda(reporteKardex.valorInventario)}</strong></span>
                <span>Entradas<strong>${reporteKardex.totalEntradas ?? 0} u.</strong></span>
                <span>Salidas<strong>${reporteKardex.totalSalidas ?? 0} u.</strong></span>
            `;
        }

        tablaKardexBody.innerHTML = '';

        if (movimientos.length === 0) {
            tablaKardexBody.innerHTML = '<tr><td colspan="8" class="celda-vacia">No hay movimientos para este producto.</td></tr>';
            return;
        }

        movimientos.forEach(mov => {
            const fila = document.createElement('tr');
            const fechaFormateada = mov.fecha ? new Date(mov.fecha).toLocaleString('es-PE') : '-';

            const entCant = mov.entradaCantidad != null ? mov.entradaCantidad : '—';
            const entVal = mov.entradaCostoTotal != null ? formatoMoneda(mov.entradaCostoTotal) : '—';

            const salCant = mov.salidaCantidad != null ? mov.salidaCantidad : '—';
            const salVal = mov.salidaCostoTotal != null ? formatoMoneda(mov.salidaCostoTotal) : '—';

            const saldCant = mov.saldoCantidad != null ? mov.saldoCantidad : '—';
            const saldVal = mov.saldoCostoTotal != null ? formatoMoneda(mov.saldoCostoTotal) : '—';

            fila.innerHTML = `
                <td>${escapeHtml(fechaFormateada)}</td>
                <td><strong>${escapeHtml(mov.concepto || mov.tipo || '-')}</strong></td>
                <td class="celda-kardex-entrada">${escapeHtml(entCant)}</td>
                <td class="celda-kardex-entrada">${escapeHtml(entVal)}</td>
                <td class="celda-kardex-salida">${escapeHtml(salCant)}</td>
                <td class="celda-kardex-salida">${escapeHtml(salVal)}</td>
                <td class="celda-kardex-saldo">${escapeHtml(saldCant)}</td>
                <td class="celda-kardex-saldo">${escapeHtml(saldVal)}</td>
            `;

            tablaKardexBody.appendChild(fila);
        });
    } catch (error) {
        console.error('Error al cargar el Kardex:', error);
        if (tablaKardexBody) {
            tablaKardexBody.innerHTML = `<tr><td colspan="8" class="celda-vacia">${escapeHtml(error.message)}</td></tr>`;
        }
    }
}

if (dropdownProductos) {
    dropdownProductos.addEventListener('change', (event) => {
        if (dropdownAjuste) dropdownAjuste.value = event.target.value;
        cargarKardexProducto(event.target.value);
    });
}

if (dropdownAjuste) {
    dropdownAjuste.addEventListener('change', (event) => {
        if (dropdownProductos) dropdownProductos.value = event.target.value;
        cargarKardexProducto(event.target.value);
    });
}

// ==========================================
// 7. REPORTES DE VENTAS
// ==========================================
const btnActualizarReportes = document.getElementById('btnActualizarReportes');

async function cargarReportesVentas() {
    const tbody = document.getElementById('tablaReportesVentas');
    const resumen = document.getElementById('resumenReportes');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="6" class="celda-vacia">Cargando ventas...</td></tr>';

    try {
        const respuesta = await fetch('/api/ventas');
        if (!respuesta.ok) throw new Error('Error al obtener historial de ventas');

        const ventas = await respuesta.json();
        const lista = Array.isArray(ventas) ? ventas : [];

        const totalIngresos = lista.reduce((acc, v) => acc + Number(v.total ?? 0), 0);
        if (resumen) {
            resumen.innerHTML = `
                <span>Total de ventas<strong>${lista.length}</strong></span>
                <span>Ingresos acumulados<strong>${formatoMoneda(totalIngresos)}</strong></span>
            `;
        }

        tbody.innerHTML = '';
        if (lista.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="celda-vacia">No hay ventas registradas todavía.</td></tr>';
            return;
        }

        lista.forEach(venta => {
            const fila = document.createElement('tr');
            const fecha = venta.fecha ? new Date(venta.fecha).toLocaleString('es-PE') : '-';
            const itemsTexto = Array.isArray(venta.detalles)
                ? venta.detalles.map(d => `${d.cantidad}x ${d.productoNombre}`).join(', ')
                : '-';

            fila.innerHTML = `
                <td class="col-codigo">#${escapeHtml(venta.id)}</td>
                <td>${escapeHtml(fecha)}</td>
                <td>${escapeHtml(venta.cliente || 'Público General')}</td>
                <td>${escapeHtml(itemsTexto)}</td>
                <td class="col-num"><strong>${formatoMoneda(venta.total)}</strong></td>
                <td class="col-accion">
                    <button type="button" class="btn-editar btn-ver-comprobante">${SVG_ICONO_QR}<span>QR</span></button>
                </td>
            `;
            fila.querySelector('.btn-ver-comprobante').addEventListener('click', () => {
                mostrarComprobanteVenta(venta);
            });
            tbody.appendChild(fila);
        });
    } catch (error) {
        console.error('Error cargando reportes:', error);
        tbody.innerHTML = '<tr><td colspan="6" class="celda-vacia">Error al cargar las ventas.</td></tr>';
    }
}

if (btnActualizarReportes) {
    btnActualizarReportes.addEventListener('click', cargarReportesVentas);
}

// ==========================================
// 8. CONFIGURACIÓN: DATOS DEL NEGOCIO Y CRUD DE CATEGORÍAS
// ==========================================
async function cargarConfiguracionNegocio() {
    try {
        const respuesta = await fetch('/api/configuracion');
        if (!respuesta.ok) return;
        const data = await respuesta.json();
        configNegocioCache = { ...configNegocioCache, ...data };
        sincronizarMarcaUI();

        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.value = val ?? '';
        };
        setVal('cfgNombreNegocio', configNegocioCache.nombreNegocio);
        setVal('cfgRuc', configNegocioCache.ruc);
        setVal('cfgDireccion', configNegocioCache.direccion);
        setVal('cfgTelefono', configNegocioCache.telefono);
        setVal('cfgSerie', configNegocioCache.serieComprobante);
        setVal('cfgMensajeTicket', configNegocioCache.mensajeTicket);
        setVal('cfgUmbralStock', configNegocioCache.umbralStockBajo ?? 5);

        setEstadoMensaje(document.getElementById('mensajeConfig'), '');
    } catch (error) {
        console.error('Error al cargar configuración del negocio:', error);
    }
}

const formConfiguracionNegocio = document.getElementById('formConfiguracionNegocio');
if (formConfiguracionNegocio) {
    formConfiguracionNegocio.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('btnGuardarConfig');
        const msgEl = document.getElementById('mensajeConfig');

        const payload = {
            nombreNegocio: document.getElementById('cfgNombreNegocio').value.trim(),
            ruc: document.getElementById('cfgRuc').value.trim(),
            direccion: document.getElementById('cfgDireccion').value.trim(),
            telefono: document.getElementById('cfgTelefono').value.trim(),
            serieComprobante: document.getElementById('cfgSerie').value.trim().toUpperCase(),
            mensajeTicket: document.getElementById('cfgMensajeTicket').value.trim(),
            umbralStockBajo: parseInt(document.getElementById('cfgUmbralStock').value, 10)
        };

        if (!payload.nombreNegocio || !payload.serieComprobante) {
            setEstadoMensaje(msgEl, 'El nombre comercial y la serie son obligatorios.', 'error');
            return;
        }

        if (btn) btn.disabled = true;
        setEstadoMensaje(msgEl, 'Guardando configuración...', 'cargando');

        try {
            const respuesta = await fetch('/api/configuracion', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!respuesta.ok) {
                throw new Error(await extraerMensajeError(respuesta, 'No se pudo guardar la configuración'));
            }

            configNegocioCache = await respuesta.json();
            sincronizarMarcaUI();
            setEstadoMensaje(msgEl, 'Configuración guardada correctamente.', 'ok');
            mostrarToast('Configuración actualizada.', 'ok');
        } catch (error) {
            setEstadoMensaje(msgEl, error.message, 'error');
        } finally {
            if (btn) btn.disabled = false;
        }
    });
}

function resetearFormCategoria() {
    const idInput = document.getElementById('categoriaEditId');
    const nomInput = document.getElementById('nombreNuevaCategoria');
    const btnGuardar = document.getElementById('btnCrearCategoria');
    const btnCancelar = document.getElementById('btnCancelarEditCategoria');

    if (idInput) idInput.value = '';
    if (nomInput) nomInput.value = '';
    if (btnGuardar) btnGuardar.textContent = 'Crear categoría';
    if (btnCancelar) btnCancelar.style.display = 'none';
}

function iniciarEdicionCategoria(cat) {
    const idInput = document.getElementById('categoriaEditId');
    const nomInput = document.getElementById('nombreNuevaCategoria');
    const btnGuardar = document.getElementById('btnCrearCategoria');
    const btnCancelar = document.getElementById('btnCancelarEditCategoria');

    if (idInput) idInput.value = String(cat.id);
    if (nomInput) {
        nomInput.value = cat.nombre;
        nomInput.focus();
    }
    if (btnGuardar) btnGuardar.textContent = 'Guardar cambios';
    if (btnCancelar) btnCancelar.style.display = 'inline-flex';
}

async function eliminarCategoriaConfig(cat) {
    if (!confirm(`¿Seguro que deseas eliminar la categoría "${cat.nombre}"?`)) {
        return;
    }

    try {
        const respuesta = await fetch(`/api/categorias/${encodeURIComponent(cat.id)}`, {
            method: 'DELETE'
        });
        if (!respuesta.ok) {
            throw new Error(await extraerMensajeError(respuesta, 'No se pudo eliminar la categoría'));
        }
        mostrarToast(`Categoría "${cat.nombre}" eliminada.`, 'ok');
        resetearFormCategoria();
        await cargarTablaCategoriasConfig();
    } catch (error) {
        mostrarToast(error.message, 'error');
    }
}

async function cargarTablaCategoriasConfig() {
    const tbody = document.getElementById('tablaCategoriasConfig');
    setEstadoMensaje(document.getElementById('mensajeCategoria'), '');

    await cargarCategoriasSelect();
    if (!tbody) return;

    tbody.innerHTML = '';
    if (categoriasCache.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="celda-vacia">No hay categorías registradas.</td></tr>';
        return;
    }

    categoriasCache.forEach(cat => {
        const fila = document.createElement('tr');

        const tdId = document.createElement('td');
        tdId.className = 'col-codigo';
        tdId.textContent = cat.id;

        const tdNombre = document.createElement('td');
        tdNombre.textContent = cat.nombre;

        const tdAcc = document.createElement('td');
        tdAcc.className = 'col-accion';
        const grupo = document.createElement('div');
        grupo.className = 'celda-acciones';

        const btnEdit = document.createElement('button');
        btnEdit.type = 'button';
        btnEdit.className = 'btn-editar';
        btnEdit.textContent = 'Editar';
        btnEdit.addEventListener('click', () => iniciarEdicionCategoria(cat));

        const btnDel = document.createElement('button');
        btnDel.type = 'button';
        btnDel.className = 'btn-peligro';
        btnDel.textContent = 'Eliminar';
        btnDel.addEventListener('click', () => eliminarCategoriaConfig(cat));

        grupo.appendChild(btnEdit);
        grupo.appendChild(btnDel);
        tdAcc.appendChild(grupo);

        fila.appendChild(tdId);
        fila.appendChild(tdNombre);
        fila.appendChild(tdAcc);
        tbody.appendChild(fila);
    });
}

const btnCancelarEditCategoria = document.getElementById('btnCancelarEditCategoria');
if (btnCancelarEditCategoria) {
    btnCancelarEditCategoria.addEventListener('click', resetearFormCategoria);
}

const formNuevaCategoria = document.getElementById('formNuevaCategoria');
if (formNuevaCategoria) {
    formNuevaCategoria.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('btnCrearCategoria');
        const msgEl = document.getElementById('mensajeCategoria');
        const idEdit = document.getElementById('categoriaEditId')?.value || '';
        const input = document.getElementById('nombreNuevaCategoria');
        const nombre = input ? input.value.trim() : '';

        if (!nombre) {
            setEstadoMensaje(msgEl, 'Ingresa un nombre válido para la categoría.', 'error');
            return;
        }

        const esEdicion = Boolean(idEdit);
        const metodo = esEdicion ? 'PUT' : 'POST';
        const url = esEdicion ? `/api/categorias/${encodeURIComponent(idEdit)}` : '/api/categorias';

        if (btn) btn.disabled = true;
        setEstadoMensaje(msgEl, esEdicion ? 'Actualizando categoría...' : 'Creando categoría...', 'cargando');

        try {
            const respuesta = await fetch(url, {
                method: metodo,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nombre })
            });

            if (!respuesta.ok) {
                throw new Error(await extraerMensajeError(respuesta, `No se pudo ${esEdicion ? 'actualizar' : 'crear'} la categoría`));
            }

            const guardada = await respuesta.json();
            resetearFormCategoria();
            await cargarTablaCategoriasConfig();
            setEstadoMensaje(
                msgEl,
                esEdicion
                    ? `Categoría #${guardada.id} actualizada a "${guardada.nombre}".`
                    : `Categoría "${guardada.nombre}" creada (ID #${guardada.id}).`,
                'ok'
            );
        } catch (error) {
            setEstadoMensaje(msgEl, error.message, 'error');
        } finally {
            if (btn) btn.disabled = false;
        }
    });
}

// ==========================================
// 9. MÓDULO DE CLIENTES (CRUD + AUTOCOMPLETE POS)
// ==========================================
const tablaClientes = document.getElementById('tablaClientes');
const mensajeClientes = document.getElementById('mensajeClientes');
const filtroClientes = document.getElementById('filtroClientes');
const btnActualizarClientes = document.getElementById('btnActualizarClientes');
const btnNuevoCliente = document.getElementById('btnNuevoCliente');
const modalCliente = document.getElementById('modalCliente');
const btnCerrarModalCliente = document.getElementById('btnCerrarModalCliente');
const formCliente = document.getElementById('formCliente');
const modalClienteTitulo = document.getElementById('modalClienteTitulo');
let clientesCache = [];

function actualizarDatalistClientesPOS(lista) {
    const datalist = document.getElementById('listaClientesPOS');
    if (datalist) {
        datalist.innerHTML = '';
        lista.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.nombre;
            datalist.appendChild(opt);
        });
    }

    if (posSelectorCliente) {
        const valorPrevio = posSelectorCliente.value;
        posSelectorCliente.innerHTML = '<option value="">Público General</option>';
        lista.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.nombre;
            opt.textContent = c.documento ? `${c.nombre} (${c.documento})` : c.nombre;
            posSelectorCliente.appendChild(opt);
        });
        if (valorPrevio && lista.some(c => c.nombre === valorPrevio)) {
            posSelectorCliente.value = valorPrevio;
        }
    }
}

async function cargarClientesDatalist() {
    try {
        const respuesta = await fetch('/api/clientes');
        if (!respuesta.ok) return;
        const datos = await respuesta.json();
        clientesCache = Array.isArray(datos) ? datos : [];
        actualizarDatalistClientesPOS(clientesCache);
    } catch (error) {
        console.error('Error cargando clientes para POS:', error);
    }
}

function renderizarTablaClientes(lista) {
    if (!tablaClientes || !mensajeClientes) return;
    tablaClientes.innerHTML = '';

    if (lista.length === 0) {
        tablaClientes.innerHTML = '<tr><td colspan="6" class="celda-vacia">No hay clientes registrados que coincidan.</td></tr>';
        mensajeClientes.textContent = clientesCache.length === 0
            ? 'No hay clientes registrados todavía.'
            : `Mostrando 0 de ${clientesCache.length} clientes`;
        return;
    }

    lista.forEach(cliente => {
        const fila = document.createElement('tr');

        const tdId = document.createElement('td');
        tdId.className = 'col-codigo';
        tdId.textContent = cliente.id ?? '-';

        const tdNombre = document.createElement('td');
        const strongNom = document.createElement('strong');
        strongNom.textContent = cliente.nombre ?? '-';
        tdNombre.appendChild(strongNom);

        const tdDoc = document.createElement('td');
        tdDoc.className = 'col-codigo';
        tdDoc.textContent = cliente.documento || '—';

        const tdTel = document.createElement('td');
        tdTel.className = 'col-tel';
        tdTel.textContent = cliente.telefono || '—';

        const tdEmail = document.createElement('td');
        tdEmail.textContent = cliente.email || '—';

        const tdAcciones = document.createElement('td');
        tdAcciones.className = 'col-accion';
        const grupo = document.createElement('div');
        grupo.className = 'celda-acciones';

        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.textContent = 'Editar';
        btnEditar.className = 'btn-editar';
        btnEditar.addEventListener('click', () => abrirModalCliente(cliente));

        const btnEliminar = document.createElement('button');
        btnEliminar.type = 'button';
        btnEliminar.textContent = 'Eliminar';
        btnEliminar.className = 'btn-peligro';
        btnEliminar.addEventListener('click', () => eliminarCliente(cliente));

        grupo.appendChild(btnEditar);
        grupo.appendChild(btnEliminar);
        tdAcciones.appendChild(grupo);

        fila.appendChild(tdId);
        fila.appendChild(tdNombre);
        fila.appendChild(tdDoc);
        fila.appendChild(tdTel);
        fila.appendChild(tdEmail);
        fila.appendChild(tdAcciones);

        tablaClientes.appendChild(fila);
    });

    mensajeClientes.textContent = lista.length === clientesCache.length
        ? `Clientes registrados: ${clientesCache.length}`
        : `Mostrando ${lista.length} de ${clientesCache.length} clientes`;
}

function aplicarFiltroClientes() {
    const texto = (filtroClientes?.value || '').trim().toLowerCase();
    if (!texto) {
        renderizarTablaClientes(clientesCache);
        return;
    }
    const filtrados = clientesCache.filter(c =>
        (c.nombre && c.nombre.toLowerCase().includes(texto)) ||
        (c.documento && c.documento.toLowerCase().includes(texto)) ||
        (c.telefono && c.telefono.toLowerCase().includes(texto)) ||
        (c.email && c.email.toLowerCase().includes(texto))
    );
    renderizarTablaClientes(filtrados);
}

async function cargarClientes() {
    if (!tablaClientes || !mensajeClientes) return;
    mensajeClientes.textContent = 'Cargando clientes...';
    tablaClientes.innerHTML = '';

    try {
        const respuesta = await fetch('/api/clientes');
        if (!respuesta.ok) {
            throw new Error(await extraerMensajeError(respuesta, 'No se pudieron obtener los clientes'));
        }
        const datos = await respuesta.json();
        clientesCache = Array.isArray(datos) ? datos : [];
        actualizarDatalistClientesPOS(clientesCache);
        aplicarFiltroClientes();
    } catch (error) {
        mensajeClientes.textContent = 'Error al cargar los clientes.';
        console.error(error);
    }
}

function abrirModalCliente(cliente = null) {
    if (!modalCliente) return;

    if (cliente) {
        modalClienteTitulo.textContent = 'Editar cliente';
        document.getElementById('clienteId').value = cliente.id ?? '';
        document.getElementById('clienteNombre').value = cliente.nombre ?? '';
        document.getElementById('clienteDocumento').value = cliente.documento ?? '';
        document.getElementById('clienteTelefono').value = cliente.telefono ?? '';
        document.getElementById('clienteEmail').value = cliente.email ?? '';
        document.getElementById('clienteDireccion').value = cliente.direccion ?? '';
    } else {
        modalClienteTitulo.textContent = 'Nuevo cliente';
        formCliente?.reset();
        document.getElementById('clienteId').value = '';
    }

    modalCliente.style.display = 'flex';
    document.getElementById('clienteNombre')?.focus();
}

function cerrarModalCliente() {
    if (modalCliente) modalCliente.style.display = 'none';
}

async function eliminarCliente(cliente) {
    if (!confirm(`¿Seguro que deseas eliminar al cliente "${cliente.nombre}"?`)) {
        return;
    }

    try {
        const respuesta = await fetch(`/api/clientes/${encodeURIComponent(cliente.id)}`, {
            method: 'DELETE'
        });
        if (!respuesta.ok) {
            throw new Error(await extraerMensajeError(respuesta, 'No se pudo eliminar el cliente'));
        }
        mostrarToast(`Cliente "${cliente.nombre}" eliminado.`, 'ok');
        await cargarClientes();
    } catch (error) {
        mostrarToast(error.message, 'error');
        console.error(error);
    }
}

if (btnActualizarClientes) btnActualizarClientes.addEventListener('click', cargarClientes);
if (btnNuevoCliente) btnNuevoCliente.addEventListener('click', () => abrirModalCliente());
if (btnCerrarModalCliente) btnCerrarModalCliente.addEventListener('click', cerrarModalCliente);
if (filtroClientes) filtroClientes.addEventListener('input', aplicarFiltroClientes);

if (formCliente) {
    formCliente.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('btnGuardarCliente');
        const id = document.getElementById('clienteId').value;

        const payload = {
            nombre: document.getElementById('clienteNombre').value.trim(),
            documento: document.getElementById('clienteDocumento').value.trim() || null,
            telefono: document.getElementById('clienteTelefono').value.trim() || null,
            email: document.getElementById('clienteEmail').value.trim() || null,
            direccion: document.getElementById('clienteDireccion').value.trim() || null
        };

        const metodo = id ? 'PUT' : 'POST';
        const url = id ? `/api/clientes/${encodeURIComponent(id)}` : '/api/clientes';

        if (btn) btn.disabled = true;
        try {
            const respuesta = await fetch(url, {
                method: metodo,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!respuesta.ok) {
                throw new Error(await extraerMensajeError(respuesta, `Error al ${id ? 'actualizar' : 'registrar'} el cliente`));
            }

            cerrarModalCliente();
            mostrarToast(`Cliente ${id ? 'actualizado' : 'registrado'} correctamente.`, 'ok');
            await cargarClientes();
        } catch (error) {
            mostrarToast(error.message, 'error');
            console.error(error);
        } finally {
            if (btn) btn.disabled = false;
        }
    });
}

// ==========================================
// 10. COMPROBANTE DE VENTA CON CÓDIGO QR
// ==========================================
const modalComprobante = document.getElementById('modalComprobante');
const btnCerrarComprobante = document.getElementById('btnCerrarComprobante');
const btnCerrarComprobanteBtn = document.getElementById('btnCerrarComprobanteBtn');
const btnImprimirComprobante = document.getElementById('btnImprimirComprobante');

function formatearNumeroComprobante(id) {
    const serie = (configNegocioCache.serieComprobante || 'B001').toUpperCase();
    return `${serie}-${String(id ?? 0).padStart(6, '0')}`;
}

function mostrarComprobanteVenta(venta) {
    if (!modalComprobante || !venta) return;

    const numero = formatearNumeroComprobante(venta.id);
    const fechaTexto = venta.fecha ? new Date(venta.fecha).toLocaleString('es-PE') : new Date().toLocaleString('es-PE');
    const clienteTexto = venta.cliente || 'Público General';
    const totalTexto = formatoMoneda(venta.total);
    const detalles = Array.isArray(venta.detalles) ? venta.detalles : [];

    const marcaEl = document.getElementById('comprobanteMarca');
    if (marcaEl) {
        marcaEl.textContent = (configNegocioCache.nombreNegocio || 'Panadería Miguelito').toUpperCase();
    }
    const datosNegEl = document.getElementById('comprobanteDatosNegocio');
    if (datosNegEl) {
        const partes = [];
        if (configNegocioCache.ruc) partes.push(`RUC: ${configNegocioCache.ruc}`);
        if (configNegocioCache.direccion) partes.push(configNegocioCache.direccion);
        if (configNegocioCache.telefono) partes.push(`Tel: ${configNegocioCache.telefono}`);
        datosNegEl.textContent = partes.join(' · ');
        datosNegEl.style.display = partes.length > 0 ? 'block' : 'none';
    }
    const graciasEl = document.getElementById('comprobanteGracias');
    if (graciasEl) {
        graciasEl.textContent = configNegocioCache.mensajeTicket || '¡Gracias por su preferencia!';
    }

    document.getElementById('comprobanteNumero').textContent = numero;
    document.getElementById('comprobanteFecha').textContent = fechaTexto;
    document.getElementById('comprobanteCliente').textContent = clienteTexto;
    document.getElementById('comprobanteTotal').textContent = totalTexto;

    const tbody = document.getElementById('comprobanteDetalles');
    tbody.innerHTML = '';
    detalles.forEach(det => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${det.cantidad}</td>
            <td>${escapeHtml(det.productoNombre || `Producto #${det.productoId}`)}</td>
            <td>${formatoMoneda(det.precioUnitario)}</td>
            <td>${formatoMoneda(det.subtotal)}</td>
        `;
        tbody.appendChild(fila);
    });

    const qrContenedor = document.getElementById('comprobanteQR');
    if (qrContenedor) {
        qrContenedor.innerHTML = '';
        const fechaCorta = venta.fecha ? String(venta.fecha).slice(0, 16).replace('T', ' ') : '';
        const clienteCorto = clienteTexto.slice(0, 35);
        const totalUnidades = detalles.reduce((acc, d) => acc + Number(d.cantidad || 0), 0);
        const textoQR = `MIGUELITO|${numero}|${fechaCorta}|${clienteCorto}|${totalTexto}|${totalUnidades}u`;

        if (typeof QRCode !== 'undefined') {
            try {
                new QRCode(qrContenedor, {
                    text: textoQR,
                    width: 148,
                    height: 148,
                    colorDark: '#2a1816',
                    colorLight: '#ffffff',
                    correctLevel: QRCode.CorrectLevel.L
                });
            } catch (qrError) {
                console.warn('Fallback QR compacto:', qrError);
                qrContenedor.innerHTML = '';
                new QRCode(qrContenedor, {
                    text: `MIGUELITO|${numero}|${totalTexto}`,
                    width: 148,
                    height: 148,
                    colorDark: '#2a1816',
                    colorLight: '#ffffff',
                    correctLevel: QRCode.CorrectLevel.L
                });
            }
        } else {
            qrContenedor.textContent = numero;
        }
    }

    modalComprobante.style.display = 'flex';
}

function cerrarModalComprobante() {
    if (modalComprobante) modalComprobante.style.display = 'none';
}

if (btnCerrarComprobante) btnCerrarComprobante.addEventListener('click', cerrarModalComprobante);
if (btnCerrarComprobanteBtn) btnCerrarComprobanteBtn.addEventListener('click', cerrarModalComprobante);
if (btnImprimirComprobante) {
    btnImprimirComprobante.addEventListener('click', () => window.print());
}

window.addEventListener('click', (event) => {
    if (event.target === modalProducto) cerrarModal();
    if (event.target === modalCliente) cerrarModalCliente();
    if (event.target === modalComprobante) cerrarModalComprobante();
});

window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        if (modalProducto && modalProducto.style.display === 'flex') cerrarModal();
        if (modalCliente && modalCliente.style.display === 'flex') cerrarModalCliente();
        if (modalComprobante && modalComprobante.style.display === 'flex') cerrarModalComprobante();
    }
});

// ==========================================
// INICIALIZACIÓN
// ==========================================
cargarConfiguracionNegocio().finally(() => {
    sincronizarMarcaUI();
    cargarCategoriasSelect();
    navegarA(window.location.hash || '#inicio', false);
});

async function cargarAnaliticaLQM() {
    const tbody = document.getElementById('tabla-lqm');
    if (!tbody) return;

    try {
        const res = await fetch('/api/lqm/predicciones');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = await res.json();
        const lista = Array.isArray(data) ? data : (data.analisis || []);

        if (lista.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">Sin datos suficientes en Kardex para proyectar.</td></tr>';
            return;
        }

        tbody.innerHTML = lista.map(item => {
            const nombre = item.producto || 'Producto';
            const stockActual = item.stockActual ?? 0;
            const demandaManana = item.demandaProyectadaManana ?? 0;
            const stockMin = item.stockMinimoDinamico ?? 0;
            const sugerencia = item.sugerenciaProduccion ?? 0;
            const margen = item.margenBrutoPorcentaje ?? 0;

            const badgeSugerencia = sugerencia > 0 || item.alerta === 'REABASTECER'
                ? `<span style="color:#b91c1c; font-weight:bold;">${sugerencia > 0 ? `+${Math.ceil(sugerencia)} unds` : 'Reabastecer'}</span>`
                : `<span style="color:#15803d; font-weight:bold;">Óptimo (0)</span>`;

            const colorMargen = margen < 0 ? 'color:#b91c1c; font-weight:bold;' : 'color:#15803d;';

            return `
                <tr>
                    <td><strong>${nombre}</strong></td>
                    <td>${stockActual} unds</td>
                    <td>${Number(demandaManana).toFixed(0)} unds</td>
                    <td>${Math.ceil(stockMin)} unds</td>
                    <td>${badgeSugerencia}</td>
                    <td style="${colorMargen}">${Number(margen).toFixed(2)}%</td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        console.error('Error al cargar analítica LQM:', error);
        tbody.innerHTML = `<tr><td colspan="6" style="color:#b91c1c;">No se pudo conectar con el servicio LQM (${error.message}).</td></tr>`;
    }
}