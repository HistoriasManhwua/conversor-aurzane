/* PDF a Word (.docx) con el motor propio: pdf.js saca el texto con su tamaño y posición, se rehacen líneas y párrafos,
   se detectan títulos y negritas, y se escribe un .docx editable con JSZip. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado');
  function xml(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  async function convertir(f) {
    const lib = await CV.pdfjs(), pdf = await lib.getDocument({ data: await f.arrayBuffer() }).promise; let cuerpo = '', total = 0;
    for (let p = 1; p <= pdf.numPages; p++) {
      CV.estado(est, 'Leyendo página ' + p + ' de ' + pdf.numPages + '…'); $('barra').style.width = (p / pdf.numPages * 90) + '%';
      const pag = await pdf.getPage(p), tc = await pag.getTextContent(), vw = pag.getViewport({ scale: 1 }).width;
      const it = tc.items.filter(function (i) { return i.str !== undefined; }).map(function (i) { return { s: i.str, x: i.transform[4], y: i.transform[5], h: Math.hypot(i.transform[2], i.transform[3]) || i.height, w: i.width, b: /bold|black|heavy|semibold/i.test((tc.styles[i.fontName] || {}).fontFamily + ' ' + i.fontName), fin: i.hasEOL }; });
      // líneas: mismo y (con tolerancia), ordenadas de arriba abajo y de izquierda a derecha
      const lineas = []; it.sort(function (a, b) { return b.y - a.y || a.x - b.x; });
      it.forEach(function (i) { if (!i.s.trim() && !i.fin) { const u = lineas[lineas.length - 1]; if (u) u.t.push(i); return; } const u = lineas[lineas.length - 1]; if (u && Math.abs(u.y - i.y) < Math.max(2, i.h * .4)) u.t.push(i); else lineas.push({ y: i.y, h: i.h, t: [i] }); });
      lineas.forEach(function (l) { l.t.sort(function (a, b) { return a.x - b.x; }); l.h = Math.max(...l.t.map(function (i) { return i.h || 0; })); l.x = l.t[0].x; l.fin = l.t[l.t.length - 1].x + l.t[l.t.length - 1].w; });
      const tams = lineas.map(function (l) { return Math.round(l.h); }).sort(function (a, b) { return a - b; }), normal = tams[Math.floor(tams.length / 2)] || 11;
      // párrafos: se juntan líneas seguidas con el mismo tamaño y poca separación
      const pars = [];
      lineas.forEach(function (l, k) {
        const prev = lineas[k - 1], u = pars[pars.length - 1], salto = prev ? prev.y - l.y : 0;
        const sigue = u && prev && Math.abs(prev.h - l.h) < 1 && salto < l.h * 1.75 && !(prev.fin < vw * .6 && /[.:!?]$/.test(prev.t.map(function (i) { return i.s; }).join('').trim()));
        if (sigue) u.l.push(l); else pars.push({ l: [l], h: l.h, centro: Math.abs((l.x + l.fin) / 2 - vw / 2) < vw * .05 && l.fin - l.x < vw * .6 });
      });
      pars.forEach(function (pa) {
        const titulo = pa.h > normal * 1.25, runs = [];
        pa.l.forEach(function (l, k) {
          l.t.forEach(function (i, j) {
            let s = i.s; const ant = l.t[j - 1]; if (ant && i.x - (ant.x + ant.w) > i.h * .2 && !/\s$/.test(ant.s) && !/^\s/.test(s)) s = ' ' + s;
            const u = runs[runs.length - 1]; if (u && u.b === i.b) u.t += s; else runs.push({ t: s, b: i.b });
          });
          if (k < pa.l.length - 1) { const u = runs[runs.length - 1]; if (/-$/.test(u.t)) u.t = u.t.slice(0, -1); else u.t += ' '; }
        });
        const texto = runs.map(function (r) { return r.t; }).join('').trim(); if (!texto) return; total++;
        const estilo = titulo ? '<w:pStyle w:val="' + (pa.h > normal * 1.7 ? 'Ttulo1' : 'Ttulo2') + '"/>' : '';
        cuerpo += '<w:p><w:pPr>' + estilo + (pa.centro ? '<w:jc w:val="center"/>' : '') + '</w:pPr>' + runs.map(function (r) { return '<w:r><w:rPr>' + (r.b && !titulo ? '<w:b/>' : '') + (titulo ? '' : '<w:sz w:val="' + Math.round(Math.min(Math.max(pa.h, 8), 28) * 2) + '"/>') + '</w:rPr><w:t xml:space="preserve">' + xml(r.t) + '</w:t></w:r>'; }).join('') + '</w:p>';
      });
      if (p < pdf.numPages) cuerpo += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
    }
    if (!total) throw new Error('este PDF no tiene texto (seguramente es un escaneo). Para eso hace falta reconocimiento de texto (OCR)');
    await CV.cargar(CV.raiz + 'vendor/jszip.min.js'); const z = new JSZip();
    z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    z.file('word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    z.file('word/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/><w:lang w:val="es-ES"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Ttulo1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Ttulo2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style></w:styles>');
    z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + cuerpo + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418"/></w:sectPr></w:body></w:document>');
    return { blob: await z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), pars: total, pags: pdf.numPages };
  }
  async function abrir(files) {
    const f = files.find(CV.esPdf); if (!f) return CV.estado(est, 'Elige un archivo PDF.', true);
    $('lista').innerHTML = '<li><span class="pdfi">PDF</span><span class="nom"></span><span class="peso"></span></li>'; $('lista').querySelector('.nom').textContent = f.name; $('lista').querySelector('.peso').textContent = CV.peso(f.size);
    try { const r = await convertir(f); $('barra').style.width = '100%'; const n = CV.base(f.name) + '.docx'; CV.bajar(r.blob, n); CV.estado(est, 'Listo: ' + n + ' con ' + r.pars + ' párrafos de ' + r.pags + ' páginas. Las imágenes y el diseño exacto no se copian: es para editar el texto.'); }
    catch (e) { CV.estado(est, 'No se pudo convertir: ' + e.message + '.', true); $('barra').style.width = '0'; }
  }
  CV.zona($('soltar'), $('archivo'), abrir);
})();
