/* Recortar PDF: arrastra un rectángulo sobre la página y se aplica a todas (o solo a esa). El contenido no se vuelve a comprimir */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), doc = null, pdf = null, num = 1, sel = null, nombre = '';
  async function ver() {
    const pag = await pdf.getPage(num), vp = pag.getViewport({ scale: 1 }), c = await CV.dibujar(pag, Math.min(1.6, (($('editor').clientWidth || 740) - 4) / vp.width, innerHeight * .78 / vp.height));
    c.style.width = c.width + 'px'; c.style.display = 'block'; const v = $('vista'); v.innerHTML = ''; v.style.position = 'relative'; v.appendChild(c);
    const r = document.createElement('div'); r.id = 'rect'; r.style.cssText = 'position:absolute;border:2px dashed var(--oro,#C9A24A);background:rgba(201,162,74,.12);box-shadow:0 0 0 9999px rgba(15,36,29,.45);pointer-events:none'; v.appendChild(r); v.style.overflow = 'hidden';
    $('pagN').textContent = 'Página ' + num + ' de ' + pdf.numPages; pintar();
    let ini = null;
    c.onpointerdown = function (e) { const b = c.getBoundingClientRect(); ini = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; c.setPointerCapture(e.pointerId); };
    c.onpointermove = function (e) { if (!ini) return; const b = c.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height)); sel = { x0: Math.min(ini[0], x), y0: Math.min(ini[1], y), x1: Math.max(ini[0], x), y1: Math.max(ini[1], y) }; pintar(); };
    c.onpointerup = function () { ini = null; if (sel && (sel.x1 - sel.x0 < .03 || sel.y1 - sel.y0 < .03)) sel = null; pintar(); };
  }
  function pintar() {
    const r = $('rect'); if (!r) return; const s = sel || { x0: 0, y0: 0, x1: 1, y1: 1 };
    r.style.left = s.x0 * 100 + '%'; r.style.top = s.y0 * 100 + '%'; r.style.width = (s.x1 - s.x0) * 100 + '%'; r.style.height = (s.y1 - s.y0) * 100 + '%'; r.style.boxShadow = sel ? '0 0 0 9999px rgba(15,36,29,.45)' : 'none';
    $('convertir').disabled = !sel; if (sel) CV.estado(est, 'Zona elegida. Pulsa «Recortar y guardar».');
  }
  async function abrir(files) {
    const f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true); nombre = CV.base(f.name);
    await CV.pdflib(); const ab = await f.arrayBuffer(); doc = await PDFLib.PDFDocument.load(ab.slice(0), { ignoreEncryption: true });
    pdf = await (await CV.pdfjs()).getDocument({ data: ab }).promise; num = 1; sel = null; $('editor').hidden = false; await ver();
    CV.estado(est, 'Arrastra sobre la página para marcar la parte que quieres conservar.');
  }
  $('ant').onclick = function () { if (pdf && num > 1) { num--; ver(); } };
  $('sig').onclick = function () { if (pdf && num < pdf.numPages) { num++; ver(); } };
  $('convertir').onclick = async function () {
    const todas = $('alcance').value === 'todas';
    doc.getPages().forEach(function (p, i) {
      if (!todas && i !== num - 1) return;
      const m = p.getCropBox ? p.getCropBox() : p.getMediaBox(), W = m.width, H = m.height, giro = (p.getRotation().angle % 360 + 360) % 360;
      let s = sel; if (giro === 90) s = { x0: sel.y0, y0: 1 - sel.x1, x1: sel.y1, y1: 1 - sel.x0 }; else if (giro === 180) s = { x0: 1 - sel.x1, y0: 1 - sel.y1, x1: 1 - sel.x0, y1: 1 - sel.y0 }; else if (giro === 270) s = { x0: 1 - sel.y1, y0: sel.x0, x1: 1 - sel.y0, y1: sel.x1 };
      const x = m.x + s.x0 * W, y = m.y + (1 - s.y1) * H, w = (s.x1 - s.x0) * W, h = (s.y1 - s.y0) * H;
      p.setCropBox(x, y, w, h); p.setMediaBox(x, y, w, h);
    });
    const b = await doc.save(); CV.bajar(new Blob([b], { type: 'application/pdf' }), nombre + '-recortado.pdf'); CV.estado(est, 'Listo: ' + (todas ? 'todas las páginas recortadas.' : 'página ' + num + ' recortada.'));
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
