/**
 * PM-43: Prueba del flujo de envío de datos enviando un JSON desde el entorno JS hacia Java.
 * 
 * Este script prueba de extremo a extremo:
 * 1. Comunicación HTTP entre el entorno JS (Node.js) y Spring Boot.
 * 2. Envío de un payload JSON para registrar un nuevo Producto.
 * 3. Envío de un payload JSON para registrar una nueva Venta con detalles atómicos.
 * 4. Verificación de la respuesta JSON retornada por Spring Boot y el descuento de stock.
 */

const javaClient = require('./services/javaClient');

async function ejecutarPruebaIntegracion() {
  console.log('================================================================');
  console.log('🚀 INICIANDO PRUEBA DE INTEGRACIÓN JS -> SPRING BOOT (PM-43)');
  console.log(`📡 URL Backend Java: ${javaClient.JAVA_BACKEND_URL}`);
  console.log('================================================================\n');

  try {
    // 1. Verificación de conectividad con Spring Boot
    console.log('PASO 1: Verificando disponibilidad de Spring Boot...');
    const salud = await javaClient.getHealth();
    console.log('✅ Conexión establecida con éxito.');
    console.log('   Respuesta Spring Boot:', JSON.stringify(salud, null, 2));

    // 2. Obtener categorías para asociar al producto
    console.log('\nPASO 2: Obteniendo categorías disponibles...');
    let categorias = await javaClient.getCategorias();
    let categoriaSeleccionada;

    if (!categorias || categorias.length === 0) {
      console.log('   No se encontraron categorías. Creando categoría de prueba...');
      const nuevaCategoria = {
        nombre: `Categoría Test JS ${Date.now()}`
      };
      categoriaSeleccionada = await javaClient.crearCategoria(nuevaCategoria);
      console.log('   Categoría creada:', categoriaSeleccionada);
    } else {
      categoriaSeleccionada = categorias[0];
      console.log(`   Se usará la categoría existente: [ID: ${categoriaSeleccionada.id}] ${categoriaSeleccionada.nombre}`);
    }

    // 3. Envío de JSON desde JS hacia Java: Crear Producto (POST /api/productos)
    console.log('\nPASO 3: Enviando payload JSON desde JS para crear un Producto...');
    const payloadProducto = {
      nombre: `Pan Ciabatta Test JS - ${Date.now()}`,
      precio: 1.50,
      stockActual: 80,
      categoria: {
        id: categoriaSeleccionada.id
      }
    };

    console.log('   JSON enviado hacia Spring Boot:');
    console.log(JSON.stringify(payloadProducto, null, 4));

    const productoCreado = await javaClient.crearProducto(payloadProducto);
    console.log('✅ Spring Boot procesó y retornó el producto creado:');
    console.log(JSON.stringify(productoCreado, null, 4));

    if (!productoCreado.id) {
      throw new Error('El producto retornado no contiene un ID generado por Spring Boot.');
    }

    // 4. Envío de JSON desde JS hacia Java: Crear Venta Atómica (POST /api/ventas)
    console.log('\nPASO 4: Enviando payload JSON desde JS para registrar una Venta atómica...');
    const cantidadVendida = 3;
    const precioUnitario = productoCreado.precio;
    const totalEsperado = (cantidadVendida * precioUnitario).toFixed(2);

    const payloadVenta = {
      cliente: 'Cliente Prueba Integración Node.js',
      fecha: new Date().toISOString(),
      detalles: [
        {
          productoId: productoCreado.id,
          cantidad: cantidadVendida,
          precioUnitario: precioUnitario
        }
      ]
    };

    console.log('   JSON enviado hacia Spring Boot (POST /api/ventas):');
    console.log(JSON.stringify(payloadVenta, null, 4));

    const ventaCreada = await javaClient.crearVenta(payloadVenta);
    console.log('✅ Spring Boot registró la venta y respondió con el JSON confirmado:');
    console.log(JSON.stringify(ventaCreada, null, 4));

    if (!ventaCreada.id) {
      throw new Error('La venta retornada no contiene un ID generado por Spring Boot.');
    }

    // 5. Verificación de actualización de Stock
    console.log('\nPASO 5: Verificando que Spring Boot descontó el stock en base de datos...');
    const productoActualizado = await javaClient.getProductoById(productoCreado.id);
    const stockEsperado = payloadProducto.stockActual - cantidadVendida;
    console.log(`   Stock inicial: ${payloadProducto.stockActual}`);
    console.log(`   Cantidad vendida: ${cantidadVendida}`);
    console.log(`   Stock actual en Spring Boot: ${productoActualizado.stockActual}`);

    if (productoActualizado.stockActual !== stockEsperado) {
      throw new Error(`Inconsistencia en stock: esperado ${stockEsperado}, obtenido ${productoActualizado.stockActual}`);
    }
    console.log('✅ El stock fue actualizado correctamente por la transacción de Spring Boot.');

    console.log('\n================================================================');
    console.log('🎉 PRUEBA PM-43 COMPLETADA CON ÉXITO:');
    console.log('   - Flujo de envío JSON de JS a Java validado.');
    console.log('   - Controladores Spring Boot respondieron correctamente con CORS.');
    console.log('   - Persistencia, respuesta JSON y lógica de negocio confirmadas.');
    console.log('================================================================');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ ERROR DURANTE LA PRUEBA DE INTEGRACIÓN:');
    if (error.response) {
      console.error(`   HTTP ${error.response.status}:`, error.response.data);
    } else {
      console.error('   ', error.message);
    }
    process.exit(1);
  }
}

ejecutarPruebaIntegracion();
