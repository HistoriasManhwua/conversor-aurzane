/* Más herramientas de texto: comparar, ordenar líneas, buscar y reemplazar, limpiar, letras bonitas, lorem ipsum, texto a voz,
   dictado, códigos QR (crear y leer), contraseñas, hash, UUID, JSON, CSV y JSON, y URL amigable. Todo en tu navegador. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, modo = document.body.dataset.modo, est = $('estado');
  function copiar(t, msg) { navigator.clipboard.writeText(t).then(function () { CV.estado(est, msg || 'Copiado al portapapeles.'); }); }
  function salida(t) { $('salida').value = t; }
  if ($('copiarSalida')) $('copiarSalida').onclick = function () { copiar($('salida').value); };
  if ($('bajarSalida')) $('bajarSalida').onclick = function () { CV.bajar(new Blob([$('salida').value], { type: 'text/plain;charset=utf-8' }), ($('bajarSalida').dataset.nombre || 'texto.txt')); };
  var vivo = function (f) { [].forEach.call(document.querySelectorAll('.zona textarea:not(#salida), .zona input, .zona select'), function (e) { e.addEventListener('input', f); }); f(); };

  if (modo === 'comparar') {
    function dif() {
      var A = $('textoA').value.split(/(\s+)/), B = $('textoB').value.split(/(\s+)/), n = A.length, m = B.length, v = $('difTexto'); v.innerHTML = '';
      if (n * m > 2.5e7) return CV.estado(est, 'Los textos son muy largos para compararlos palabra a palabra. Prueba por partes.', true);
      var L = []; for (var i = 0; i <= n; i++) L.push(new Uint32Array(m + 1));
      for (i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      var mas = 0, menos = 0; i = 0; j = 0;
      var put = function (t, s) { var e = document.createElement(t); e.textContent = s; v.appendChild(e); if (s.trim()) { if (t === 'ins') mas++; if (t === 'del') menos++; } };
      while (i < n && j < m) { if (A[i] === B[j]) { put('span', A[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) put('del', A[i++]); else put('ins', B[j++]); }
      while (i < n) put('del', A[i++]); while (j < m) put('ins', B[j++]);
      CV.estado(est, !$('textoA').value && !$('textoB').value ? 'Pega los dos textos.' : mas || menos ? mas + ' palabras añadidas (en verde) y ' + menos + ' quitadas (en rojo).' : 'Los dos textos son iguales.');
    }
    vivo(dif);
  }

  if (modo === 'lineas') {
    vivo(function () {
      var l = $('texto').value.split(/\r?\n/), o = $('orden').value, cmp = new Intl.Collator('es', { numeric: true, sensitivity: 'base' });
      if ($('vacias').checked) l = l.filter(function (x) { return x.trim(); });
      if ($('recortar').checked) l = l.map(function (x) { return x.trim(); });
      var antes = l.length; if ($('duplicadas').checked) { var vis = {}; l = l.filter(function (x) { var k = $('mayus').checked ? x : x.toLowerCase(); if (vis[k]) return false; vis[k] = 1; return true; }); }
      if (o === 'az') l.sort(cmp.compare); else if (o === 'za') l.sort(function (a, b) { return cmp.compare(b, a); }); else if (o === 'largo') l.sort(function (a, b) { return a.length - b.length; }); else if (o === 'invertir') l.reverse(); else if (o === 'azar') for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; }
      if ($('numerar').checked) l = l.map(function (x, i) { return (i + 1) + '. ' + x; });
      salida(l.join('\n')); CV.estado(est, l.length + ' líneas' + (antes > l.length ? ' (' + (antes - l.length) + ' repetidas quitadas)' : '') + '.');
    });
  }

  if (modo === 'reemplazar') {
    vivo(function () {
      var t = $('texto').value, b = $('buscar2').value, r = $('reemplazo').value; if (!b) { salida(t); return CV.estado(est, 'Escribe lo que quieres buscar.'); }
      var exp; try { exp = new RegExp($('regex').checked ? b : b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g' + ($('mayus').checked ? '' : 'i') + 'u'); if ($('palabra').checked && !$('regex').checked) exp = new RegExp('(?<![\\p{L}\\p{N}])' + exp.source + '(?![\\p{L}\\p{N}])', exp.flags); }
      catch (e) { return CV.estado(est, 'La expresión regular no es válida: ' + e.message, true); }
      var n = (t.match(exp) || []).length; salida(t.replace(exp, r)); CV.estado(est, n ? n + (n === 1 ? ' coincidencia reemplazada.' : ' coincidencias reemplazadas.') : 'No se encontró «' + b + '».', !n);
    });
  }

  if (modo === 'limpiar') {
    vivo(function () {
      var t = $('texto').value, ops = 0;
      if ($('saltos').checked) { t = t.replace(/([^\n])\n(?!\n)/g, '$1 '); ops++; }
      if ($('parrafos').checked) t = t.replace(/\n{3,}/g, '\n\n');
      if ($('espacios').checked) t = t.replace(/[ \t\u00A0]+/g, ' ').replace(/ *\n */g, '\n');
      if ($('comillas').checked) t = t.replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...');
      if ($('emojis').checked) t = t.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '');
      if ($('html').checked) { var d = document.createElement('div'); d.innerHTML = t.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ''); t = d.textContent; }
      if ($('invisibles').checked) t = t.replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, '');
      salida(t.trim()); CV.estado(est, t.trim().length + ' caracteres.');
    });
  }

  if (modo === 'bonitas') {
    var base = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    function mapa(a, A, n) { return function (s) { return [...s].map(function (c) { var i = base.indexOf(c); if (i < 0) return c; var cp = i < 26 ? a + i : i < 52 ? A + i - 26 : n === null ? null : n + i - 52; return cp === null ? c : String.fromCodePoint(cp); }).join(''); }; }
    var EST = [['Negrita', mapa(0x1D41A, 0x1D400, 0x1D7CE)], ['Cursiva', function (s) { return mapa(0x1D44E, 0x1D434, null)(s).replace(/\u{1D455}/gu, 'ℎ'); }], ['Negrita cursiva', mapa(0x1D482, 0x1D468, null)], ['Sin serifa negrita', mapa(0x1D5EE, 0x1D5D4, 0x1D7EC)], ['Sin serifa cursiva', mapa(0x1D622, 0x1D608, null)],
      ['Manuscrita', mapa(0x1D4EA, 0x1D4D0, null)], ['Gótica', mapa(0x1D586, 0x1D56C, null)], ['Doble trazo', function (s) { return mapa(0x1D552, 0x1D538, 0x1D7D8)(s).replace(/\u{1D53A}/gu, 'ℂ').replace(/\u{1D53F}/gu, 'ℍ').replace(/\u{1D545}/gu, 'ℕ').replace(/\u{1D547}/gu, 'ℙ').replace(/\u{1D548}/gu, 'ℚ').replace(/\u{1D549}/gu, 'ℝ').replace(/\u{1D551}/gu, 'ℤ'); }],
      ['Máquina de escribir', mapa(0x1D68A, 0x1D670, 0x1D7F6)], ['Círculos', function (s) { return [...s].map(function (c) { var i = base.indexOf(c); return i < 0 ? c : i < 26 ? String.fromCodePoint(0x24D0 + i) : i < 52 ? String.fromCodePoint(0x24B6 + i - 26) : c; }).join(''); }],
      ['Tachado', function (s) { return [...s].map(function (c) { return c + '\u0336'; }).join(''); }], ['Subrayado', function (s) { return [...s].map(function (c) { return c + '\u0332'; }).join(''); }], ['Al revés', function (s) { var m = { a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z', '.': '˙', ',': "'", '?': '¿', '!': '¡' }; return [...s.toLowerCase()].reverse().map(function (c) { return m[c] || c; }).join(''); }]];
    vivo(function () {
      var t = $('texto').value || 'Escribe tu texto', l = $('estilos'); l.innerHTML = '';
      EST.forEach(function (e) { var r = e[1](t.normalize('NFD').replace(/[\u0300-\u036f]/g, function (m) { return m; })), b = document.createElement('button'); b.type = 'button'; b.className = 'estilo'; b.innerHTML = '<small></small><span></span>'; b.querySelector('small').textContent = e[0]; b.querySelector('span').textContent = r; b.onclick = function () { copiar(r, e[0] + ' copiada. Pégala en Instagram, TikTok o WhatsApp.'); }; l.appendChild(b); });
    });
  }

  if (modo === 'lorem') {
    var P = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');
    function frase() { var n = 6 + Math.floor(Math.random() * 10), f = []; for (var i = 0; i < n; i++) f.push(P[Math.floor(Math.random() * P.length)]); var s = f.join(' '); return s[0].toUpperCase() + s.slice(1) + '.'; }
    $('generar').onclick = function () {
      var n = Math.max(1, Math.min(200, +$('cuantos').value || 3)), q = $('unidadLorem').value, o = [];
      if (q === 'parrafos') for (var i = 0; i < n; i++) { var p = []; for (var k = 0; k < 4 + Math.floor(Math.random() * 3); k++) p.push(frase()); o.push(p.join(' ')); }
      else if (q === 'frases') for (i = 0; i < n; i++) o.push(frase()); else { var w = []; while (w.length < n) w.push(P[Math.floor(Math.random() * P.length)]); o.push(w.join(' ')); }
      var t = o.join(q === 'parrafos' ? '\n\n' : ' '); if ($('empezar').checked) t = 'Lorem ipsum dolor sit amet, ' + t[0].toLowerCase() + t.slice(1);
      salida(t); CV.estado(est, t.split(/\s+/).length + ' palabras.');
    };
    $('generar').onclick();
  }

  if (modo === 'voz') {
    var s = window.speechSynthesis, voces = [];
    function cargar() { voces = s.getVoices().filter(function (v) { return /^(es|en|pt|fr|it|de)/i.test(v.lang); }).sort(function (a, b) { return (b.lang.indexOf('es') === 0) - (a.lang.indexOf('es') === 0) || a.lang.localeCompare(b.lang); }); $('voz').innerHTML = voces.map(function (v, i) { return '<option value="' + i + '">' + v.name + ' (' + v.lang + ')</option>'; }).join(''); }
    if (!s) { $('hablar').disabled = true; CV.estado(est, 'Tu navegador no puede leer texto en voz alta.', true); }
    else { cargar(); s.onvoiceschanged = cargar;
      $('hablar').onclick = function () { s.cancel(); var u = new SpeechSynthesisUtterance($('texto').value); if (voces[$('voz').value]) { u.voice = voces[$('voz').value]; u.lang = u.voice.lang; } u.rate = +$('velocidad').value; u.pitch = +$('tono').value; u.onend = function () { CV.estado(est, 'Lectura terminada.'); }; s.speak(u); CV.estado(est, 'Leyendo…'); };
      $('pausa').onclick = function () { if (s.paused) { s.resume(); CV.estado(est, 'Leyendo…'); } else { s.pause(); CV.estado(est, 'En pausa.'); } };
      $('parar').onclick = function () { s.cancel(); CV.estado(est, 'Parado.'); }; }
  }

  if (modo === 'dictado') {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, final = '';
    if (!SR) { $('dictar').disabled = true; CV.estado(est, 'Tu navegador no permite el dictado. Usa Chrome o Edge en el ordenador, o Chrome o Safari en el móvil.', true); }
    else $('dictar').onclick = function () {
      if (rec) { rec.stop(); return; }
      rec = new SR(); rec.lang = $('idiomaDictado').value; rec.continuous = true; rec.interimResults = true; final = $('salida').value ? $('salida').value + ' ' : '';
      rec.onresult = function (e) { var prov = ''; for (var i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) final += e.results[i][0].transcript.trim() + ' '; else prov += e.results[i][0].transcript; } salida((final + prov).replace(/\s+([.,;:?!])/g, '$1')); };
      rec.onerror = function (e) { CV.estado(est, e.error === 'not-allowed' ? 'No se dio permiso al micrófono.' : 'Se cortó el dictado (' + e.error + '). Pulsa otra vez para seguir.', true); };
      rec.onend = function () { rec = null; $('dictar').textContent = '● Empezar a dictar'; $('dictar').classList.remove('grabando'); CV.estado(est, 'Dictado parado. Puedes corregir el texto y copiarlo.'); };
      rec.start(); this.textContent = '■ Parar'; this.classList.add('grabando'); CV.estado(est, 'Habla con normalidad. Di «punto» o «coma» para la puntuación.');
    };
  }

  if (modo === 'qr') {
    var ultimo = null;
    function contenido() {
      var t = $('tipoQr').value, v = function (id) { return ($(id) || {}).value || ''; };
      if (t === 'wifi') return 'WIFI:T:' + v('qrSeg') + ';S:' + v('qrRed').replace(/([\\;,:"])/g, '\\$1') + ';P:' + v('qrClave').replace(/([\\;,:"])/g, '\\$1') + ';;';
      if (t === 'tel') return 'tel:' + v('qrTexto').replace(/\s/g, ''); if (t === 'email') return 'mailto:' + v('qrTexto'); if (t === 'whatsapp') return 'https://wa.me/' + v('qrTexto').replace(/[^\d]/g, '');
      return v('qrTexto');
    }
    function pintarQr() {
      ['qrWifi'].forEach(function (id) { $(id).hidden = $('tipoQr').value !== 'wifi'; }); $('qrTextoL').hidden = $('tipoQr').value === 'wifi';
      $('qrTextoL').firstChild.textContent = { texto: 'Enlace o texto', tel: 'Teléfono', email: 'Correo', whatsapp: 'Número de WhatsApp con prefijo (34…)' }[$('tipoQr').value] || 'Texto';
      var c = contenido(); if (!c || c === 'tel:' || c === 'mailto:' || c === 'https://wa.me/') { $('qrLienzo').getContext('2d').clearRect(0, 0, 9999, 9999); return CV.estado(est, 'Escribe el contenido del código.'); }
      qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; var q = qrcode(0, $('nivel').value); q.addData(c); q.make(); var n = q.getModuleCount(), m = 4, tam = +$('tamQr').value, k = Math.floor(tam / (n + m * 2)), cv = $('qrLienzo');
      cv.width = cv.height = k * (n + m * 2); var x = cv.getContext('2d'); x.fillStyle = $('fondoQr').value; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = $('colorQr').value;
      for (var r = 0; r < n; r++) for (var cc = 0; cc < n; cc++) if (q.isDark(r, cc)) x.fillRect((cc + m) * k, (r + m) * k, k, k);
      ultimo = q; CV.estado(est, 'Código listo (' + n + ' × ' + n + ' módulos). Pruébalo con la cámara del móvil antes de imprimirlo.');
    }
    CV.cargar(CV.raiz + 'vendor/qrcode.js').then(function () { vivo(pintarQr); });
    $('bajarPng').onclick = function () { $('qrLienzo').toBlob(function (b) { CV.bajar(b, 'codigo-qr.png'); }); };
    $('bajarSvg').onclick = function () { if (!ultimo) return; var n = ultimo.getModuleCount(), m = 4, d = ''; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (ultimo.isDark(r, c)) d += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z'; CV.bajar(new Blob(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 2 * m) + ' ' + (n + 2 * m) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="' + $('fondoQr').value + '"/><path fill="' + $('colorQr').value + '" d="' + d + '"/></svg>'], { type: 'image/svg+xml' }), 'codigo-qr.svg'); };
  }

  if (modo === 'leerqr') {
    var vid = $('camaraQr'), flujo = null, bucle = null;
    function mostrar(t) {
      $('resultadoQr').hidden = false; $('textoQr').textContent = t; var enlace = /^https?:\/\//i.test(t); $('abrirQr').hidden = !enlace; if (enlace) $('abrirQr').href = t;
      CV.estado(est, enlace ? 'Es un enlace. Mira bien la dirección antes de abrirlo.' : /^WIFI:/i.test(t) ? 'Es una red wifi: ' + (t.match(/S:([^;]*)/) || [, ''])[1] : 'Código leído.');
    }
    async function leerImagen(fuente, w, h) { await CV.cargar(CV.raiz + 'vendor/jsQR.js'); var c = document.createElement('canvas'), k = Math.min(1, 1600 / Math.max(w, h)); c.width = w * k; c.height = h * k; var x = c.getContext('2d'); x.drawImage(fuente, 0, 0, c.width, c.height); var r = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r && r.data; }
    CV.zona($('soltar'), $('archivo'), async function (files) { var bm = await createImageBitmap(files[0]), t = await leerImagen(bm, bm.width, bm.height); if (t) mostrar(t); else CV.estado(est, 'No se encontró ningún código QR en la imagen. Prueba con una foto más cerca y nítida.', true); });
    $('copiarQr').onclick = function () { copiar($('textoQr').textContent); };
    $('camaraBtn').onclick = async function () {
      if (flujo) { flujo.getTracks().forEach(function (t) { t.stop(); }); flujo = null; clearInterval(bucle); $('camaraBtn').textContent = 'Usar la cámara'; vid.hidden = true; return; }
      try { flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); vid.srcObject = flujo; vid.hidden = false; await vid.play(); this.textContent = 'Parar la cámara'; CV.estado(est, 'Apunta al código QR.');
        bucle = setInterval(async function () { if (!vid.videoWidth) return; var t = await leerImagen(vid, vid.videoWidth, vid.videoHeight); if (t) { mostrar(t); $('camaraBtn').click(); } }, 350); }
      catch (e) { CV.estado(est, 'No se pudo abrir la cámara: ' + e.message, true); }
    };
  }

  if (modo === 'contrasena') {
    var L = 'abcdefghijkmnopqrstuvwxyz', U = 'ABCDEFGHJKLMNPQRSTUVWXYZ', N = '23456789', S = '!@#$%&*+-=?_.', PAL = 'mesa rio sol luna arbol nube gato perro casa monte playa flor fuego agua viento piedra camino libro cielo mar lago isla torre puente nieve trueno bosque campo jardin calle llave reloj tren barco avion dragon tigre lobo zorro oso aguila pino roble rosa lima mango pera uva fresa cafe pan miel queso sal'.split(' ');
    function azar(n) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
    function generar() {
      var lon = +$('longitud').value; $('lonV').textContent = lon; var out;
      if ($('tipoClave').value === 'frase') { var w = []; for (var i = 0; i < Math.max(3, Math.round(lon / 5)); i++) w.push(PAL[azar(PAL.length)]); out = w.join('-') + '-' + azar(100); }
      else { var set = L + ($('mayus').checked ? U : '') + ($('nums').checked ? N : '') + ($('simb').checked ? S : ''); out = ''; for (i = 0; i < lon; i++) out += set[azar(set.length)]; }
      $('clave').value = out; var bits = $('tipoClave').value === 'frase' ? Math.log2(PAL.length) * Math.max(3, Math.round(lon / 5)) + 6.6 : Math.log2((L + ($('mayus').checked ? U : '') + ($('nums').checked ? N : '') + ($('simb').checked ? S : '')).length) * lon;
      var nivel = bits < 50 ? ['Débil', 'mal'] : bits < 75 ? ['Aceptable', 'medio'] : bits < 100 ? ['Fuerte', 'bien'] : ['Muy fuerte', 'bien']; $('fuerza').textContent = nivel[0]; $('fuerza').className = 'fuerza ' + nivel[1];
      CV.estado(est, 'Creada en tu navegador: nadie más la ve ni se guarda en ningún sitio.');
    }
    vivo(generar); $('otra').onclick = generar; $('copiarClave').onclick = function () { copiar($('clave').value, 'Contraseña copiada.'); };
  }

  if (modo === 'hash') {
    function md5(s) { // MD5 (RFC 1321), solo para comprobar archivos antiguos: no sirve para seguridad
      var k = [], r = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21], i; for (i = 0; i < 64; i++) k[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
      var b = s, n = b.length, w = []; for (i = 0; i < n; i++) w[i >> 2] |= b[i] << ((i % 4) * 8); w[n >> 2] |= 0x80 << ((n % 4) * 8); var l = ((n + 8) >> 6) * 16 + 14; for (i = (n >> 2) + 1; i < l; i++) w[i] = w[i] | 0; w[l] = n * 8; w[l + 1] = Math.floor(n / 536870912);
      var h0 = 1732584193, h1 = -271733879, h2 = -1732584194, h3 = 271733878;
      for (var o = 0; o < w.length; o += 16) { var a = h0, bb = h1, c = h2, d = h3; for (i = 0; i < 64; i++) { var f, g; if (i < 16) { f = (bb & c) | (~bb & d); g = i; } else if (i < 32) { f = (d & bb) | (~d & c); g = (5 * i + 1) % 16; } else if (i < 48) { f = bb ^ c ^ d; g = (3 * i + 5) % 16; } else { f = c ^ (bb | ~d); g = (7 * i) % 16; } var t = d; d = c; c = bb; var x = (a + f + k[i] + (w[o + g] | 0)) | 0, sh = r[(i >> 4) * 4 + i % 4]; bb = (bb + ((x << sh) | (x >>> (32 - sh)))) | 0; a = t; } h0 = (h0 + a) | 0; h1 = (h1 + bb) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; }
      return [h0, h1, h2, h3].map(function (v) { var s2 = ''; for (var j = 0; j < 4; j++) s2 += ((v >> (j * 8)) & 255).toString(16).padStart(2, '0'); return s2; }).join('');
    }
    async function calcular(bytes, nombre) {
      var hex = function (buf) { return [...new Uint8Array(buf)].map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }, filas = [['SHA-256', hex(await crypto.subtle.digest('SHA-256', bytes))], ['SHA-512', hex(await crypto.subtle.digest('SHA-512', bytes))], ['SHA-1', hex(await crypto.subtle.digest('SHA-1', bytes))]];
      if (bytes.byteLength < 2e8) filas.push(['MD5', md5(new Uint8Array(bytes))]);
      $('hashes').innerHTML = ''; filas.forEach(function (f) { var d = document.createElement('div'); d.className = 'hashfila'; d.innerHTML = '<b></b><code></code><button class="mini" type="button">Copiar</button>'; d.querySelector('b').textContent = f[0]; d.querySelector('code').textContent = f[1]; d.querySelector('button').onclick = function () { copiar(f[1], f[0] + ' copiado.'); }; $('hashes').appendChild(d); });
      var cmp = $('comparar').value.trim().toLowerCase(); CV.estado(est, cmp ? (filas.some(function (f) { return f[1] === cmp; }) ? '✔ Coincide: el archivo es idéntico al original.' : '✖ No coincide con ninguna huella: el archivo es distinto o está dañado.') : 'Huellas de ' + nombre + '.', cmp && !filas.some(function (f) { return f[1] === cmp; }));
    }
    var ultimoB = null, ultimoN = '';
    $('texto').oninput = function () { ultimoB = new TextEncoder().encode(this.value).buffer; ultimoN = 'el texto'; calcular(ultimoB, ultimoN); };
    $('comparar').oninput = function () { if (ultimoB) calcular(ultimoB, ultimoN); };
    CV.zona($('soltar'), $('archivo'), async function (files) { ultimoB = await files[0].arrayBuffer(); ultimoN = files[0].name; calcular(ultimoB, ultimoN); });
  }

  if (modo === 'uuid') {
    function uno() { return crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = crypto.getRandomValues(new Uint8Array(1))[0] % 16; return (c === 'x' ? r : (r & 3) | 8).toString(16); }); }
    $('generar').onclick = function () { var n = Math.max(1, Math.min(1000, +$('cuantos').value || 1)), o = []; for (var i = 0; i < n; i++) { var u = uno(); if ($('mayus').checked) u = u.toUpperCase(); if (!$('guiones').checked) u = u.replace(/-/g, ''); o.push(u); } salida(o.join('\n')); CV.estado(est, n + ' UUID v4 aleatorios.'); };
    $('generar').onclick();
  }

  if (modo === 'json') {
    function hacer(acc) {
      var t = $('texto').value.trim(); if (!t) return CV.estado(est, 'Pega tu JSON.');
      try { var o = JSON.parse(t); salida(acc === 'min' ? JSON.stringify(o) : JSON.stringify(o, null, +$('sangria').value || 2)); CV.estado(est, '✔ JSON válido' + (Array.isArray(o) ? ': una lista de ' + o.length + ' elementos.' : '.')); }
      catch (e) { var m = /position (\d+)/.exec(e.message), p = m ? +m[1] : -1, lin = p >= 0 ? t.slice(0, p).split('\n').length : 0; CV.estado(est, '✖ JSON no válido' + (lin ? ' en la línea ' + lin : '') + ': ' + e.message, true); }
    }
    $('formatear').onclick = function () { hacer('bonito'); }; $('minificar').onclick = function () { hacer('min'); }; $('texto').oninput = function () { hacer('bonito'); };
  }

  if (modo === 'csvjson') {
    function leerCsv(t) { var sep = ($('sep').value === 'auto') ? ((t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : (t.split('\n')[0].match(/\t/g) || []).length ? '\t' : ',') : $('sep').value, F = [], f = [], c = '', q = false;
      for (var i = 0; i < t.length; i++) { var ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === sep) { f.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; f.push(c); F.push(f); f = []; c = ''; } else c += ch; }
      if (c || f.length) { f.push(c); F.push(f); } return F.filter(function (r) { return r.some(function (x) { return x !== ''; }); }); }
    function dato(v) { if (/^-?\d+([.]\d+)?$/.test(v)) return +v; if (v === 'true' || v === 'false') return v === 'true'; return v; }
    $('aJson').onclick = function () { var F = leerCsv($('texto').value); if (F.length < 2) return CV.estado(est, 'Hace falta una fila de títulos y al menos una de datos.', true); var cab = F[0]; salida(JSON.stringify(F.slice(1).map(function (r) { var o = {}; cab.forEach(function (k, i) { o[k || 'columna' + (i + 1)] = dato(r[i] === undefined ? '' : r[i]); }); return o; }), null, 2)); CV.estado(est, (F.length - 1) + ' filas convertidas a JSON.'); $('bajarSalida').dataset.nombre = 'datos.json'; };
    $('aCsv').onclick = function () { try { var o = JSON.parse($('texto').value); if (!Array.isArray(o)) o = [o]; var cab = []; o.forEach(function (r) { Object.keys(r).forEach(function (k) { if (cab.indexOf(k) < 0) cab.push(k); }); }); var esc = function (v) { v = v === undefined || v === null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }, sep = $('sep').value === 'auto' ? ';' : $('sep').value;
      salida([cab.map(esc).join(sep)].concat(o.map(function (r) { return cab.map(function (k) { return esc(r[k]); }).join(sep); })).join('\n')); CV.estado(est, o.length + ' filas convertidas a CSV (separador «' + (sep === '\t' ? 'tabulador' : sep) + '», el que abre Excel en español).'); $('bajarSalida').dataset.nombre = 'datos.csv'; } catch (e) { CV.estado(est, 'El JSON no es válido: ' + e.message, true); } };
  }

  if (modo === 'slug') {
    vivo(function () {
      var sep = $('sepSlug').value, t = $('texto').value.split('\n').map(function (l) { var s = l.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ñ/gi, 'n').replace(/&/g, ' y ').toLowerCase().replace(/[^a-z0-9]+/g, sep).replace(new RegExp('^\\' + sep + '+|\\' + sep + '+$', 'g'), ''); if ($('quitarCortas').checked) s = s.split(sep).filter(function (w) { return ['de', 'la', 'el', 'los', 'las', 'y', 'en', 'un', 'una', 'del', 'al', 'a', 'o', 'por', 'para', 'con'].indexOf(w) < 0; }).join(sep); return s; });
      salida(t.join('\n')); CV.estado(est, t[0] ? 'Ejemplo: ' + location.origin + '/' + t[0] : 'Escribe un título.');
    });
  }
})();
