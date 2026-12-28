/* OCR PDF: reconoce el texto de escaneos y fotos (Tesseract, en tu navegador) y crea un PDF donde se puede buscar,
   seleccionar y copiar: la imagen se ve igual y debajo va el texto invisible en su sitio. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado');
  async function trabajador() {
    await CV.cargar(CV.raiz + 'vendor/ocr/tesseract.min.js'); const base = new URL(CV.raiz + 'vendor/ocr/', location.href).href;
    return Tesseract.createWorker($('idioma').value, 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base, gzip: true,
      logger: function (m) { if (m.status === 'recognizing text') $('barra').style.width = Math.round(m.progress * 100) + '%'; } });
  }
  async function abrir(files) {
    const f = files[0]; if (!f) return; const nombre = CV.base(f.name), esPdf = CV.esPdf(f);
    $('lista').innerHTML = '<li><span class="pdfi">' + (esPdf ? 'PDF' : 'IMG') + '</span><span class="nom"></span><span class="peso"></span></li>'; $('lista').querySelector('.nom').textContent = f.name; $('lista').querySelector('.peso').textContent = CV.peso(f.size);
    let w;
    try {
      CV.estado(est, 'Preparando el reconocimiento de texto (la primera vez descarga unos 5 MB)…'); w = await trabajador(); await CV.pdflib();
      const out = await PDFLib.PDFDocument.create(), fo = await out.embedFont(PDFLib.StandardFonts.Helvetica), textos = [], lienzos = [];
      if (esPdf) { const pdf = await (await CV.pdfjs()).getDocument({ data: await f.arrayBuffer() }).promise; for (let p = 1; p <= pdf.numPages; p++) { const pag = await pdf.getPage(p), vp = pag.getViewport({ scale: 1 }); lienzos.push({ c: await CV.dibujar(pag, 2.2), w: vp.width, h: vp.height }); } }
      else { const bm = await createImageBitmap(f), c = document.createElement('canvas'), k = Math.min(1, 3000 / Math.max(bm.width, bm.height)); c.width = bm.width * k; c.height = bm.height * k; c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height); lienzos.push({ c: c, w: c.width * .5, h: c.height * .5 }); }
      const ok = function (t) { return [...t].map(function (ch) { try { fo.encodeText(ch); return ch; } catch (e) { return ''; } }).join(''); };
      for (let i = 0; i < lienzos.length; i++) {
        CV.estado(est, 'Leyendo el texto de la página ' + (i + 1) + ' de ' + lienzos.length + '…');
        const L = lienzos[i], r = (await w.recognize(L.c)).data, k = L.w / L.c.width; textos.push(r.text);
        const pg = out.addPage([L.w, L.h]), im = await out.embedJpg(await (await CV.aBlob(L.c, 'image/jpeg', .82)).arrayBuffer()); pg.drawImage(im, { x: 0, y: 0, width: L.w, height: L.h });
        pg.pushOperators(PDFLib.setTextRenderingMode(PDFLib.TextRenderingMode.Invisible));
        (r.words || []).forEach(function (wd) {
          const t = ok(wd.text); if (!t || wd.confidence < 30) return; const b = wd.bbox, ancho = (b.x1 - b.x0) * k, alto = (b.y1 - b.y0) * k, base1 = fo.widthOfTextAtSize(t, 1);
          if (!base1) return; pg.drawText(t + ' ', { x: b.x0 * k, y: L.h - b.y1 * k + alto * .15, size: Math.max(1, Math.min(ancho / base1, alto * 1.3)), font: fo });
        });
        pg.pushOperators(PDFLib.setTextRenderingMode(PDFLib.TextRenderingMode.Fill));
      }
      const todo = textos.join('\n\n').trim();
      if ($('salida').value === 'txt') CV.bajar(new Blob([todo], { type: 'text/plain;charset=utf-8' }), nombre + '.txt'); else CV.bajar(new Blob([await out.save()], { type: 'application/pdf' }), nombre + '-con-texto.pdf');
      $('barra').style.width = '100%'; CV.estado(est, todo ? 'Listo: ' + todo.split(/\s+/).length + ' palabras reconocidas en ' + lienzos.length + (lienzos.length === 1 ? ' página.' : ' páginas.') : 'No se encontró texto. Prueba con una imagen más nítida o elige otro idioma.', !todo);
    } catch (e) { CV.estado(est, 'No se pudo leer: ' + (e.message || e), true); }
    if (w) w.terminate();
  }
  CV.zona($('soltar'), $('archivo'), abrir);
})();
