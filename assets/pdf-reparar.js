/* Reparar PDF: primero se reconstruye la estructura del archivo (tablas internas, referencias rotas).
   Si eso falla, se rescata el contenido página a página como imagen para que al menos se pueda abrir. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado');
  // Reconstruye la tabla de objetos (xref) y el trailer leyendo el archivo de arriba abajo: arregla descargas cortadas y tablas rotas
  function rehacer(ab) {
    const u = new Uint8Array(ab); let t = ''; for (let i = 0; i < u.length; i += 65536) t += String.fromCharCode.apply(null, u.subarray(i, i + 65536));
    const re = /(\d+)\s+(\d+)\s+obj\b/g, pos = {}; let m, raiz = null, fin = -1;
    while ((m = re.exec(t))) { const e = t.indexOf('endobj', m.index); if (e < 0) break; pos[+m[1]] = [m.index, +m[2]]; const cuerpo = t.slice(m.index, Math.min(e, m.index + 4000)); if (/\/Type\s*\/Catalog/.test(cuerpo)) raiz = +m[1]; fin = Math.max(fin, e + 6); re.lastIndex = e; }
    if (raiz === null || fin < 0) return null;
    const n = Math.max.apply(null, Object.keys(pos).map(Number)) + 1; let x = '\nxref\n0 ' + n + '\n0000000000 65535 f \n';
    for (let i = 1; i < n; i++) x += pos[i] ? String(pos[i][0]).padStart(10, '0') + ' ' + String(pos[i][1]).padStart(5, '0') + ' n \n' : '0000000000 65535 f \n';
    const cola = x + 'trailer\n<< /Size ' + n + ' /Root ' + raiz + ' 0 R >>\nstartxref\n' + (fin + 1) + '\n%%EOF\n', out = new Uint8Array(fin + cola.length);
    out.set(u.subarray(0, fin)); for (let i = 0; i < cola.length; i++) out[fin + i] = cola.charCodeAt(i); return out.buffer;
  }
  async function abrir(files) {
    const f = files[0]; if (!f) return; const ab = await f.arrayBuffer(), nombre = CV.base(f.name); await CV.pdflib();
    $('lista').innerHTML = '<li><span class="pdfi">PDF</span><span class="nom"></span><span class="peso"></span></li>'; $('lista').querySelector('.nom').textContent = f.name; $('lista').querySelector('.peso').textContent = CV.peso(f.size);
    try {
      CV.estado(est, 'Reconstruyendo la estructura…');
      const d = await PDFLib.PDFDocument.load(ab.slice(0), { ignoreEncryption: true, throwOnInvalidObject: false, updateMetadata: false });
      if (!d.getPageCount()) throw new Error('sin páginas');
      const b = await d.save({ useObjectStreams: false }); $('barra').style.width = '100%';
      CV.bajar(new Blob([b], { type: 'application/pdf' }), nombre + '-reparado.pdf'); return CV.estado(est, 'Reparado: se rehízo la estructura y se conservan texto, enlaces y calidad (' + d.getPageCount() + ' páginas).');
    } catch (e) { /* plan B: rehacer la tabla de objetos */ }
    try {
      CV.estado(est, 'Reconstruyendo la tabla interna del archivo…'); const r = rehacer(ab); if (!r) throw 0;
      const d = await PDFLib.PDFDocument.load(r, { ignoreEncryption: true, throwOnInvalidObject: false, updateMetadata: false }); if (!d.getPageCount()) throw 0;
      const b = await d.save({ useObjectStreams: false }); $('barra').style.width = '100%';
      CV.bajar(new Blob([b], { type: 'application/pdf' }), nombre + '-reparado.pdf'); return CV.estado(est, 'Reparado: se reconstruyó la tabla interna del archivo y se conservan texto y calidad (' + d.getPageCount() + ' páginas).');
    } catch (e) { /* plan C: rescatar página a página */ }
    try {
      const pdf = await (await CV.pdfjs()).getDocument({ data: rehacer(ab) || ab, stopAtErrors: false }).promise, out = await PDFLib.PDFDocument.create(); let ok = 0;
      for (let p = 1; p <= pdf.numPages; p++) {
        CV.estado(est, 'Rescatando página ' + p + ' de ' + pdf.numPages + '…'); $('barra').style.width = (p / pdf.numPages * 100) + '%';
        try { const pag = await pdf.getPage(p), vp = pag.getViewport({ scale: 1 }), c = await CV.dibujar(pag, 2), im = await out.embedJpg(await (await CV.aBlob(c, 'image/jpeg', .88)).arrayBuffer()); out.addPage([vp.width, vp.height]).drawImage(im, { x: 0, y: 0, width: vp.width, height: vp.height }); ok++; } catch (e) { }
      }
      if (!ok) throw new Error('no se pudo leer ninguna página');
      CV.bajar(new Blob([await out.save()], { type: 'application/pdf' }), nombre + '-reparado.pdf');
      CV.estado(est, 'Rescatadas ' + ok + ' de ' + pdf.numPages + ' páginas. El archivo estaba muy dañado, así que se guardaron como imagen: se ven bien, pero el texto ya no se puede seleccionar.');
    } catch (e) { CV.estado(est, 'No se pudo reparar: ' + e.message + '. Puede que el archivo esté vacío o no sea un PDF.', true); }
  }
  CV.zona($('soltar'), $('archivo'), abrir);
})();
