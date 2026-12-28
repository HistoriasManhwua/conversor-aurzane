/* Conviértelo: utilidades comunes. Todo ocurre en el navegador: ningún archivo se envía a ningún servidor. */
(function () {
  var C = window.CV = {};
  C.raiz = (document.currentScript && document.currentScript.src || '').replace(/assets\/comun\.js.*$/, '');   // funciona en un dominio propio y en usuario.github.io/web/
  C.peso = function (b) { return b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'; };
  C.bajar = function (blob, nombre) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    C.ultimo = { blob: blob, nombre: nombre }; if (C.alBajar) C.alBajar(blob, nombre);
    try { document.dispatchEvent(new CustomEvent('cv:descarga', { detail: { nombre: nombre, peso: blob.size } })); } catch (e) { }
  };
  C.base = function (n) { return n.replace(/\.[^.]+$/, ''); };
  C.cargar = function (src) {
    return new Promise(function (ok, ko) {
      if (document.querySelector('script[data-src="' + src + '"]')) return ok();
      var s = document.createElement('script'); s.src = src; s.dataset.src = src; s.onload = ok; s.onerror = function () { ko(new Error('No se pudo cargar ' + src)); };
      document.head.appendChild(s);
    });
  };
  /* zona de soltar: clic, teclado, arrastrar y pegar */
  C.zona = function (el, input, alRecibir) {
    el.addEventListener('click', function () { input.click(); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    input.addEventListener('change', function () { if (input.files.length) alRecibir([].slice.call(input.files)); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (t) { el.addEventListener(t, function (e) { e.preventDefault(); el.classList.add('encima'); }); });
    ['dragleave', 'drop'].forEach(function (t) { el.addEventListener(t, function (e) { e.preventDefault(); el.classList.remove('encima'); }); });
    el.addEventListener('drop', function (e) { var f = [].slice.call(e.dataTransfer.files || []); if (f.length) alRecibir(f); });
    document.addEventListener('paste', function (e) { var f = [].slice.call((e.clipboardData && e.clipboardData.files) || []); if (f.length) alRecibir(f); });
    C.recoger().then(function (f) { if (f && f.length) alRecibir(f); });
  };
  /* paso de archivos desde la portada a la herramienta (se guardan un momento en este navegador, nunca fuera) */
  function bd() {
    return new Promise(function (ok, ko) {
      if (!window.indexedDB) return ko();
      var r = indexedDB.open('conviertelo', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('p'); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = ko;
    });
  }
  C.dejar = function (files) {
    return bd().then(function (db) {
      return new Promise(function (ok) { var t = db.transaction('p', 'readwrite'); t.objectStore('p').put(files, 'f'); t.oncomplete = ok; t.onerror = ok; });
    })['catch'](function () {});
  };
  C.recoger = function () {
    return bd().then(function (db) {
      return new Promise(function (ok) {
        var t = db.transaction('p', 'readwrite'), s = t.objectStore('p'), r = s.get('f');
        r.onsuccess = function () { s['delete']('f'); ok(r.result); }; r.onerror = function () { ok(null); };
      });
    })['catch'](function () { return null; });
  };
  /* PDF: pdf-lib para crear y editar, pdf.js para dibujar las páginas */
  C.pdflib = function () { return C.cargar(C.raiz + 'vendor/pdf-lib.min.js'); };
  C.pdfjs = function () {
    return C.cargar(C.raiz + 'vendor/pdf.min.js').then(function () { pdfjsLib.GlobalWorkerOptions.workerSrc = C.raiz + 'vendor/pdf.worker.min.js'; return pdfjsLib; });
  };
  C.esPdf = function (f) { return f.type === 'application/pdf' || /\.pdf$/i.test(f.name); };
  C.zip = function (archivos, nombre) {   // archivos: [{n, b}]
    return C.cargar(C.raiz + 'vendor/jszip.min.js').then(function () { var z = new JSZip(); archivos.forEach(function (a) { z.file(a.n, a.b); }); return z.generateAsync({ type: 'blob' }); })
      .then(function (b) { C.bajar(b, nombre); });
  };
  /* dibuja una página de un PDF de pdf.js en un lienzo, a la escala pedida */
  C.dibujar = function (pag, escala, rot) {
    var vp = pag.getViewport({ scale: escala, rotation: ((pag.rotate || 0) + (rot || 0)) % 360 }), c = document.createElement('canvas');
    c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    return pag.render({ canvasContext: x, viewport: vp }).promise.then(function () { return c; });
  };
  C.aBlob = function (c, tipo, q) { return new Promise(function (ok) { c.toBlob(ok, tipo, q); }); };
  /* menús de la cabecera: también se abren tocando (móvil) y se cierran con Escape */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.menu>button');
    [].forEach.call(document.querySelectorAll('.menu.abierto'), function (m) { if (!b || m !== b.parentNode) { m.classList.remove('abierto'); m.firstElementChild.setAttribute('aria-expanded', 'false'); } });
    if (b) { var m = b.parentNode, ab = m.classList.toggle('abierto'); b.setAttribute('aria-expanded', ab); }
  });
  // menú del móvil: botón de tres rayas que abre el menú completo, con cada categoría desplegable
  document.addEventListener('click', function (e) {
    var h = e.target.closest && e.target.closest('#hamb'); if (!h) return;
    var ab = document.body.classList.toggle('menu-movil'); h.setAttribute('aria-expanded', ab); h.setAttribute('aria-label', ab ? 'Cerrar el menú' : 'Abrir el menú');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { document.body.classList.remove('menu-movil'); var h = document.getElementById('hamb'); if (h) h.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') [].forEach.call(document.querySelectorAll('.menu.abierto'), function (m) { m.classList.remove('abierto'); }); });
  C.estado = function (el, txt, error) { el.textContent = txt; el.classList.toggle('error', !!error); };
})();
