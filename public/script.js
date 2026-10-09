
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