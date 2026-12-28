/* Comprimir un PDF: dos niveles. «Ligera» reescribe el PDF sin tocar el contenido (pdf-lib);
   «fuerte» vuelve a dibujar cada página como imagen JPG a menor resolución (pdf.js + pdf-lib). */
(function () {
  var $ = function (id) { return document.getElementById(id); }, f = null, est = $('estado');
  var NIV = { ligera: null, media: [1.5, .72], fuerte: [1.1, .55] };   // [escala respecto a 72 ppp, calidad JPG]
  function abrir(files) {
    f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true);
    $('lista').innerHTML = '<li><span class="pdfi">PDF</span><span class="nom"></span><span class="peso"></span></li>';
    $('lista').querySelector('.nom').textContent = f.name; $('lista').querySelector('.peso').textContent = CV.peso(f.size);
    $('convertir').disabled = false; CV.estado(est, 'Elige el nivel y pulsa «Comprimir PDF».');
  }
  $('convertir').onclick = async function () {
    if (!f) return; this.disabled = true; const n = NIV[$('nivel').value];
    try {
      await CV.pdflib(); let bytes;
      if (!n) {
        CV.estado(est, 'Reescribiendo el PDF…');
        const d = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false });
        bytes = await d.save({ useObjectStreams: true });
      } else {
        const lib = await CV.pdfjs(), pdf = await lib.getDocument({ data: await f.arrayBuffer() }).promise, out = await PDFLib.PDFDocument.create();
        for (let i = 1; i <= pdf.numPages; i++) {
          CV.estado(est, 'Comprimiendo página ' + i + ' de ' + pdf.numPages + '…'); $('barra').style.width = ((i - 1) / pdf.numPages * 100) + '%';
          const pag = await pdf.getPage(i), vp = pag.getViewport({ scale: 1 }), c = await CV.dibujar(pag, n[0]);
          const jpg = await out.embedJpg(await (await CV.aBlob(c, 'image/jpeg', n[1])).arrayBuffer());
          out.addPage([vp.width, vp.height]).drawImage(jpg, { x: 0, y: 0, width: vp.width, height: vp.height });
          c.width = c.height = 0;
        }
        bytes = await out.save();
      }
      $('barra').style.width = '100%';
      const ahorro = Math.round((1 - bytes.length / f.size) * 100);
      if (bytes.length >= f.size) { CV.estado(est, 'Este PDF ya está muy optimizado: comprimido pesaría ' + CV.peso(bytes.length) + ', igual o más que el original. Prueba con un nivel más fuerte.', true); }
      else { CV.bajar(new Blob([bytes], { type: 'application/pdf' }), CV.base(f.name) + '-comprimido.pdf'); CV.estado(est, 'Listo: de ' + CV.peso(f.size) + ' a ' + CV.peso(bytes.length) + ' (' + ahorro + ' % menos).'); }
    } catch (e) { CV.estado(est, 'No se pudo comprimir: ' + e.message, true); }
    this.disabled = false;
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
