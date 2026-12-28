/* Más herramientas de imagen: unir fotos, crear favicon, SVG a PNG, paleta de colores y quitar datos ocultos (ubicación GPS, cámara) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), modo = document.body.dataset.modo, fotos = [];
  function lienzo(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function abrir(b) { return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ko(new Error('imagen no válida')); }; i.src = URL.createObjectURL(b); }); }
  async function leer(f) { var b = f; if (/\.hei[cf]$/i.test(f.name) || /hei[cf]/.test(f.type)) { await CV.cargar(CV.raiz + 'vendor/heic2any.min.js'); var r = await heic2any({ blob: f, toType: 'image/jpeg', quality: .95 }); b = Array.isArray(r) ? r[0] : r; } return abrir(b); }
  // Busca dentro del JPG si lleva datos EXIF y si entre ellos está la ubicación GPS
  async function exif(f) {
    var u = new Uint8Array(await f.slice(0, 262144).arrayBuffer()), r = { exif: false, gps: false, camara: '' };
    if (u[0] !== 0xFF || u[1] !== 0xD8) { r.exif = /png|webp/.test(f.type) && u.length > 0 && new TextDecoder('latin1').decode(u).indexOf('eXIf') >= 0; return r; }
    for (var i = 2; i < u.length - 4;) {
      if (u[i] !== 0xFF) break; var m = u[i + 1], L = u[i + 2] << 8 | u[i + 3];
      if (m === 0xE1 && String.fromCharCode(u[i + 4], u[i + 5], u[i + 6], u[i + 7]) === 'Exif') {
        r.exif = true; var t = i + 10, le = u[t] === 0x49, g16 = function (p) { return le ? u[p] | u[p + 1] << 8 : u[p] << 8 | u[p + 1]; }, g32 = function (p) { return le ? (u[p] | u[p + 1] << 8 | u[p + 2] << 16 | u[p + 3] << 24) >>> 0 : (u[p] << 24 | u[p + 1] << 16 | u[p + 2] << 8 | u[p + 3]) >>> 0; };
        var ifd = t + g32(t + 4), n = g16(ifd);
        for (var k = 0; k < n; k++) { var e = ifd + 2 + k * 12, tag = g16(e); if (tag === 0x8825) r.gps = true; if (tag === 0x0110 || tag === 0x010F) { var cnt = g32(e + 4), off = cnt > 4 ? t + g32(e + 8) : e + 8; r.camara += (r.camara ? ' ' : '') + String.fromCharCode.apply(null, u.subarray(off, off + cnt - 1)); } }
      }
      if (m === 0xDA) break; i += 2 + L;
    }
    return r;
  }
  function paleta(im) {
    var k = Math.min(1, 160 / Math.max(im.naturalWidth, im.naturalHeight)), c = lienzo(im.naturalWidth * k, im.naturalHeight * k), x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
    var d = x.getImageData(0, 0, c.width, c.height).data, px = []; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 200) px.push([d[i], d[i + 1], d[i + 2]]);
    var cajas = [px], n = +$('cuantos').value, objetivo = n * 3;   // corte por la mediana: se parte siempre la caja con más variedad de color
    while (cajas.length < objetivo) {
      var mejor = -1, eje = 0, idx = 0;
      cajas.forEach(function (b, j) { if (b.length < 2) return; for (var a = 0; a < 3; a++) { var mn = 255, mx = 0; b.forEach(function (p) { if (p[a] < mn) mn = p[a]; if (p[a] > mx) mx = p[a]; }); if (mx - mn > mejor) { mejor = mx - mn; eje = a; idx = j; } } });
      if (mejor < 0) break; var b = cajas[idx].sort(function (p, q) { return p[eje] - q[eje]; }), mitad = b.length >> 1; cajas.splice(idx, 1, b.slice(0, mitad), b.slice(mitad));
    }
    var cols = cajas.filter(function (b) { return b.length; }).map(function (b) { var s = [0, 0, 0]; b.forEach(function (p) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; }); return { c: s.map(function (v) { return v / b.length; }), n: b.length }; });
    var junt = [];   // se juntan los tonos casi iguales para no repetir colores
    cols.sort(function (a, b) { return b.n - a.n; }).forEach(function (k) { var j = junt.find(function (q) { return Math.hypot(q.c[0] - k.c[0], q.c[1] - k.c[1], q.c[2] - k.c[2]) < 38; }); if (j) j.n += k.n; else junt.push(k); });
    return junt.sort(function (a, b) { return b.n - a.n; }).slice(0, n).map(function (k) { return { hex: '#' + k.c.map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join('').toUpperCase(), peso: k.n / px.length }; });
  }
  function ico(pngs) {   // archivo .ico con PNG dentro (lo aceptan todos los navegadores y Windows)
    var cab = 6 + 16 * pngs.length, total = cab + pngs.reduce(function (a, p) { return a + p.d.length; }, 0), o = new Uint8Array(total), v = new DataView(o.buffer), off = cab;
    v.setUint16(2, 1, true); v.setUint16(4, pngs.length, true);
    pngs.forEach(function (p, i) { var e = 6 + i * 16; o[e] = p.s >= 256 ? 0 : p.s; o[e + 1] = p.s >= 256 ? 0 : p.s; v.setUint16(e + 4, 1, true); v.setUint16(e + 6, 32, true); v.setUint32(e + 8, p.d.length, true); v.setUint32(e + 12, off, true); o.set(p.d, off); off += p.d.length; });
    return o;
  }
  function lista() {
    var l = $('lista'); l.innerHTML = '';
    fotos.forEach(function (x, i) { var li = document.createElement('li'); li.innerHTML = '<img alt=""><span class="nom"></span><span class="peso"></span>' + (modo === 'unir' ? '<button class="mini" type="button" aria-label="Subir">↑</button><button class="mini" type="button" aria-label="Quitar">✕</button>' : ''); li.querySelector('img').src = x.im.src; li.querySelector('.nom').textContent = x.f.name; li.querySelector('.peso').textContent = x.im.naturalWidth + ' × ' + x.im.naturalHeight + ' px · ' + CV.peso(x.f.size) + (x.info || '');
      var bs = li.querySelectorAll('button'); if (bs.length) { bs[0].onclick = function () { if (i) { fotos.splice(i - 1, 0, fotos.splice(i, 1)[0]); lista(); } }; bs[1].onclick = function () { fotos.splice(i, 1); lista(); }; } l.appendChild(li); });
    $('convertir').disabled = !fotos.length || (modo === 'unir' && fotos.length < 2);
  }
  CV.zona($('soltar'), $('archivo'), async function (files) {
    if (modo !== 'unir' && modo !== 'exif') fotos = [];
    for (var f of files) { try { var im = await leer(f), x = { f: f, im: im }; if (modo === 'exif') { var r = await exif(f); x.r = r; x.info = r.gps ? ' · ⚠ lleva tu ubicación GPS' : r.exif ? ' · lleva datos de la cámara' : ' · sin datos ocultos'; } fotos.push(x); } catch (e) { CV.estado(est, '«' + f.name + '» no se pudo abrir.', true); } }
    lista(); if (!fotos.length) return;
    if (modo === 'paleta') return mostrarPaleta();
    if (modo === 'exif') { var g = fotos.filter(function (x) { return x.r.gps; }).length; CV.estado(est, g ? g + (g === 1 ? ' foto lleva' : ' fotos llevan') + ' el sitio exacto donde se hizo. Pulsa «Quitar datos» antes de compartirlas.' : 'Pulsa «Quitar datos» para guardar copias limpias.'); }
    else CV.estado(est, fotos.length + (fotos.length === 1 ? ' imagen lista.' : ' imágenes listas.'));
  });
  function mostrarPaleta() {
    var p = paleta(fotos[0].im), caja = $('paletaRes'); caja.innerHTML = ''; caja.hidden = false;
    p.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'color'; b.innerHTML = '<span></span><b></b><small></small>'; b.querySelector('span').style.background = c.hex; b.querySelector('b').textContent = c.hex; b.querySelector('small').textContent = Math.round(c.peso * 100) + ' %'; b.onclick = function () { navigator.clipboard.writeText(c.hex); CV.estado(est, c.hex + ' copiado.'); }; caja.appendChild(b); });
    $('convertir').disabled = false; CV.estado(est, 'Estos son los colores principales. Pulsa uno para copiarlo.');
    $('convertir').onclick = function () { var css = ':root {\n' + p.map(function (c, i) { return '  --color-' + (i + 1) + ': ' + c.hex + ';'; }).join('\n') + '\n}\n'; navigator.clipboard.writeText(css); CV.estado(est, 'Paleta copiada como variables CSS.'); };
  }
  if ($('cuantos')) $('cuantos').onchange = function () { if (fotos.length) mostrarPaleta(); };
  if (modo !== 'paleta') $('convertir').onclick = async function () {
    if (modo === 'unir') {
      var dir = $('direccion').value, sep = +$('separacion').value, fondo = $('fondo').value, ims = fotos.map(function (x) { return x.im; }), c, X;
      if (dir === 'h') { var h = Math.min.apply(null, ims.map(function (i) { return i.naturalHeight; })), ws = ims.map(function (i) { return i.naturalWidth * h / i.naturalHeight; }); c = lienzo(ws.reduce(function (a, b) { return a + b; }, 0) + sep * (ims.length + 1), h + sep * 2); X = c.getContext('2d'); X.fillStyle = fondo; X.fillRect(0, 0, c.width, c.height); var x0 = sep; ims.forEach(function (i, k) { X.drawImage(i, x0, sep, ws[k], h); x0 += ws[k] + sep; }); }
      else if (dir === 'v') { var w = Math.min.apply(null, ims.map(function (i) { return i.naturalWidth; })), hs = ims.map(function (i) { return i.naturalHeight * w / i.naturalWidth; }); c = lienzo(w + sep * 2, hs.reduce(function (a, b) { return a + b; }, 0) + sep * (ims.length + 1)); X = c.getContext('2d'); X.fillStyle = fondo; X.fillRect(0, 0, c.width, c.height); var y0 = sep; ims.forEach(function (i, k) { X.drawImage(i, sep, y0, w, hs[k]); y0 += hs[k] + sep; }); }
      else { var cols = Math.ceil(Math.sqrt(ims.length)), fil = Math.ceil(ims.length / cols), L = Math.min(1200, Math.min.apply(null, ims.map(function (i) { return Math.min(i.naturalWidth, i.naturalHeight); }))); c = lienzo(cols * L + sep * (cols + 1), fil * L + sep * (fil + 1)); X = c.getContext('2d'); X.fillStyle = fondo; X.fillRect(0, 0, c.width, c.height);
        ims.forEach(function (i, k) { var lado = Math.min(i.naturalWidth, i.naturalHeight); X.drawImage(i, (i.naturalWidth - lado) / 2, (i.naturalHeight - lado) / 2, lado, lado, sep + (k % cols) * (L + sep), sep + Math.floor(k / cols) * (L + sep), L, L); }); }
      var k = Math.min(1, 8000 / Math.max(c.width, c.height)); if (k < 1) { var r = lienzo(c.width * k, c.height * k); r.getContext('2d').drawImage(c, 0, 0, r.width, r.height); c = r; }
      var b = await CV.aBlob(c, 'image/jpeg', .92); CV.bajar(b, 'fotos-unidas.jpg'); return CV.estado(est, 'Listo: ' + c.width + ' × ' + c.height + ' px, ' + CV.peso(b.size) + '.');
    }
    if (modo === 'favicon') {
      var im = fotos[0].im, lado = Math.min(im.naturalWidth, im.naturalHeight), tam = [16, 32, 48, 180, 192, 512], pngs = [];
      await CV.cargar(CV.raiz + 'vendor/jszip.min.js'); var z = new JSZip();
      for (var s of tam) { var c2 = lienzo(s, s), x2 = c2.getContext('2d'); x2.imageSmoothingQuality = 'high'; x2.drawImage(im, (im.naturalWidth - lado) / 2, (im.naturalHeight - lado) / 2, lado, lado, 0, 0, s, s); var bl = await CV.aBlob(c2, 'image/png'), d = new Uint8Array(await bl.arrayBuffer()); pngs.push({ s: s, d: d }); z.file(s === 180 ? 'apple-touch-icon.png' : 'icono-' + s + '.png', d); }
      z.file('favicon.ico', ico(pngs.filter(function (p) { return p.s <= 48; })));
      z.file('LEEME.txt', 'Copia estos archivos a la carpeta principal de tu web y pon esto dentro de <head>:\n\n<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="icon" type="image/png" sizes="32x32" href="/icono-32.png">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n');
      CV.bajar(await z.generateAsync({ type: 'blob' }), 'favicon.zip'); return CV.estado(est, 'Listo: favicon.ico y los iconos de 16 a 512 px, en un ZIP con instrucciones.');
    }
    var salidas = [];
    for (var x of fotos) {
      var esc = modo === 'svg' ? +$('escala').value : 1, w2 = (x.im.naturalWidth || 512) * esc, h2 = (x.im.naturalHeight || 512) * esc, c3 = lienzo(w2, h2), x3 = c3.getContext('2d'); if (modo === 'svg' && $('fondoSvg').value !== 'transparente') { x3.fillStyle = $('fondoSvg').value; x3.fillRect(0, 0, w2, h2); }
      x3.drawImage(x.im, 0, 0, w2, h2); var t = modo === 'svg' || /png/.test(x.f.type) ? 'image/png' : /webp/.test(x.f.type) ? 'image/webp' : 'image/jpeg';
      salidas.push({ b: await CV.aBlob(c3, t, .95), n: CV.base(x.f.name) + (modo === 'svg' ? '' : '-limpia') + '.' + (t === 'image/png' ? 'png' : t === 'image/webp' ? 'webp' : 'jpg') });
    }
    if (salidas.length === 1) CV.bajar(salidas[0].b, salidas[0].n); else { await CV.cargar(CV.raiz + 'vendor/jszip.min.js'); var z2 = new JSZip(); salidas.forEach(function (s) { z2.file(s.n, s.b); }); CV.bajar(await z2.generateAsync({ type: 'blob' }), modo === 'svg' ? 'imagenes-png.zip' : 'fotos-limpias.zip'); }
    CV.estado(est, modo === 'exif' ? 'Listo: copias sin ubicación, sin datos de la cámara y sin fecha oculta. Se ven exactamente igual.' : 'Listo: ' + salidas.length + (salidas.length === 1 ? ' imagen PNG.' : ' imágenes PNG.'));
  };
})();
