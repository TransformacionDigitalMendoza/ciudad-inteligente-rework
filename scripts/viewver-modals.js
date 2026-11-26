/*
 * Abre dentro de un modal los enlaces marcados con data-modal-target="<id del dialog>".
 *   - PDFs y tableros: el href del enlace se carga en el iframe del modal.
 *   - data-modal-title (opcional): cambia el título del modal.
 * Los modales viven dentro de #modals-root.
 */
(function () {
  var root = document.getElementById('modals-root');
  if (!root) return;
  var supported = typeof HTMLDialogElement === 'function';
  if (!supported) return; // sin soporte: los enlaces siguen funcionando normal

  function safeUrl(href) {
    try { return encodeURI(decodeURI(href)); } catch (e) { return href; }
  }

  function openFrom(link) {
    var dlg = document.getElementById(link.getAttribute('data-modal-target'));
    if (!dlg || !dlg.classList.contains('viewer-modal')) return false;

    var url = safeUrl(link.getAttribute('href'));
    var frame = dlg.querySelector('.viewer-modal__frame');
    var ext = dlg.querySelector('.viewer-modal__ext');
    var title = dlg.querySelector('.viewer-modal__title');
    var customTitle = link.getAttribute('data-modal-title');

    if (customTitle && title) title.textContent = customTitle;
    if (ext) ext.href = url;
    frame.src = /\.pdf($|[?#])/i.test(url) ? url + '#toolbar=1&navpanes=0' : url;

    document.documentElement.style.overflow = 'hidden';
    dlg.showModal();
    return true;
  }

  // Al cerrar: se libera el contenido y se devuelve el scroll.
  root.querySelectorAll('.viewer-modal').forEach(function (dlg) {
    dlg.addEventListener('close', function () {
      dlg.querySelector('.viewer-modal__frame').removeAttribute('src');
      document.documentElement.style.overflow = '';
    });
  });

  // Captura en window: corre antes que page-transition.js u otros listeners de enlaces.
  window.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;

    var link = t.closest('a[data-modal-target]');
    if (link) {
      // Ctrl/Cmd/Shift: comportamiento nativo (nueva pestaña/ventana)
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
      if (openFrom(link)) { e.preventDefault(); e.stopPropagation(); }
      return;
    }

    var closeBtn = t.closest('[data-modal-close]');
    if (closeBtn) { closeBtn.closest('dialog').close(); return; }

    // Clic en el fondo (backdrop) de un modal visor
    if (t.classList && t.classList.contains('viewer-modal')) t.close();
  }, true);
})();