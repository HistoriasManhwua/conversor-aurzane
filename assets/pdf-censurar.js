/* Censurar PDF de verdad: las zonas tapadas se convierten en imagen y el texto de debajo desaparece del archivo.
   Marca a mano con el ratón o busca palabras (DNI, nombres, correos) y se tapan solas. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), pdf = null, ab = null, num = 1, cajas = {}, nombre = '';
  async function ver() {
    const pag = await pdf.getPage(num), vp = pag.getViewport({ scale: 1 }), c = await CV.dibujar(pag, Math.min(1.6, (($('editor').clientWidth || 740) - 4) / vp.width, innerHeight * .78 / vp.height));
    c.style.width = c.width + 'px'; c.style.display = 'block'; const v = $('vista'); v.innerHTML = ''; v.style.position = 'relative'; v.appendChild(c); $('pagN').textContent = 'Página ' + num + ' de ' + pdf.numPages; dibujar();
    let ini = null, tmp = null;
    c.onpointerdown = function (e) { const b = c.getBoundingClientRect(); ini = [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; c.setPointerCapture(e.pointerId); };
    c.onpointermove = function (e) { if (!ini) return; const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; tmp = [Math.min(ini[0], x), Math.min(ini[1], y), Math.max(ini[0], x), Math.max(ini[1], y)]; dibujar(tmp); };
    c.onpointerup = function () { if (tmp && tmp[2] - tmp[0] > .005 && tmp[3] - tmp[1] > .005) (cajas[num] = cajas[num] || []).push(tmp); ini = tmp = null; dibujar(); };
  }
  function dibujar(extra) {
    const v = $('vista'); [].slice.call(v.querySelectorAll('.tapa')).forEach(function (t) { t.remove(); });
    (cajas[num] || []).concat(extra ? [extra] : []).forEach(function (q, i) { const d = document.createElement('div'); d.className = 'tapa'; d.style.cssText = 'position:absolute;background:#000;opacity:.85;left:' + q[0] * 100 + '%;top:' + q[1] * 100 + '%;width:' + (q[2] - q[0]) * 100 + '%;height:' + (q[3] - q[1]) * 100 + '%;cursor:pointer'; d.title = 'Quitar'; if (!extra || i < (cajas[num] || []).length) d.onclick = function () { cajas[num].splice(i, 1); dibujar(); }; v.appendChild(d); });
    const n = Object.keys(cajas).reduce(function (a, k) { return a + cajas[k].length; }, 0); $('convertir').disabled = !n; if (n) CV.estado(est, n + (n === 1 ? ' zona marcada.' : ' zonas marcadas.') + ' Pulsa una zona negra para quitarla.');
  }
  async function abrir(files) { const f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true); nombre = CV.base(f.name); ab = await f.arrayBuffer(); pdf = await (await CV.pdfjs()).getDocument({ data: ab.slice(0) }).promise; num = 1; cajas = {}; $('editor').hidden = false; await ver(); CV.estado(est, 'Arrastra sobre lo que quieras tapar, o busca palabras arriba.'); }
  $('ant').onclick = function () { if (pdf && num > 1) { num--; ver(); } }; $('sig').onclick = function () { if (pdf && num < pdf.numPages) { num++; ver(); } };
  $('buscarTapar').onclick = async function () {
    if (!pdf) return CV.estado(est, 'Elige primero el PDF.', true);
    const q = $('palabras').value.split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean), auto = $('auto').checked; let n = 0;
    const patrones = [/\b\d{8}[A-Za-z]\b/, /\b[XYZxyz]\d{7}[A-Za-z]\b/, /[\w.+-]+@[\w-]+\.[\w.]+/, /\b(?:\+?\d{2,3}[ .-]?)?\d{3}[ .-]?\d{3}[ .-]?\d{3,4}\b/, /\bES\d{2}[ \d]{20,24}\b/i];
    for (let p = 1; p <= pdf.numPages; p++) {
      const pag = await pdf.getPage(p), vp = pag.getViewport({ scale: 1 }), tc = await pag.getTextContent();
      tc.items.forEach(function (it) {
        if (!it.str) return; const s = it.str.toLowerCase(), si = q.some(function (w) { return s.indexOf(w) >= 0; }) || (auto && patrones.some(function (r) { return r.test(it.str); })); if (!si) return;
        const h = Math.hypot(it.transform[2], it.transform[3]) || it.height, [x, y] = vp.convertToViewportPoint(it.transform[4], it.transform[5]);
        (cajas[p] = cajas[p] || []).push([(x - 1) / vp.width, (y - h * 1.05) / vp.height, (x + it.width + 1) / vp.width, (y + h * .3) / vp.height]); n++;
      });
    }
    dibujar(); CV.estado(est, n ? 'Se taparon ' + n + ' trozos de texto. Revísalos página a página antes de guardar.' : 'No se encontró nada con esas palabras.', !n);
  };
  $('convertir').onclick = async function () {
    this.disabled = true; await CV.pdflib(); const doc = await PDFLib.PDFDocument.load(ab.slice(0), { ignoreEncryption: true }), out = await PDFLib.PDFDocument.create();
    for (let p = 1; p <= pdf.numPages; p++) {
      CV.estado(est, 'Página ' + p + ' de ' + pdf.numPages + '…');
      if (!cajas[p] || !cajas[p].length) { const [cp] = await out.copyPages(doc, [p - 1]); out.addPage(cp); continue; }
      const pag = await pdf.getPage(p), vp = pag.getViewport({ scale: 1 }), c = await CV.dibujar(pag, 2.5), x = c.getContext('2d'); x.fillStyle = '#000';
      cajas[p].forEach(function (q) { x.fillRect(q[0] * c.width, q[1] * c.height, (q[2] - q[0]) * c.width, (q[3] - q[1]) * c.height); });
      const im = await out.embedJpg(await (await CV.aBlob(c, 'image/jpeg', .9)).arrayBuffer()); out.addPage([vp.width, vp.height]).drawImage(im, { x: 0, y: 0, width: vp.width, height: vp.height });
    }
    out.setTitle(nombre + ' (censurado)'); out.setAuthor(''); out.setSubject(''); out.setKeywords([]); out.setProducer('Conversor AURZANE');
    CV.bajar(new Blob([await out.save()], { type: 'application/pdf' }), nombre + '-censurado.pdf'); CV.estado(est, 'Listo. En las páginas censuradas el texto tapado ya no existe en el archivo, ni se puede copiar ni buscar.'); this.disabled = false;
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
