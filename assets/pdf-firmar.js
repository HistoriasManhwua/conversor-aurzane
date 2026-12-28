/* Firmar un PDF: dibuja tu firma (o sube una imagen), haz clic en la página donde va y guarda (pdf.js para ver, pdf-lib para guardar) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), ab = null, nombre = '', pdf = null, num = 1, pos = null, firma = null, escVista = 1;
  // panel de firma
  var lz = $('lienzo'), x = lz.getContext('2d'), dib = false, hay = false;
  function ajustar() { var r = lz.getBoundingClientRect(); lz.width = r.width * 2; lz.height = r.height * 2; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = $('tinta').value; hay = false; }
  function pt(e) { var r = lz.getBoundingClientRect(); return [(e.clientX - r.left) * 2, (e.clientY - r.top) * 2]; }
  lz.addEventListener('pointerdown', function (e) { dib = true; lz.setPointerCapture && lz.setPointerCapture(e.pointerId); x.strokeStyle = $('tinta').value; x.beginPath(); x.moveTo.apply(x, pt(e)); });
  lz.addEventListener('pointermove', function (e) { if (!dib) return; x.lineTo.apply(x, pt(e)); x.stroke(); hay = true; });
  ['pointerup', 'pointerleave'].forEach(function (t) { lz.addEventListener(t, function () { if (dib && hay) usarLienzo(); dib = false; }); });
  $('borrarFirma').onclick = function () { x.clearRect(0, 0, lz.width, lz.height); hay = false; firma = null; pintar(); };
  function recortar(c) {   // quita el espacio vacío alrededor de la firma
    var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (var y = 0; y < c.height; y++) for (var i = 0; i < c.width; i++) if (d[(y * c.width + i) * 4 + 3] > 10) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0) return null; var o = document.createElement('canvas'); o.width = x1 - x0 + 12; o.height = y1 - y0 + 12; o.getContext('2d').drawImage(c, x0 - 6, y0 - 6, o.width, o.height, 0, 0, o.width, o.height); return o;
  }
  // Foto de una firma en papel: se calcula el brillo del papel alrededor de cada punto (con sombras y luz desigual)
  // y solo se queda lo que es claramente más oscuro, el trazo, con bordes suaves y el color de tinta elegido.
  function limpiarFondo(c, tinta) {
    var w = c.width, h = c.height, cx = c.getContext('2d'), img = cx.getImageData(0, 0, w, h), d = img.data, g = new Float32Array(w * h), I = new Float64Array((w + 1) * (h + 1));
    for (var i = 0; i < w * h; i++) g[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
    for (var y = 0; y < h; y++) { var fila = 0; for (var xx = 0; xx < w; xx++) { fila += g[y * w + xx]; I[(y + 1) * (w + 1) + xx + 1] = I[y * (w + 1) + xx + 1] + fila; } }
    var r = Math.max(8, Math.round(Math.max(w, h) / 30)), col = parseInt(tinta.slice(1), 16), R = col >> 16, G = col >> 8 & 255, B = col & 255;
    for (var y2 = 0; y2 < h; y2++) for (var x2 = 0; x2 < w; x2++) {
      var a0 = Math.max(0, x2 - r), a1 = Math.min(w, x2 + r + 1), b0 = Math.max(0, y2 - r), b1 = Math.min(h, y2 + r + 1);
      var media = (I[b1 * (w + 1) + a1] - I[b0 * (w + 1) + a1] - I[b1 * (w + 1) + a0] + I[b0 * (w + 1) + a0]) / ((a1 - a0) * (b1 - b0));
      var p = y2 * w + x2, alfa = Math.max(0, Math.min(1, (media * .84 - g[p]) / (media * .22 + 1)));
      d[p * 4] = R; d[p * 4 + 1] = G; d[p * 4 + 2] = B; d[p * 4 + 3] = Math.round(alfa * 255);
    }
    // quitar motas sueltas: puntos sin vecinos con tinta
    var al = new Uint8Array(w * h); for (var q = 0; q < w * h; q++) al[q] = d[q * 4 + 3] > 60;
    for (var y3 = 1; y3 < h - 1; y3++) for (var x3 = 1; x3 < w - 1; x3++) { var p3 = y3 * w + x3; if (!al[p3]) continue; var n = al[p3 - 1] + al[p3 + 1] + al[p3 - w] + al[p3 + w] + al[p3 - w - 1] + al[p3 - w + 1] + al[p3 + w - 1] + al[p3 + w + 1]; if (n < 2) d[p3 * 4 + 3] = 0; }
    for (var q2 = 0; q2 < w * h; q2++) if (d[q2 * 4 + 3] < 40) d[q2 * 4 + 3] = 0;
    cx.putImageData(img, 0, 0); return c;
  }
  function usarLienzo() { var c = recortar(lz); if (c) { firma = c; pintar(); CV.estado(est, pdf ? 'Ahora haz clic en la página donde quieres la firma.' : 'Firma lista. Ahora elige el PDF.'); } }
  $('imagenFirma').onchange = function () {
    var fi = this.files[0]; if (!fi) return; var im = new Image();
    im.onload = function () {
      var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      var limpia = recortar(limpiarFondo(c, $('tinta').value));
      if (!limpia) return CV.estado(est, 'No se encontró la firma en la foto. Prueba con una foto más cerca, con buena luz y tinta oscura.', true);
      firma = limpia; x.clearRect(0, 0, lz.width, lz.height); var e = Math.min(lz.width / firma.width, lz.height / firma.height) * .9; x.drawImage(firma, (lz.width - firma.width * e) / 2, (lz.height - firma.height * e) / 2, firma.width * e, firma.height * e);
      pintar(); CV.estado(est, 'Firma sacada del papel: se quitó el fondo y quedó solo el trazo. ' + (pdf ? 'Haz clic en la página donde va.' : 'Ahora elige el PDF.'));
    };
    im.src = URL.createObjectURL(fi);
  };
  // vista de la página
  async function verPagina() {
    var pag = await pdf.getPage(num), vp = pag.getViewport({ scale: 1 }); escVista = Math.min(1.6, ($('vista').clientWidth || 700) / vp.width);
    var c = await CV.dibujar(pag, escVista); c.id = 'hoja'; $('vista').innerHTML = ''; $('vista').appendChild(c); c.style.width = '100%';
    c.onclick = function (e) { var r = c.getBoundingClientRect(); pos = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; pintar(); $('convertir').disabled = !firma; if (!firma) CV.estado(est, 'Dibuja o sube tu firma primero.', true); };
    $('pagN').textContent = 'Página ' + num + ' de ' + pdf.numPages; pos = null; pintar();
  }
  function pintar() {
    var v = $('vista'), m = $('marcaFirma'), c = $('hoja'); if (m) m.remove(); if (!firma || !pos || !c) return;
    var im = document.createElement('img'), w = c.clientWidth * (+$('tamFirma').value) / 100, h = w * firma.height / firma.width;
    im.id = 'marcaFirma'; im.src = firma.toDataURL('image/png'); im.alt = 'Tu firma';
    im.style.cssText = 'position:absolute;pointer-events:none;width:' + w + 'px;left:' + (c.offsetLeft + pos.x * c.clientWidth - w / 2) + 'px;top:' + (c.offsetTop + pos.y * c.clientHeight - h / 2) + 'px';
    v.appendChild(im);
  }
  $('tamFirma').oninput = pintar;
  $('ant').onclick = function () { if (pdf && num > 1) { num--; verPagina(); } };
  $('sig').onclick = function () { if (pdf && num < pdf.numPages) { num++; verPagina(); } };
  async function abrir(files) {
    var f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true);
    nombre = CV.base(f.name); ab = await f.arrayBuffer(); const lib = await CV.pdfjs(); pdf = await lib.getDocument({ data: ab.slice(0) }).promise; num = 1;
    $('editor').hidden = false; await verPagina(); CV.estado(est, firma ? 'Haz clic en la página donde quieres la firma.' : 'Dibuja tu firma en el recuadro y luego haz clic en la página.');
  }
  $('convertir').onclick = async function () {
    if (!firma || !pos) return; this.disabled = true;
    try {
      await CV.pdflib(); const doc = await PDFLib.PDFDocument.load(ab.slice(0), { ignoreEncryption: true }), p = doc.getPage(num - 1), { width: W, height: H } = p.getSize();
      const png = await doc.embedPng(await (await CV.aBlob(firma, 'image/png')).arrayBuffer()), w = W * (+$('tamFirma').value) / 100, h = w * firma.height / firma.width;
      p.drawImage(png, { x: pos.x * W - w / 2, y: H - pos.y * H - h / 2, width: w, height: h });
      CV.bajar(new Blob([await doc.save()], { type: 'application/pdf' }), nombre + '-firmado.pdf'); CV.estado(est, 'Listo: ' + nombre + '-firmado.pdf. Tu firma no se ha enviado a ningún sitio.');
    } catch (e) { CV.estado(est, 'No se pudo firmar: ' + e.message, true); }
    this.disabled = false;
  };
  ajustar(); window.addEventListener('resize', function () { if (!hay) ajustar(); });
  CV.zona($('soltar'), $('archivo'), abrir);
})();
