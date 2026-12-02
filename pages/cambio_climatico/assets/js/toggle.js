    function toggleText() {
      const extraText = document.getElementById('extra-text');
      const button = event.target;
      if (extraText.style.display === 'block') {
        extraText.style.display = 'none';
        button.textContent = 'Ver más';
      } else {
        extraText.style.display = 'block';
        button.textContent = 'Ver menos';
      }
    }