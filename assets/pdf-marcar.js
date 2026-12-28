/* Marca de agua y números de página en un PDF (pdf-lib). El modo lo da <body data-modo="marca|numeros"> */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), modo = document.body.dataset.modo, f = null;
  function hex(h) { var n = parseInt(h.slice(1), 16); return PDFLib.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }
  function abrir(files) {
    f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true);
    $('lista').innerHTML = '<li><span class="pdfi">PDF</span><span class="nom"></span><span class="peso"></span></li>';
    $('lista').querySelector('.nom').textContent = f.name; $('lista').querySelector('.peso').textContent = CV.peso(f.size);
    $('convertir').disabled = false; CV.estado(est, 'Ajusta las opciones y pulsa «' + $('convertir').textContent + '».');
  }
  $('convertir').onclick = async function () {
    if (!f) return; this.disabled = true;
    try {
      await CV.pdflib(); const doc = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      const fuente = await doc.embedFont($('negrita') && $('negrita').checked ? PDFLib.StandardFonts.HelveticaBold : PDFLib.StandardFonts.Helvetica);
      const pags = doc.getPages(), N = pags.length, color = hex($('color').value), tam = +$('tam').value;
      pags.forEach(function (p, i) {
        const { width: W, height: H } = p.getSize();
        if (modo === 'marca') {
          const txt = $('texto').value.trim() || 'CONFIDENCIAL', op = +$('opacidad').value / 100, ang = +$('angulo').value, w = fuente.widthOfTextAtSize(txt, tam);
          const dibuja = function (cx, cy) {
            const r = ang * Math.PI / 180;
            p.drawText(txt, { x: cx - Math.cos(r) * w / 2 + Math.sin(r) * tam / 3, y: cy - Math.sin(r) * w / 2 - Math.cos(r) * tam / 3, size: tam, font: fuente, color: color, opacity: op, rotate: PDFLib.degrees(ang) });
          };
          if ($('mosaico').checked) { for (let y = H * .15; y < H; y += Math.max(tam * 5, 160)) for (let x = W * .2; x < W; x += Math.max(w * .9, 220)) dibuja(x, y); }
          else dibuja(W / 2, H / 2);
        } else {
          const ini = +$('inicio').value || 1, n = i + ini, fmt = $('formato').value;
          const txt = fmt === 'n' ? String(n) : fmt === 'n-de' ? n + ' de ' + (N + ini - 1) : 'Página ' + n + ' de ' + (N + ini - 1);
          const w = fuente.widthOfTextAtSize(txt, tam), m = 28, pos = $('posicion').value;
          const x = /izq/.test(pos) ? m : /der/.test(pos) ? W - m - w : (W - w) / 2, y = /arriba/.test(pos) ? H - m - tam : m;
          if (i + 1 >= +$('desde').value) p.drawText(txt, { x: x, y: y, size: tam, font: fuente, color: color });
        }
      });
      const b = await doc.save(), n = CV.base(f.name) + (modo === 'marca' ? '-marca' : '-numerado') + '.pdf';
      CV.bajar(new Blob([b], { type: 'application/pdf' }), n); CV.estado(est, 'Listo: ' + n + ', ' + N + ' páginas.');
    } catch (e) { CV.estado(est, 'No se pudo procesar: ' + e.message, true); }
    this.disabled = false;
  };
  if ($('opacidad')) $('opacidad').oninput = function () { $('opv').textContent = this.value + ' %'; };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
