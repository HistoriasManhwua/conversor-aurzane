/* Rotar, ordenar y eliminar páginas de un PDF con miniaturas (pdf.js para verlas, pdf-lib para guardar) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), doc = null, pags = [], nombre = '';
  function pintar() {
    var g = $('galeria'); g.innerHTML = '';
    pags.forEach(function (p, i) {
      var d = document.createElement('div'); d.className = 'miniatura edit';
      d.innerHTML = '<img alt=""><span></span><div class="mbot"><button class="mini" type="button" aria-label="Girar a la izquierda">↺</button><button class="mini" type="button" aria-label="Girar a la derecha">↻</button>' +
        '<button class="mini" type="button" aria-label="Mover antes">←</button><button class="mini" type="button" aria-label="Mover después">→</button><button class="mini" type="button" aria-label="Eliminar página">✕</button></div>';
      var im = d.querySelector('img'); im.src = p.url; im.style.transform = 'rotate(' + p.rot + 'deg)' + (p.rot % 180 ? ' scale(.7)' : '');
      d.querySelector('span').textContent = 'Página ' + (p.i + 1);
      var b = d.querySelectorAll('button');
      b[0].onclick = function () { p.rot = (p.rot + 270) % 360; pintar(); }; b[1].onclick = function () { p.rot = (p.rot + 90) % 360; pintar(); };
      b[2].onclick = function () { if (i) { pags.splice(i - 1, 0, pags.splice(i, 1)[0]); pintar(); } };
      b[3].onclick = function () { if (i < pags.length - 1) { pags.splice(i + 1, 0, pags.splice(i, 1)[0]); pintar(); } };
      b[4].onclick = function () { if (pags.length > 1) { pags.splice(i, 1); pintar(); } else CV.estado(est, 'El PDF debe tener al menos una página.', true); };
      g.appendChild(d);
    });
    $('convertir').disabled = !pags.length; $('todas').disabled = !pags.length;
  }
  async function abrir(files) {
    const f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true);
    nombre = CV.base(f.name); CV.estado(est, 'Preparando las miniaturas…');
    try {
      await CV.pdflib(); const ab = await f.arrayBuffer(); doc = await PDFLib.PDFDocument.load(ab.slice(0), { ignoreEncryption: true });
      const lib = await CV.pdfjs(), pdf = await lib.getDocument({ data: ab }).promise; pags = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const c = await CV.dibujar(await pdf.getPage(i), .35); pags.push({ i: i - 1, rot: 0, url: URL.createObjectURL(await CV.aBlob(c, 'image/jpeg', .7)) });
        if (i % 6 === 0 || i === pdf.numPages) { pintar(); CV.estado(est, 'Miniaturas: ' + i + ' de ' + pdf.numPages); }
      }
      CV.estado(est, 'Gira, mueve o elimina páginas y pulsa «Guardar PDF».');
    } catch (e) { CV.estado(est, 'No se pudo abrir el PDF: ' + e.message, true); }
  }
  $('todas').onclick = function () { pags.forEach(function (p) { p.rot = (p.rot + 90) % 360; }); pintar(); };
  $('convertir').onclick = async function () {
    this.disabled = true;
    try {
      const out = await PDFLib.PDFDocument.create(), cp = await out.copyPages(doc, pags.map(function (p) { return p.i; }));
      cp.forEach(function (pg, k) { pg.setRotation(PDFLib.degrees((pg.getRotation().angle + pags[k].rot) % 360)); out.addPage(pg); });
      const b = await out.save(); CV.bajar(new Blob([b], { type: 'application/pdf' }), nombre + '-editado.pdf');
      CV.estado(est, 'Listo: ' + nombre + '-editado.pdf, ' + pags.length + ' páginas.');
    } catch (e) { CV.estado(est, 'No se pudo guardar: ' + e.message, true); }
    this.disabled = false;
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
