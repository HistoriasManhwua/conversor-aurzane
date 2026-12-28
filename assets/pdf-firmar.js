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
  function usarLienzo() { var c = recortar(lz); if (c) { firma = c; pintar(); CV.estado(est, pdf ? 'Ahora haz clic en la página donde quieres la firma.' : 'Firma lista. Ahora elige el PDF.'); } }
  $('imagenFirma').onchange = function () {
    var fi = this.files[0]; if (!fi) return; var im = new Image();
    im.onload = function () { var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); firma = c; pintar(); CV.estado(est, 'Firma cargada.'); };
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
