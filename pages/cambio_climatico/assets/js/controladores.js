document.querySelectorAll('.video-wrapper').forEach((wrapper) => {
  const video = wrapper.querySelector('.video-player');
  const playButton = wrapper.querySelector('.play-btn');
  const playIcon = playButton.querySelector('i');
  const progressBar = wrapper.querySelector('.progress-bar');

  // Reproducir o pausar el video
  playButton.addEventListener('click', () => {
    if (video.paused) {
      video.play();
      playIcon.classList.remove('fa-play');
      playIcon.classList.add('fa-pause');
    } else {
      video.pause();
      playIcon.classList.remove('fa-pause');
      playIcon.classList.add('fa-play');
    }
  });

  // Actualizar la barra de progreso mientras el video se reproduce
  video.addEventListener('timeupdate', () => {
    const progress = (video.currentTime / video.duration) * 100;
    progressBar.value = progress || 0;
  });

  // Cambiar la posición del video al mover el slider
  progressBar.addEventListener('input', () => {
    const seekTime = (progressBar.value / 100) * video.duration;
    video.currentTime = seekTime;
  });

  // Cambiar el ícono del botón al pausar o finalizar el video
  video.addEventListener('pause', () => {
    playIcon.classList.remove('fa-pause');
    playIcon.classList.add('fa-play');
  });

  video.addEventListener('ended', () => {
    playIcon.classList.remove('fa-pause');
    playIcon.classList.add('fa-play');
  });
});
