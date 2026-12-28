/* Editar PDF: añade textos, imágenes y recuadros blancos (para tapar y corregir) sobre cualquier página */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), pdf = null, ab = null, num = 1, cosas = [], nombre = '', imgPend = null;
  async function ver() {
    const pag = await pdf.getPage(num), vp = pag.getViewport({ scale: 1 }), c = await CV.dibujar(pag, Math.min(1.6, (($('editor').clientWidth || 740) - 4) / vp.width, innerHeight * .78 / vp.height));
    c.style.width = c.width + 'px'; c.style.display = 'block'; c.style.cursor = 'crosshair'; const v = $('vista'); v.innerHTML = ''; v.style.position = 'relative'; v.appendChild(c); $('pagN').textContent = 'Página ' + num + ' de ' + pdf.numPages;
    c.onclick = function (e) { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, h = $('herramienta').value;
      if (h === 'texto') cosas.push({ p: num, t: 'texto', x: x, y: y, s: 'Escribe aquí', tam: +$('tamTexto').value, col: $('colorTexto').value, alto: vp.height });
      else if (h === 'blanco') cosas.push({ p: num, t: 'blanco', x: x - .1, y: y - .02, w: .2, h: .04 });
      else if (h === 'imagen') { if (!imgPend) return CV.estado(est, 'Elige primero la imagen con el botón «Imagen».', true); cosas.push({ p: num, t: 'imagen', x: x, y: y, w: .25, h: .25 * imgPend.h / imgPend.w * vp.width / vp.height, src: imgPend }); }
      pintar(); };
    pintar();
  }
  function pintar() {
    const v = $('vista'), c = v.querySelector('canvas'); [].slice.call(v.querySelectorAll('.capa')).forEach(function (e) { e.remove(); }); if (!c) return;
    cosas.forEach(function (o, i) {
      if (o.p !== num) return; const d = document.createElement(o.t === 'texto' ? 'span' : 'div'); d.className = 'capa'; d.style.cssText = 'position:absolute;left:' + o.x * 100 + '%;top:' + o.y * 100 + '%;outline:1px dashed rgba(201,162,74,.9);cursor:move;touch-action:none';
      if (o.t === 'texto') { d.contentEditable = 'true'; d.textContent = o.s; d.style.cssText += ';transform:translateY(-80%);white-space:pre;font:' + (o.tam * c.clientHeight / o.alto) + 'px Helvetica,Arial,sans-serif;color:' + o.col; d.oninput = function () { o.s = d.textContent; }; }
      else { d.style.width = o.w * 100 + '%'; d.style.height = o.h * 100 + '%'; d.style.background = o.t === 'blanco' ? '#fff' : 'center/100% 100% url(' + o.src.url + ')'; d.style.resize = 'both'; d.style.overflow = 'hidden'; d.onmouseup = function () { o.w = d.offsetWidth / c.clientWidth; o.h = d.offsetHeight / c.clientHeight; }; }
      const x = document.createElement('button'); x.type = 'button'; x.className = 'mini'; x.textContent = '✕'; x.setAttribute('aria-label', 'Quitar'); x.contentEditable = 'false'; x.style.cssText = 'position:absolute;right:-14px;top:-14px;min-height:24px;width:24px;padding:0;font-size:12px'; x.onclick = function (e) { e.stopPropagation(); cosas.splice(i, 1); pintar(); }; d.appendChild(x);
      let ini = null; d.onpointerdown = function (e) { if (e.target === x || (o.t !== 'texto' && e.offsetX > d.clientWidth - 14 && e.offsetY > d.clientHeight - 14)) return; if (o.t === 'texto' && document.activeElement === d) return; ini = [e.clientX, e.clientY, o.x, o.y]; d.setPointerCapture(e.pointerId); };
      d.onpointermove = function (e) { if (!ini) return; o.x = ini[2] + (e.clientX - ini[0]) / c.clientWidth; o.y = ini[3] + (e.clientY - ini[1]) / c.clientHeight; d.style.left = o.x * 100 + '%'; d.style.top = o.y * 100 + '%'; };
      d.onpointerup = function () { ini = null; }; d.onclick = function (e) { e.stopPropagation(); };
      v.appendChild(d);
    });
    $('convertir').disabled = !cosas.length;
  }
  async function abrir(files) { const f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true); nombre = CV.base(f.name); ab = await f.arrayBuffer(); pdf = await (await CV.pdfjs()).getDocument({ data: ab.slice(0) }).promise; num = 1; cosas = []; $('editor').hidden = false; await ver(); CV.estado(est, 'Elige qué añadir y haz clic en la página. Arrastra para mover; doble clic en un texto para escribir.'); }
  $('ant').onclick = function () { if (pdf && num > 1) { num--; ver(); } }; $('sig').onclick = function () { if (pdf && num < pdf.numPages) { num++; ver(); } };
  $('imagenEditar').onchange = function () { const f = this.files[0]; if (!f) return; const im = new Image(); im.onload = function () { imgPend = { url: im.src, w: im.naturalWidth, h: im.naturalHeight, f: f }; $('herramienta').value = 'imagen'; CV.estado(est, 'Imagen lista: haz clic en la página donde va.'); }; im.src = URL.createObjectURL(f); };
  $('convertir').onclick = async function () {
    await CV.pdflib(); const doc = await PDFLib.PDFDocument.load(ab.slice(0), { ignoreEncryption: true }), fo = await doc.embedFont(PDFLib.StandardFonts.Helvetica), pags = doc.getPages(), hechas = new Map();
    const ok = function (t) { return [...t].map(function (ch) { try { fo.encodeText(ch); return ch; } catch (e) { return '?'; } }).join(''); };
    for (const o of cosas) {
      const pg = pags[o.p - 1], m = pg.getCropBox(), W = m.width, H = m.height;
      if (o.t === 'texto') { const rgb = parseInt(o.col.slice(1), 16); ok(o.s).split('\n').forEach(function (l, k) { pg.drawText(l, { x: m.x + o.x * W, y: m.y + H - o.y * H - k * o.tam * 1.2, size: o.tam, font: fo, color: PDFLib.rgb((rgb >> 16) / 255, (rgb >> 8 & 255) / 255, (rgb & 255) / 255) }); }); }
      else if (o.t === 'blanco') pg.drawRectangle({ x: m.x + o.x * W, y: m.y + H - (o.y + o.h) * H, width: o.w * W, height: o.h * H, color: PDFLib.rgb(1, 1, 1) });
      else { let im = hechas.get(o.src); if (!im) { const b = new Uint8Array(await o.src.f.arrayBuffer()); im = /png/i.test(o.src.f.type) ? await doc.embedPng(b) : await doc.embedJpg(b); hechas.set(o.src, im); } pg.drawImage(im, { x: m.x + o.x * W, y: m.y + H - (o.y + o.h) * H, width: o.w * W, height: o.h * H }); }
    }
    CV.bajar(new Blob([await doc.save()], { type: 'application/pdf' }), nombre + '-editado.pdf'); CV.estado(est, 'Listo: ' + cosas.length + ' cambios guardados en el PDF.');
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
