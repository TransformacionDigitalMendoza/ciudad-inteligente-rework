document.addEventListener("DOMContentLoaded", function () {
    let videos = document.querySelectorAll("video");

    let observer = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    let video = entry.target;
                    video.setAttribute("preload", "auto"); // Carga el video solo cuando sea visible
                    observer.unobserve(video);
                }
            });
        },
        { threshold: 0.5 }
    );

    videos.forEach((video) => {
        observer.observe(video);
    });
});
