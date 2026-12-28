/* Compartir: la herramienta en redes sociales (enlaces normales, sin botones de terceros que rastreen) y el archivo resultado
   directamente desde el móvil (WhatsApp, Telegram, correo…) con el menú de compartir del propio teléfono */
(function () {
  function iniciar() {
    [].forEach.call(document.querySelectorAll('[data-compartir]'), function (caja) {
      var url = caja.dataset.url || location.href.split('#')[0].split('?')[0], txt = caja.dataset.texto || document.title, e = encodeURIComponent;
      var R = { whatsapp: 'https://wa.me/?text=' + e(txt + ' ' + url), telegram: 'https://t.me/share/url?url=' + e(url) + '&text=' + e(txt), facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + e(url),
        x: 'https://twitter.com/intent/tweet?url=' + e(url) + '&text=' + e(txt), linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + e(url), reddit: 'https://www.reddit.com/submit?url=' + e(url) + '&title=' + e(txt),
        pinterest: 'https://www.pinterest.com/pin/create/button/?url=' + e(url) + '&description=' + e(txt), correo: 'mailto:?subject=' + e(txt) + '&body=' + e(txt + '\n\n' + url) };
      [].forEach.call(caja.querySelectorAll('a[data-red]'), function (a) { a.href = R[a.dataset.red]; a.target = '_blank'; a.rel = 'noopener'; });
      var copiar = caja.querySelector('[data-copiar]'); if (copiar) copiar.onclick = function () { navigator.clipboard.writeText(url).then(function () { copiar.textContent = 'Enlace copiado'; setTimeout(function () { copiar.textContent = 'Copiar enlace'; }, 2000); }); };
      var mas = caja.querySelector('[data-nativo]'); if (mas) { if (navigator.share) { mas.hidden = false; mas.onclick = function () { navigator.share({ title: txt, text: txt, url: url }).catch(function () {}); }; } }
    });
    // compartir el archivo convertido (móvil): aparece después de cada descarga
    var est = document.getElementById('estado');
    if (est && window.CV && navigator.canShare) CV.alBajar = function (blob, nombre) {
      var f; try { f = new File([blob], nombre, { type: blob.type || 'application/octet-stream' }); } catch (x) { return; }
      if (!navigator.canShare({ files: [f] })) return;
      var b = document.getElementById('compartirArchivo'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'compartirArchivo'; b.className = 'boton sec'; b.textContent = 'Enviar el archivo (WhatsApp, correo…)'; est.insertAdjacentElement('afterend', b); }
      b.onclick = function () { navigator.share({ files: [f], title: nombre }).catch(function () {}); };
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
