/* PDF a JPG o PNG: cada página se dibuja con pdf.js y se guarda como imagen */
(function () {
  var $ = function (id) { return document.getElementById(id); }, f = null, est = $('estado');
  function abrir(files) {
    f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true);
    $('lista').innerHTML = '<li><span class="pdfi">PDF</span><span class="nom"></span><span class="peso"></span></li>';
    $('lista').querySelector('.nom').textContent = f.name; $('lista').querySelector('.peso').textContent = CV.peso(f.size);
    $('convertir').disabled = false; CV.estado(est, 'Elige formato y calidad y pulsa «Convertir a imágenes».');
  }
  $('convertir').onclick = async function () {
    if (!f) return; this.disabled = true;
    try {
      const lib = await CV.pdfjs(), pdf = await lib.getDocument({ data: await f.arrayBuffer() }).promise, tipo = $('formato').value, ext = tipo === 'image/png' ? 'png' : 'jpg', esc = +$('ppp').value / 72, sal = [];
      $('galeria').innerHTML = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        CV.estado(est, 'Página ' + i + ' de ' + pdf.numPages + '…'); $('barra').style.width = ((i - 1) / pdf.numPages * 100) + '%';
        const c = await CV.dibujar(await pdf.getPage(i), esc), b = await CV.aBlob(c, tipo, .92), n = CV.base(f.name) + '-' + String(i).padStart(2, '0') + '.' + ext;
        sal.push({ n: n, b: b }); c.width = c.height = 0;
        const a = document.createElement('button'); a.type = 'button'; a.className = 'miniatura'; a.innerHTML = '<img alt=""><span></span>';
        a.querySelector('img').src = URL.createObjectURL(b); a.querySelector('span').textContent = 'Página ' + i + ' · ' + CV.peso(b.size); a.onclick = function () { CV.bajar(b, n); };
        $('galeria').appendChild(a);
      }
      $('barra').style.width = '100%';
      if (sal.length === 1) CV.bajar(sal[0].b, sal[0].n); else await CV.zip(sal, CV.base(f.name) + '-imagenes.zip');
      CV.estado(est, 'Listo: ' + sal.length + (sal.length === 1 ? ' imagen.' : ' imágenes en un ZIP. Pulsa una página para descargarla sola.'));
    } catch (e) { CV.estado(est, 'No se pudo convertir: ' + e.message, true); }
    this.disabled = false;
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
