/* PDF a Markdown: títulos como #, negritas como **, párrafos separados. Listo para Notion, Obsidian, GitHub o una IA */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), md = '', nombre = '';
  async function abrir(files) {
    const f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true); nombre = CV.base(f.name);
    try {
      const lib = await CV.pdfjs(), pdf = await lib.getDocument({ data: await f.arrayBuffer() }).promise, partes = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        CV.estado(est, 'Leyendo página ' + p + ' de ' + pdf.numPages + '…'); $('barra').style.width = (p / pdf.numPages * 100) + '%';
        (await CV.parrafosPagina(await pdf.getPage(p))).forEach(function (pa) {
          if (pa.nivel) return partes.push((pa.nivel === 1 ? '# ' : '## ') + pa.texto);
          let t = pa.runs.map(function (r) { const s = r.t.replace(/([*_`#\[\]])/g, '\\$1'); return r.b && s.trim() ? s.replace(/^(\s*)(.*?)(\s*)$/, '$1**$2**$3') : s; }).join('').replace(/\s+/g, ' ').trim();
          if (/^[•●▪◦-]\s*/.test(t)) t = '- ' + t.replace(/^[•●▪◦-]\s*/, ''); partes.push(t);
        });
      }
      if (!partes.length) throw new Error('este PDF no tiene texto (seguramente es un escaneo). Usa primero «OCR PDF»');
      md = partes.join('\n\n') + '\n'; $('vistaMd').value = md; $('vistaMd').hidden = false; $('copiar').disabled = $('convertir').disabled = false;
      CV.estado(est, 'Listo: ' + partes.length + ' bloques de ' + pdf.numPages + ' páginas. Revísalo abajo, cópialo o descárgalo.');
    } catch (e) { CV.estado(est, 'No se pudo convertir: ' + e.message + '.', true); }
  }
  $('convertir').onclick = function () { CV.bajar(new Blob([$('vistaMd').value], { type: 'text/markdown;charset=utf-8' }), nombre + '.md'); };
  $('copiar').onclick = function () { navigator.clipboard.writeText($('vistaMd').value).then(function () { CV.estado(est, 'Copiado al portapapeles.'); }); };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
