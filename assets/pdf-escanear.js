/* Escanear a PDF: fotos de documentos (cámara del móvil o archivos) con filtro de documento (papel blanco, tinta nítida, sin sombras) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), hojas = [];
  function filtro(c, modo) {
    if (modo === 'color') return c;
    const w = c.width, h = c.height, cx = c.getContext('2d'), img = cx.getImageData(0, 0, w, h), d = img.data, g = new Float32Array(w * h), I = new Float64Array((w + 1) * (h + 1));
    for (let i = 0; i < w * h; i++) g[i] = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2];
    for (let y = 0; y < h; y++) { let f = 0; for (let x = 0; x < w; x++) { f += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + f; } }
    const r = Math.max(10, Math.round(Math.max(w, h) / 24));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a0 = Math.max(0, x - r), a1 = Math.min(w, x + r + 1), b0 = Math.max(0, y - r), b1 = Math.min(h, y + r + 1);
      const m = (I[b1 * (w + 1) + a1] - I[b0 * (w + 1) + a1] - I[b1 * (w + 1) + a0] + I[b0 * (w + 1) + a0]) / ((a1 - a0) * (b1 - b0)), p = y * w + x;
      let v = Math.min(255, 255 * g[p] / (m * .92 + 1)); v = v > 225 ? 255 : Math.pow(v / 255, 1.6) * 255; if (modo === 'bn') v = v > 170 ? 255 : 0;
      d[p * 4] = d[p * 4 + 1] = d[p * 4 + 2] = v;
    }
    cx.putImageData(img, 0, 0); return c;
  }
  function lista() {
    $('lista').innerHTML = ''; hojas.forEach(function (f, i) { const li = document.createElement('li'); li.innerHTML = '<span class="pdfi">' + (i + 1) + '</span><span class="nom"></span><span class="peso"></span><button class="mini" type="button" aria-label="Quitar">✕</button>'; li.querySelector('.nom').textContent = f.name; li.querySelector('.peso').textContent = CV.peso(f.size); li.querySelector('button').onclick = function () { hojas.splice(i, 1); lista(); }; $('lista').appendChild(li); });
    $('convertir').disabled = !hojas.length; CV.estado(est, hojas.length ? hojas.length + (hojas.length === 1 ? ' hoja.' : ' hojas.') + ' Añade más o pulsa «Crear PDF».' : '');
  }
  async function abrir(files) { files.filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name); }).forEach(function (f) { hojas.push(f); }); lista(); }
  $('convertir').onclick = async function () {
    this.disabled = true; await CV.pdflib(); const out = await PDFLib.PDFDocument.create(), modo = $('filtro').value, A4 = [595.3, 841.9];
    for (let i = 0; i < hojas.length; i++) {
      CV.estado(est, 'Hoja ' + (i + 1) + ' de ' + hojas.length + '…'); $('barra').style.width = ((i + 1) / hojas.length * 100) + '%';
      let src = hojas[i]; if (/heic/i.test(src.type + src.name)) { await CV.cargar(CV.raiz + 'vendor/heic2any.min.js'); src = await heic2any({ blob: src, toType: 'image/jpeg' }); }
      const bm = await createImageBitmap(src), k = Math.min(1, 2200 / Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
      const im = await out.embedJpg(await (await CV.aBlob(filtro(c, modo), 'image/jpeg', .85)).arrayBuffer()), apa = c.width > c.height, [PW, PH] = apa ? [A4[1], A4[0]] : A4, e = Math.min((PW - 24) / c.width, (PH - 24) / c.height);
      out.addPage([PW, PH]).drawImage(im, { x: (PW - c.width * e) / 2, y: (PH - c.height * e) / 2, width: c.width * e, height: c.height * e });
    }
    const b = await out.save(); CV.bajar(new Blob([b], { type: 'application/pdf' }), 'escaneo.pdf'); CV.estado(est, 'Listo: escaneo.pdf con ' + hojas.length + ' hojas (' + CV.peso(b.length) + ').'); this.disabled = false;
  };
  $('camara').onchange = function () { abrir([].slice.call(this.files)); this.value = ''; };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
