
  const modal = document.getElementById("myModal");
  const iframe = document.getElementById("iframeContainer");
  const openModalBtn = document.getElementById("openModalBtn");
  const closeModalBtn = document.querySelector(".close");

  // Función para abrir el modal y cargar la URL
  function openModal() {
    modal.style.display = "block";
    iframe.src = "https://survey123.arcgis.com/share/14979b12b2c54f7d9f245759326cc147?portalUrl=https://webgis.ciudaddemendoza.gob.ar/portal"; // Cambia esta URL por la tuya
  }

  // Mostrar el modal automáticamente al cargar la página
  window.onload = function() {
    openModal(); // Se abre automáticamente al cargar
  }

  // Botón para abrir el modal manualmente
  openModalBtn.onclick = function() {
    openModal(); // Se puede abrir de nuevo al hacer clic en el botón
  }

  // Cerrar el modal al hacer clic en la X
  closeModalBtn.onclick = function() {
    modal.style.display = "none";
    iframe.src = ""; // Limpiar iframe para evitar que siga cargado en segundo plano
  }

  // Opcional: cerrar el modal al hacer clic fuera del contenido (background)
  window.onclick = function(event) {
    if (event.target == modal) {
      modal.style.display = "none";
      iframe.src = ""; // Limpiar iframe al cerrar
    }
  }
