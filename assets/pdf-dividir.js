/* Dividir un PDF: cada página por separado, o sacar las páginas que digas (pdf-lib) */
(function () {
  var $ = function (id) { return document.getElementById(id); }, doc = null, nombre = '', est = $('estado');
  function rangos(txt, n) {   // «1-3, 5, 8-» → [[0,1,2],[4],[7..n-1]]
    return txt.split(/[,;]+/).map(function (t) { return t.trim(); }).filter(Boolean).map(function (t) {
      var m = /^(\d*)\s*-\s*(\d*)$/.exec(t), a, b;
      if (m) { a = +(m[1] || 1); b = +(m[2] || n); } else if (/^\d+$/.test(t)) { a = b = +t; } else throw new Error('No entiendo «' + t + '». Escribe por ejemplo 1-3, 5, 8-10');
      if (a < 1 || b > n || a > b) throw new Error('El rango «' + t + '» no cabe en un PDF de ' + n + ' páginas');
      var r = []; for (var i = a; i <= b; i++) r.push(i - 1); return r;
    });
  }
  async function abrir(files) {
    const f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true);
    await CV.pdflib();
    try { doc = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true }); } catch (e) { return CV.estado(est, 'No se pudo abrir el PDF. ¿Tiene contraseña?', true); }
    nombre = CV.base(f.name); $('lista').innerHTML = '<li><span class="pdfi">PDF</span><span class="nom"></span><span class="peso"></span></li>';
    $('lista').querySelector('.nom').textContent = f.name; $('lista').querySelector('.peso').textContent = doc.getPageCount() + ' páginas · ' + CV.peso(f.size);
    $('convertir').disabled = false; CV.estado(est, 'Elige cómo dividirlo y pulsa «Dividir PDF».');
  }
  $('modo').onchange = function () { $('rangosL').hidden = this.value === 'todas'; };
  $('convertir').onclick = async function () {
    if (!doc) return; this.disabled = true;
    try {
      const n = doc.getPageCount(), grupos = $('modo').value === 'todas' ? doc.getPageIndices().map(function (i) { return [i]; }) : rangos($('rangos').value, n), sal = [];
      for (let g = 0; g < grupos.length; g++) {
        $('barra').style.width = (g / grupos.length * 100) + '%';
        const o = await PDFLib.PDFDocument.create(); (await o.copyPages(doc, grupos[g])).forEach(function (p) { o.addPage(p); });
        const r = grupos[g], et = r.length === 1 ? 'pagina-' + (r[0] + 1) : 'paginas-' + (r[0] + 1) + '-' + (r[r.length - 1] + 1);
        sal.push({ n: nombre + '-' + et + '.pdf', b: new Blob([await o.save()], { type: 'application/pdf' }) });
      }
      $('barra').style.width = '100%';
      if ($('modo').value === 'juntas') {
        const o = await PDFLib.PDFDocument.create(), idx = [].concat.apply([], grupos);
        (await o.copyPages(doc, idx)).forEach(function (p) { o.addPage(p); });
        CV.bajar(new Blob([await o.save()], { type: 'application/pdf' }), nombre + '-extraido.pdf'); CV.estado(est, 'Listo: un PDF con ' + idx.length + ' páginas.');
      } else if (sal.length === 1) { CV.bajar(sal[0].b, sal[0].n); CV.estado(est, 'Listo: ' + sal[0].n); }
      else { await CV.zip(sal, nombre + '-dividido.zip'); CV.estado(est, 'Listo: ' + sal.length + ' PDF en un ZIP.'); }
    } catch (e) { CV.estado(est, e.message, true); }
    this.disabled = false;
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
