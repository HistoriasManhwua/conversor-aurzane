/* Conviértelo: utilidades comunes. Todo ocurre en el navegador: ningún archivo se envía a ningún servidor. */
(function () {
  var C = window.CV = {};
  C.raiz = (document.currentScript && document.currentScript.src || '').replace(/assets\/comun\.js.*$/, '');   // funciona en un dominio propio y en usuario.github.io/web/
  C.peso = function (b) { return b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(0) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'; };
  C.bajar = function (blob, nombre) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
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
  C.estado = function (el, txt, error) { el.textContent = txt; el.classList.toggle('error', !!error); };
})();
