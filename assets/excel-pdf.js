/* Excel (.xlsx) o CSV a PDF con el motor propio de Conversor AURZANE: lee las hojas (XML dentro del ZIP) y dibuja tablas con pdf-lib */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado');
  var X = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  function colNum(ref) { var m = /^([A-Z]+)/.exec(ref), n = 0; for (var i = 0; i < m[1].length; i++) n = n * 26 + m[1].charCodeAt(i) - 64; return n - 1; }
  function fechaExcel(v) { var d = new Date(Math.round((v - 25569) * 864e5)); return isNaN(d) ? String(v) : d.toISOString().slice(0, 10).split('-').reverse().join('/'); }
  var FECHAS = { 14: 1, 15: 1, 16: 1, 17: 1, 22: 1, 165: 0 };
  function numero(v) { var n = +v; if (!isFinite(n)) return v; return Math.abs(n) >= 1e15 || (Math.abs(n) < 1e-6 && n) ? n.toExponential(4) : new Intl.NumberFormat('es-ES', { maximumFractionDigits: 6 }).format(n); }
  function csv(t) {   // separador , o ; según lo que más aparezca en la primera línea
    var sep = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',', filas = [], f = [], c = '', q = false;
    for (var i = 0; i < t.length; i++) { var ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === sep) { f.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; f.push(c); filas.push(f); f = []; c = ''; } else c += ch; }
    if (c || f.length) { f.push(c); filas.push(f); } return [{ nombre: 'Hoja 1', filas: filas, anchos: [] }];
  }
  async function xlsx(file) {
    await CV.cargar(CV.raiz + 'vendor/jszip.min.js'); const zip = await JSZip.loadAsync(await file.arrayBuffer()), P = new DOMParser();
    const leer = async function (p) { const e = zip.file(p); return e ? P.parseFromString(await e.async('string'), 'application/xml') : null; };
    const wb = await leer('xl/workbook.xml'); if (!wb) throw new Error('no parece un archivo de Excel (.xlsx)');
    const rels = await leer('xl/_rels/workbook.xml.rels'), R = {}; [].forEach.call(rels.getElementsByTagName('Relationship'), function (r) { R[r.getAttribute('Id')] = r.getAttribute('Target'); });
    const ss = await leer('xl/sharedStrings.xml'), S = ss ? [].map.call(ss.getElementsByTagNameNS(X, 'si'), function (si) { return [].map.call(si.getElementsByTagNameNS(X, 't'), function (t) { return t.textContent; }).join(''); }) : [];
    const st = await leer('xl/styles.xml'), xf = st ? [].map.call((st.getElementsByTagNameNS(X, 'cellXfs')[0] || { getElementsByTagNameNS: function () { return []; } }).getElementsByTagNameNS(X, 'xf'), function (x) { return +x.getAttribute('numFmtId'); }) : [];
    const propios = {}; if (st) [].forEach.call(st.getElementsByTagNameNS(X, 'numFmt'), function (n) { if (/[dmy]/i.test(n.getAttribute('formatCode').replace(/\[[^\]]*\]|"[^"]*"/g, ''))) propios[n.getAttribute('numFmtId')] = 1; });
    const hojas = [];
    for (const h of wb.getElementsByTagNameNS(X, 'sheet')) {
      if (h.getAttribute('state') === 'hidden') continue;
      const id = h.getAttribute('r:id') || h.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), ruta = 'xl/' + R[id].replace(/^\/?xl\//, '');
      const doc = await leer(ruta); if (!doc) continue; const filas = [], anchos = [];
      [].forEach.call(doc.getElementsByTagNameNS(X, 'col'), function (c) { for (let i = +c.getAttribute('min'); i <= +c.getAttribute('max') && i < 200; i++) anchos[i - 1] = +c.getAttribute('width'); });
      [].forEach.call(doc.getElementsByTagNameNS(X, 'row'), function (r) {
        const fila = []; [].forEach.call(r.getElementsByTagNameNS(X, 'c'), function (c) {
          const t = c.getAttribute('t'), v = c.getElementsByTagNameNS(X, 'v')[0], is = c.getElementsByTagNameNS(X, 'is')[0], s = +(c.getAttribute('s') || 0); let val = '';
          if (t === 's' && v) val = S[+v.textContent] || ''; else if (t === 'inlineStr' && is) val = is.textContent; else if (t === 'b' && v) val = v.textContent === '1' ? 'VERDADERO' : 'FALSO';
          else if (v && v.textContent !== '') { const fmt = xf[s]; val = (FECHAS[fmt] || propios[fmt]) && isFinite(+v.textContent) ? fechaExcel(+v.textContent) : t === 'str' || t === 'e' ? v.textContent : numero(v.textContent); }
          fila[colNum(c.getAttribute('r'))] = { v: val, num: !t && v && isFinite(+v.textContent) };
        });
        filas[+r.getAttribute('r') - 1] = fila;
      });
      const limpias = filas.map(function (f) { return f || []; });
      while (limpias.length && !limpias[limpias.length - 1].some(function (c) { return c && c.v !== ''; })) limpias.pop();
      if (limpias.length) hojas.push({ nombre: h.getAttribute('name'), filas: limpias, anchos: anchos });
    }
    return hojas;
  }
  async function aPdf(hojas, titulo) {
    await CV.pdflib(); const pdf = await PDFLib.PDFDocument.create(), fo = await pdf.embedFont(PDFLib.StandardFonts.Helvetica), fb = await pdf.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const apaisado = $('orientacion').value === 'h', [PW, PH] = apaisado ? [841.9, 595.3] : [595.3, 841.9], M = 28, cab = $('cabecera').checked, malla = $('malla').checked;
    const ok = function (t, f) { return [...String(t)].map(function (ch) { try { f.encodeText(ch); return ch; } catch (e) { return '?'; } }).join(''); };
    for (const h of hojas) {
      const nc = Math.max(...h.filas.map(function (f) { return f.length; }), 1);
      let w = []; for (let c = 0; c < nc; c++) { let m = h.anchos[c] ? h.anchos[c] * 5.5 : 0; if (!m) h.filas.slice(0, 200).forEach(function (f) { if (f[c]) m = Math.max(m, fo.widthOfTextAtSize(String(f[c].v), 9) + 10); }); w.push(Math.min(Math.max(m, 30), 220)); }
      const total = w.reduce(function (a, b) { return a + b; }, 0), k = Math.min(1, (PW - 2 * M) / total); w = w.map(function (x) { return x * k; });
      const tam = Math.max(5.5, 9 * Math.min(1, k * 1.15)), alto = tam * 1.9;
      let page = null, y = 0;
      const nueva = function () { page = pdf.addPage([PW, PH]); y = PH - M; page.drawText(ok(titulo + (hojas.length > 1 ? ' · ' + h.nombre : ''), fb), { x: M, y: y - 10, size: 11, font: fb, color: PDFLib.rgb(.1, .14, .12) }); y -= 24; };
      const fila = function (f, negrita) {
        if (y - alto < M) { nueva(); if (cab && h.filas[0] !== f) fila(h.filas[0], true); }
        let x = M; for (let c = 0; c < nc; c++) {
          const cel = f[c]; if (negrita) page.drawRectangle({ x: x, y: y - alto, width: w[c], height: alto, color: PDFLib.rgb(.9, .94, .92) });
          if (malla) page.drawRectangle({ x: x, y: y - alto, width: w[c], height: alto, borderColor: PDFLib.rgb(.75, .78, .77), borderWidth: .4 });
          if (cel && cel.v !== '') {
            const fnt = negrita ? fb : fo; let t = ok(cel.v, fnt); while (t.length > 1 && fnt.widthOfTextAtSize(t, tam) > w[c] - 6) t = t.slice(0, -2) + '…';
            const tw = fnt.widthOfTextAtSize(t, tam); page.drawText(t, { x: cel.num ? x + w[c] - 3 - tw : x + 3, y: y - alto + tam * .6, size: tam, font: fnt, color: PDFLib.rgb(.1, .1, .1) });
          }
          x += w[c];
        }
        y -= alto;
      };
      nueva(); h.filas.forEach(function (f, i) { fila(f, cab && i === 0); });
    }
    pdf.setProducer('Conversor AURZANE'); return pdf;
  }
  var hojas = null, nombre = '';
  async function abrir(files) {
    const f = files[0]; nombre = CV.base(f.name); CV.estado(est, 'Leyendo ' + f.name + '…');
    try {
      hojas = /\.csv$/i.test(f.name) || f.type === 'text/csv' ? csv(await f.text()) : /\.xlsx$/i.test(f.name) ? await xlsx(f) : null;
      if (!hojas) return CV.estado(est, /\.xls$/i.test(f.name) ? 'Es un .xls antiguo. Ábrelo en Excel y guárdalo como .xlsx.' : 'Elige un archivo de Excel (.xlsx) o CSV.', true);
      $('lista').innerHTML = hojas.map(function (h) { return '<li><span class="pdfi">XLSX</span><span class="nom"></span><span class="peso">' + h.filas.length + ' filas</span></li>'; }).join('');
      [].forEach.call($('lista').querySelectorAll('.nom'), function (n, i) { n.textContent = hojas[i].nombre; });
      $('convertir').disabled = false; CV.estado(est, hojas.length + (hojas.length === 1 ? ' hoja lista.' : ' hojas listas.') + ' Elige las opciones y pulsa «Crear PDF».');
    } catch (e) { CV.estado(est, 'No se pudo leer: ' + e.message, true); }
  }
  $('convertir').onclick = async function () {
    this.disabled = true;
    try { const pdf = await aPdf(hojas, nombre), b = await pdf.save(); CV.bajar(new Blob([b], { type: 'application/pdf' }), nombre + '.pdf'); CV.estado(est, 'Listo: ' + nombre + '.pdf, ' + pdf.getPageCount() + ' páginas.'); }
    catch (e) { CV.estado(est, 'No se pudo crear el PDF: ' + e.message, true); }
    this.disabled = false;
  };
  CV.zona($('soltar'), $('archivo'), abrir);
})();
