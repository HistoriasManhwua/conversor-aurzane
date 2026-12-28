/* Aviso de cookies y Modo de consentimiento de Google: hasta que el visitante acepta, Google Analytics no guarda cookies */
(function () {
  var K = 'cva-consent', v = null; try { v = localStorage.getItem(K); } catch (e) {}
  function aplicar(si) { gtag('consent', 'update', { analytics_storage: si ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }); }
  if (v) { aplicar(v === 'si'); return; }
  function aviso() {
    var d = document.createElement('div'); d.className = 'cookies'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Aviso de cookies');
    d.innerHTML = '<p>Usamos cookies de Google Analytics solo para contar visitas y mejorar la web, si nos dejas. Tus archivos nunca se envían a ningún sitio. <a href="' + (window.CV ? CV.raiz : '/') + 'privacidad/">Más información</a></p>' +
      '<div><button type="button" class="boton sec" data-c="no">Rechazar</button><button type="button" class="boton" data-c="si">Aceptar</button></div>';
    d.onclick = function (e) { var c = e.target.dataset && e.target.dataset.c; if (!c) return; try { localStorage.setItem(K, c); } catch (x) {} aplicar(c === 'si'); d.remove(); };
    document.body.appendChild(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aviso); else aviso();
})();
