document.querySelector('.toggle-button').addEventListener('click', function() {
    var fifthSection = document.querySelector('.fifth');
    
    // Cambiar entre expandir y contraer la sección
    if (fifthSection.classList.contains('show')) {
      fifthSection.classList.remove('show'); // Colapsar la sección
      this.textContent = 'Reuniones del comité'; // Cambiar el texto del botón
    } else {
      fifthSection.classList.add('show'); // Expandir la sección
      this.textContent = 'Ocultar reuniones'; // Cambiar el texto del botón
      
      // Desplazar la vista al comienzo de la sección utilizando scrollIntoView
      document.getElementById('fifth-section').scrollIntoView({
        behavior: 'smooth', // Desplazamiento suave
        block: 'start' // Asegurarse de que se alinee al principio de la sección
      });
    }
  });
  