/* Unir varios PDF en uno, en el orden que elijas (pdf-lib) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, docs = [], est = $('estado');
  function pintar() {
    var l = $('lista'); l.innerHTML = '';
    docs.forEach(function (d, i) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="pdfi">PDF</span><span class="nom"></span><span class="peso"></span><button class="mini" type="button" aria-label="Subir">↑</button><button class="mini" type="button" aria-label="Bajar">↓</button><button class="mini" type="button" aria-label="Quitar">✕</button>';
      li.querySelector('.nom').textContent = (i + 1) + '. ' + d.f.name; li.querySelector('.peso').textContent = d.p + (d.p === 1 ? ' página · ' : ' páginas · ') + CV.peso(d.f.size);
      var b = li.querySelectorAll('button');
      b[0].onclick = function () { if (i) { docs.splice(i - 1, 0, docs.splice(i, 1)[0]); pintar(); } };
      b[1].onclick = function () { if (i < docs.length - 1) { docs.splice(i + 1, 0, docs.splice(i, 1)[0]); pintar(); } };
      b[2].onclick = function () { docs.splice(i, 1); pintar(); };
      l.appendChild(li);
    });
    $('convertir').disabled = docs.length < 2;
    CV.estado(est, docs.length === 1 ? 'Añade al menos otro PDF para unirlos.' : docs.length ? docs.length + ' PDF listos. Ordénalos y pulsa «Unir PDF».' : '');
  }
  async function añadir(files) {
    await CV.pdflib();
    for (const f of files) {
      if (!CV.esPdf(f)) { CV.estado(est, '«' + f.name + '» no es un PDF.', true); continue; }
      try { const d = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true }); docs.push({ f: f, d: d, p: d.getPageCount() }); }
      catch (e) { CV.estado(est, 'No se pudo abrir «' + f.name + '». ¿Tiene contraseña o está dañado?', true); }
    }
    pintar();
  }
  $('convertir').onclick = async function () {
    this.disabled = true;
    try {
      const out = await PDFLib.PDFDocument.create();
      for (let i = 0; i < docs.length; i++) {
        CV.estado(est, 'Uniendo ' + (i + 1) + ' de ' + docs.length + '…'); $('barra').style.width = (i / docs.length * 100) + '%';
        (await out.copyPages(docs[i].d, docs[i].d.getPageIndices())).forEach(function (p) { out.addPage(p); });
      }
      out.setProducer('Conversor AURZANE'); const b = await out.save(); $('barra').style.width = '100%';
      CV.bajar(new Blob([b], { type: 'application/pdf' }), 'unido.pdf');
      CV.estado(est, 'Listo: unido.pdf, ' + out.getPageCount() + ' páginas (' + CV.peso(b.length) + ').');
    } catch (e) { CV.estado(est, 'No se pudo unir: ' + e.message, true); }
    this.disabled = docs.length < 2;
  };
  $('limpiar').onclick = function () { docs = []; $('barra').style.width = '0'; pintar(); };
  CV.zona($('soltar'), $('archivo'), añadir);
})();
