const botones = document.querySelectorAll('button[data-ventana]');
    const overlay = document.getElementById('overlay');
    const ventanas = document.querySelectorAll('.mini-ventana');

    botones.forEach(boton => {
      boton.addEventListener('click', () => {
        const idVentana = boton.getAttribute('data-ventana');
        document.getElementById(idVentana).style.display = 'block';
        overlay.style.display = 'block';
      });
    });

    document.querySelectorAll('.cerrar').forEach(cerrarBtn => {
      cerrarBtn.addEventListener('click', () => {
        cerrarTodasLasVentanas();
      });
    });

    overlay.addEventListener('click', cerrarTodasLasVentanas);

    function cerrarTodasLasVentanas() {
      ventanas.forEach(ventana => ventana.style.display = 'none');
      overlay.style.display = 'none';
    }