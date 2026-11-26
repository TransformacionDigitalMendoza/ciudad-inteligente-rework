/* Abre los enlaces marcados con [data-pdf-modal] dentro de un modal con visor. */
(function () {
  var dlg = document.getElementById('pdf-modal');
  if (!dlg || typeof dlg.showModal !== 'function') return; // sin soporte: queda el enlace normal

  var frame = document.getElementById('pdf-modal-frame');
  var title = document.getElementById('pdf-modal-title');
  var ext = document.getElementById('pdf-modal-ext');

  function open(a) {
    var url = encodeURI(decodeURI(a.getAttribute('href')));
    title.textContent = a.getAttribute('data-pdf-title') || a.textContent.trim();
    ext.href = url;
    frame.src = url + '#toolbar=1&navpanes=0';
    document.documentElement.style.overflow = 'hidden';
    dlg.showModal();
  }

  function close() { dlg.close(); }

  dlg.addEventListener('close', function () {
    frame.removeAttribute('src'); // libera el documento
    document.documentElement.style.overflow = '';
  });

  // Captura en window: corre antes que page-transition.js u otros listeners de enlaces.
  window.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-pdf-modal]');
    if (a) {
      // Ctrl/Cmd/Shift/clic medio: comportamiento nativo del navegador
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      e.stopPropagation();
      open(a);
      return;
    }
    if (e.target.closest && e.target.closest('[data-pdf-close]')) { close(); return; }
    if (e.target === dlg) close(); // clic en el fondo
  }, true);
})();