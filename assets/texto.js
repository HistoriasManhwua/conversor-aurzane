/* Herramientas de texto: mayúsculas y minúsculas, contador de palabras y codificar (Base64 y URL). Modo en <body data-modo> */
(function () {
  var $ = function (id) { return document.getElementById(id); }, modo = document.body.dataset.modo, t = $('texto'), est = $('estado');
  var PEQ = /^(a|al|ante|bajo|con|contra|de|del|desde|e|el|en|entre|hacia|hasta|la|las|lo|los|ni|o|para|por|que|se|según|sin|so|sobre|tras|u|un|una|y)$/;
  function titulo(s) { var i = 0; return s.toLowerCase().replace(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu, function (w) { var r = i++ && PEQ.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1); return r; }); }
  function oracion(s) { return s.toLowerCase().replace(/(^\s*|[.!?¡¿]\s+|\n\s*)(\p{L})/gu, function (m, a, b) { return a + b.toUpperCase(); }); }
  var OPS = {
    may: function (s) { return s.toLocaleUpperCase('es'); }, min: function (s) { return s.toLocaleLowerCase('es'); }, tit: titulo, ora: oracion,
    acentos: function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC'); },
    alt: function (s) { var i = 0; return s.replace(/\p{L}/gu, function (c) { return i++ % 2 ? c.toUpperCase() : c.toLowerCase(); }); },
    espacios: function (s) { return s.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim(); },
    b64e: function (s) { return btoa(String.fromCharCode.apply(null, new TextEncoder().encode(s))); },
    b64d: function (s) { var b = atob(s.trim()), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new TextDecoder().decode(u); },
    urle: function (s) { return encodeURIComponent(s); }, urld: function (s) { return decodeURIComponent(s.replace(/\+/g, ' ')); }
  };
  function contar() {
    var s = t.value, pal = (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length, frases = (s.match(/[^.!?]+[.!?]+/g) || []).length || (s.trim() ? 1 : 0);
    var c = { pal: pal, car: [...s].length, sin: [...s.replace(/\s/g, '')].length, fra: s.trim() ? frases : 0, par: s.trim() ? s.trim().split(/\n\s*\n/).length : 0, lec: Math.max(pal ? 1 : 0, Math.round(pal / 200)) };
    Object.keys(c).forEach(function (k) { if ($('c-' + k)) $('c-' + k).textContent = c[k].toLocaleString('es-ES'); });
    if ($('densidad')) {
      var f = {}; (s.toLowerCase().match(/\p{L}{4,}/gu) || []).forEach(function (w) { f[w] = (f[w] || 0) + 1; });
      var top = Object.keys(f).sort(function (a, b) { return f[b] - f[a]; }).slice(0, 8);
      $('densidad').innerHTML = top.length ? top.map(function (w) { return '<li><b>' + w.replace(/</g, '') + '</b><span>' + f[w] + ' veces</span></li>'; }).join('') : '<li class="vacio">Las palabras que más repites aparecerán aquí.</li>';
    }
  }
  [].forEach.call(document.querySelectorAll('[data-op]'), function (b) {
    b.onclick = function () { try { t.value = OPS[b.dataset.op](t.value); contar(); CV.estado(est, 'Hecho. Puedes copiar el texto.'); } catch (e) { CV.estado(est, 'Ese texto no está bien codificado.', true); } };
  });
  $('copiar').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(function () { CV.estado(est, 'Copiado.'); }, function () { t.select(); CV.estado(est, 'Pulsa Ctrl+C para copiar.', true); }); };
  $('bajarTxt') && ($('bajarTxt').onclick = function () { CV.bajar(new Blob([t.value], { type: 'text/plain;charset=utf-8' }), 'texto.txt'); });
  $('vaciar').onclick = function () { t.value = ''; contar(); t.focus(); };
  t.addEventListener('input', contar); contar();
})();
