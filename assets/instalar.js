/* Botones «Instalar app» (Chrome, Edge, Android) y registro del modo sin conexión */
(function () {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(function () {});
  var aviso = null, ver = function (v) { [].forEach.call(document.querySelectorAll('[data-instalar]'), function (b) { b.hidden = !v; }); };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); aviso = e; ver(true); });
  window.addEventListener('appinstalled', function () { aviso = null; ver(false); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-instalar]') || !aviso) return;
    aviso.prompt(); aviso.userChoice.finally(function () { aviso = null; ver(false); });
  });
})();
