/* Botón «Instalar app» (Chrome, Edge, Android) y registro del modo sin conexión */
(function () {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(function () {});
  var aviso = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); aviso = e; var b = document.getElementById('instalar'); if (b) b.hidden = false; });
  window.addEventListener('appinstalled', function () { var b = document.getElementById('instalar'); if (b) b.hidden = true; aviso = null; });
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#instalar') || !aviso) return;
    aviso.prompt(); aviso.userChoice.finally(function () { aviso = null; document.getElementById('instalar').hidden = true; });
  });
})();
