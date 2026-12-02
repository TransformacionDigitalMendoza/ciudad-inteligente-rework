document.addEventListener("DOMContentLoaded", function () {
    const videos = document.querySelectorAll("video"); // Selecciona todos los videos

    // Configuración del Intersection Observer
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                const video = entry.target; // El video actual en el loop
                
                if (entry.isIntersecting) {
                    video.play(); // Reproduce el video si está en pantalla
                } else {
                    video.pause(); // Pausa el video si sale de la pantalla
                }
            });
        },
        { threshold: 0.5 } // Se activa cuando al menos el 50% del video es visible
    );

    // Observa cada video en la página
    videos.forEach((video) => observer.observe(video));
});
