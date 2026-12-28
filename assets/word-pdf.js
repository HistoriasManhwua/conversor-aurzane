/* Word (.docx) a PDF con un motor propio de Conversor AURZANE.
   Lee el .docx (un ZIP con XML) con JSZip y dibuja cada página con pdf-lib: párrafos, títulos, negrita, cursiva,
   subrayado, tamaños y colores, alineación, sangrías, listas, tablas, imágenes, saltos de página, tamaño y márgenes.
   No sube nada: todo pasa en el navegador. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), f = null;
  var W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  function hijos(n, nombre) { var r = []; if (!n) return r; for (var c = n.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && (!nombre || c.localName === nombre)) r.push(c); return r; }
  function hijo(n, nombre) { return hijos(n, nombre)[0] || null; }
  function at(n, a) { return n ? (n.getAttributeNS(W, a) || n.getAttribute('w:' + a)) : null; }
  function tw(v, d) { return v == null ? d : (+v) / 20; }   // twips a puntos

  async function convertir(file) {
    await CV.cargar(CV.raiz + 'vendor/jszip.min.js'); await CV.pdflib();
    const zip = await JSZip.loadAsync(await file.arrayBuffer()), P = new DOMParser();
    const leer = async function (p) { const e = zip.file(p); return e ? P.parseFromString(await e.async('string'), 'application/xml') : null; };
    const doc = await leer('word/document.xml'); if (!doc) throw new Error('no parece un archivo de Word (.docx)');
    const estilos = await leer('word/styles.xml'), numeracion = await leer('word/numbering.xml'), rels = await leer('word/_rels/document.xml.rels');
    // relaciones (imágenes)
    const REL = {}; if (rels) [].forEach.call(rels.getElementsByTagName('Relationship'), function (r) { REL[r.getAttribute('Id')] = r.getAttribute('Target'); });
    // estilos de párrafo: herencia simple (basedOn) de tamaño, negrita, alineación, espaciado
    const EST = {}, DEF = { sz: 11, b: false, i: false, color: null, font: '', after: 8, before: 0, line: 1.15, jc: 'left' };
    function rpr(n, o) {
      if (!n) return o; const sz = hijo(n, 'sz'), b = hijo(n, 'b'), i = hijo(n, 'i'), u = hijo(n, 'u'), c = hijo(n, 'color'), fo = hijo(n, 'rFonts'), cap = hijo(n, 'caps'), st = hijo(n, 'strike');
      if (sz) o.sz = +at(sz, 'val') / 2; if (b) o.b = at(b, 'val') !== '0' && at(b, 'val') !== 'false'; if (i) o.i = at(i, 'val') !== '0' && at(i, 'val') !== 'false';
      if (u) o.u = at(u, 'val') !== 'none'; if (c && at(c, 'val') && at(c, 'val') !== 'auto') o.color = at(c, 'val'); if (fo) o.font = at(fo, 'ascii') || at(fo, 'hAnsi') || o.font;
      if (cap) o.caps = at(cap, 'val') !== '0'; if (st) o.strike = at(st, 'val') !== '0'; return o;
    }
    function ppr(n, o) {
      if (!n) return o; const sp = hijo(n, 'spacing'), jc = hijo(n, 'jc'), ind = hijo(n, 'ind');
      if (sp) { if (at(sp, 'after') != null) o.after = tw(at(sp, 'after')); if (at(sp, 'before') != null) o.before = tw(at(sp, 'before')); if (at(sp, 'line') != null && (at(sp, 'lineRule') || 'auto') === 'auto') o.line = +at(sp, 'line') / 240; }
      if (jc) o.jc = { center: 'center', right: 'right', end: 'right', both: 'both', distribute: 'both' }[at(jc, 'val')] || 'left';
      const npS = hijo(n, 'numPr'); if (npS) { o.numId = at(hijo(npS, 'numId'), 'val'); o.ilvl = at(hijo(npS, 'ilvl'), 'val') || '0'; }
      if (ind) { o.left = tw(at(ind, 'left') || at(ind, 'start'), o.left || 0); o.right = tw(at(ind, 'right') || at(ind, 'end'), o.right || 0); o.first = at(ind, 'hanging') != null ? -tw(at(ind, 'hanging')) : tw(at(ind, 'firstLine'), o.first || 0); }
      return o;
    }
    if (estilos) {
      const dd = estilos.getElementsByTagNameNS(W, 'docDefaults')[0];
      if (dd) { rpr(dd.getElementsByTagNameNS(W, 'rPr')[0], DEF); ppr(dd.getElementsByTagNameNS(W, 'pPr')[0], DEF); }
      const lista = [].slice.call(estilos.getElementsByTagNameNS(W, 'style'));
      const porId = {}; lista.forEach(function (s) { porId[at(s, 'styleId')] = s; });
      const resolver = function (id, vistos) {
        if (EST[id]) return EST[id]; const s = porId[id]; if (!s || (vistos || {})[id]) return Object.assign({}, DEF);
        const base = hijo(s, 'basedOn'), o = base ? Object.assign({}, resolver(at(base, 'val'), Object.assign({}, vistos, { [id]: 1 }))) : Object.assign({}, DEF);
        ppr(hijo(s, 'pPr'), o); rpr(hijo(s, 'rPr'), o); return (EST[id] = o);
      };
      Object.keys(porId).forEach(function (id) { resolver(id); });
    }
    // numeración: viñeta o número por nivel
    const NUM = {}, ABS = {};
    if (numeracion) {
      [].forEach.call(numeracion.getElementsByTagNameNS(W, 'abstractNum'), function (a) {
        const lv = {}; hijos(a, 'lvl').forEach(function (l) { const fmt = hijo(l, 'numFmt'), txt = hijo(l, 'lvlText'), ind = hijo(hijo(l, 'pPr'), 'ind'); lv[at(l, 'ilvl')] = { fmt: fmt ? at(fmt, 'val') : 'bullet', txt: txt ? at(txt, 'val') : '•', left: ind ? tw(at(ind, 'left') || at(ind, 'start'), 36) : 36 }; });
        ABS[at(a, 'abstractNumId')] = lv;
      });
      [].forEach.call(numeracion.getElementsByTagNameNS(W, 'num'), function (n) { const a = hijo(n, 'abstractNumId'); if (a) NUM[at(n, 'numId')] = ABS[at(a, 'val')]; });
    }
    // página
    const body = doc.getElementsByTagNameNS(W, 'body')[0], sect = hijos(body, 'sectPr')[0];
    const pgSz = hijo(sect, 'pgSz'), pgMar = hijo(sect, 'pgMar');
    const PW = tw(at(pgSz, 'w'), 595.3), PH = tw(at(pgSz, 'h'), 841.9), ML = tw(at(pgMar, 'left'), 72), MR = tw(at(pgMar, 'right'), 72), MT = tw(at(pgMar, 'top'), 72), MB = tw(at(pgMar, 'bottom'), 72);
    // fuentes estándar (sin descargar nada): Helvetica para las de palo seco, Times para las de serifa, Courier para las monoespaciadas
    const pdf = await PDFLib.PDFDocument.create(), SF = PDFLib.StandardFonts, F = {};
    const familia = function (n) { n = (n || '').toLowerCase(); return /times|georgia|cambria|garamond|book|serif|palatino|baskerville/.test(n) && !/sans/.test(n) ? 'T' : /courier|mono|consol/.test(n) ? 'C' : 'H'; };
    const NOMBRES = { H: ['Helvetica', 'HelveticaBold', 'HelveticaOblique', 'HelveticaBoldOblique'], T: ['TimesRoman', 'TimesRomanBold', 'TimesRomanItalic', 'TimesRomanBoldItalic'], C: ['Courier', 'CourierBold', 'CourierOblique', 'CourierBoldOblique'] };
    async function fuente(o) { const k = familia(o.font) + (o.b ? 1 : 0) + (o.i ? 2 : 0); if (!F[k]) F[k] = await pdf.embedFont(SF[NOMBRES[k[0]][(o.b ? 1 : 0) + (o.i ? 2 : 0)]]); return F[k]; }
    const limpiar = function (t, fo) { return [...t].map(function (ch) { try { fo.encodeText(ch); return ch; } catch (e) { return ({ '\u2010': '-', '\u2011': '-', '\u2212': '-', '\u00a0': ' ', '\u200b': '' })[ch] != null ? ({ '\u2010': '-', '\u2011': '-', '\u2212': '-', '\u00a0': ' ', '\u200b': '' })[ch] : '?'; } }).join(''); };
    const rgb = function (h) { if (!h || !/^[0-9a-f]{6}$/i.test(h)) return PDFLib.rgb(0, 0, 0); const n = parseInt(h, 16); return PDFLib.rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

    let page = null, y = 0; const nueva = function () { page = pdf.addPage([PW, PH]); y = PH - MT; };
    nueva();
    const contadores = {};
    // trozos de un párrafo: [{t, o, fo}] o imágenes {img, w, h}
    async function trozos(p, base) {
      const out = [];
      for (const r of p.getElementsByTagNameNS(W, 'r')) {
        if (r.parentNode.localName === 'del') continue;   // cambios borrados
        const o = rpr(hijo(r, 'rPr'), Object.assign({}, base)); const rs = hijo(hijo(r, 'rPr'), 'rStyle'); if (rs && EST[at(rs, 'val')]) rpr(null, o);
        for (const c of hijos(r)) {
          if (c.localName === 't') { let t = c.textContent; if (o.caps) t = t.toUpperCase(); out.push({ t: t, o: o, fo: await fuente(o) }); }
          else if (c.localName === 'tab') out.push({ t: '    ', o: o, fo: await fuente(o) });
          else if (c.localName === 'br') out.push(at(c, 'type') === 'page' ? { salto: 1 } : { nl: 1 });
          else if (c.localName === 'drawing') {
            const blip = c.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/main', 'blip')[0], ext = c.getElementsByTagNameNS('http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', 'extent')[0];
            const id = blip && (blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed') || blip.getAttribute('r:embed'));
            if (id && REL[id]) {
              const ruta = 'word/' + REL[id].replace(/^\.?\//, ''), e = zip.file(ruta);
              if (e) { try { const by = await e.async('uint8array'), img = /\.png$/i.test(ruta) ? await pdf.embedPng(by) : /\.jpe?g$/i.test(ruta) ? await pdf.embedJpg(by) : null; if (img) out.push({ img: img, w: ext ? +ext.getAttribute('cx') / 12700 : img.width * .75, h: ext ? +ext.getAttribute('cy') / 12700 : img.height * .75 }); } catch (x) {} }
            }
          }
        }
      }
      return out;
    }
    // coloca un párrafo en un ancho dado; dibuja si 'dibuja' (para tablas se mide primero)
    async function parrafo(p, x0, ancho, dibuja, enTabla) {
      const pp = hijo(p, 'pPr'), ps = hijo(pp, 'pStyle'), est = Object.assign({}, ps && EST[at(ps, 'val')] ? EST[at(ps, 'val')] : (EST.Normal || DEF));
      ppr(pp, est); const base = rpr(hijo(pp, 'rPr'), Object.assign({}, est));
      if (enTabla) { est.before = 0; est.after = Math.min(est.after, 2); }
      let pref = '', izq = est.left || 0, prim = est.first || 0;
      const np = hijo(pp, 'numPr');
      if (np || est.numId) {
        const nid = np && hijo(np, 'numId') ? at(hijo(np, 'numId'), 'val') : est.numId, lvl = (np && hijo(np, 'ilvl') ? at(hijo(np, 'ilvl'), 'val') : est.ilvl) || '0', def = NUM[nid] && NUM[nid][lvl];
        if (def && nid !== '0') {
          const k = nid + ':' + lvl; contadores[k] = (contadores[k] || 0) + 1; Object.keys(contadores).forEach(function (q) { if (q.indexOf(nid + ':') === 0 && +q.split(':')[1] > +lvl) delete contadores[q]; });
          const n = contadores[k], romano = function (v) { return ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'][v] || String(v); };
          pref = def.fmt === 'bullet' ? '•' : def.txt.replace(/%\d/, def.fmt === 'lowerLetter' ? String.fromCharCode(96 + n) : def.fmt === 'upperLetter' ? String.fromCharCode(64 + n) : def.fmt === 'lowerRoman' ? romano(n) : def.fmt === 'upperRoman' ? romano(n).toUpperCase() : n);
          izq = est.left || def.left || 36; prim = 0;
        }
      }
      const items = await trozos(p, base);
      if (items.some(function (i) { return i.salto; }) && dibuja && !enTabla) { /* salto de página dentro del párrafo: se respeta al final */ }
      // palabras
      const pal = []; items.forEach(function (it) {
        if (it.img || it.nl || it.salto) { pal.push(it); return; }
        it.t.split(/(\s+)/).forEach(function (w) { if (w) pal.push({ t: limpiar(w, it.fo), o: it.o, fo: it.fo, esp: /^\s+$/.test(w) }); });
      });
      const tam = function (w) { return w.img ? w.w : w.fo.widthOfTextAtSize(w.t, w.o.sz); };
      const lineas = []; let actual = [], usado = 0, maxW = ancho - izq - (est.right || 0);
      const cerrar = function (forzada) { while (actual.length && actual[actual.length - 1].esp) actual.pop(); lineas.push({ w: actual, ult: forzada }); actual = []; usado = 0; };
      let primera = true;
      for (const w of pal) {
        if (w.salto) { cerrar(true); lineas.push({ salto: 1 }); continue; }
        if (w.nl) { cerrar(true); continue; }
        const lim = maxW - (primera ? prim : 0), t = tam(w);
        if (w.esp && !actual.length) continue;
        if (usado + t > lim && actual.length) { cerrar(false); primera = false; if (w.esp) continue; }
        if (t > lim && !w.img && w.t.length > 1) {   // palabra más larga que la línea: se parte
          let s = ''; for (const ch of w.t) { if (w.fo.widthOfTextAtSize(s + ch, w.o.sz) > lim) { actual.push(Object.assign({}, w, { t: s })); cerrar(false); primera = false; s = ''; } s += ch; } if (s) { actual.push(Object.assign({}, w, { t: s })); usado = w.fo.widthOfTextAtSize(s, w.o.sz); } continue;
        }
        actual.push(w); usado += t;
      }
      cerrar(true);
      let alto = est.before;
      const sizes = lineas.map(function (l) { return l.salto ? 0 : Math.max(est.sz || base.sz, ...l.w.map(function (w) { return w.img ? w.h : w.o.sz; })); });
      lineas.forEach(function (l, k) { alto += l.salto ? 0 : (l.w.some(function (w) { return w.img; }) ? sizes[k] + 4 : sizes[k] * 1.2 * est.line); });
      alto += est.after;
      if (!dibuja) return alto;
      // dibujo
      y -= est.before; let k = 0;
      for (const l of lineas) {
        if (l.salto) { nueva(); k++; continue; }
        const conImg = l.w.some(function (w) { return w.img; }), lh = conImg ? sizes[k] + 4 : sizes[k] * 1.2 * est.line;
        if (!enTabla && y - lh < MB) nueva();
        const desde = x0 + izq + (k === 0 ? prim : 0), lim = maxW - (k === 0 ? prim : 0);
        let anchoL = l.w.reduce(function (s, w) { return s + tam(w); }, 0), x = desde, extra = 0;
        if (est.jc === 'center') x += (lim - anchoL) / 2; else if (est.jc === 'right') x += lim - anchoL;
        else if (est.jc === 'both' && !l.ult) { const esp = l.w.filter(function (w) { return w.esp; }).length; if (esp) extra = (lim - anchoL) / esp; }
        if (k === 0 && pref) { const fo = await fuente(base); page.drawText(limpiar(pref, fo), { x: x0 + izq - Math.max(14, fo.widthOfTextAtSize(limpiar(pref, fo), base.sz) + 6), y: y - sizes[k], size: base.sz, font: fo, color: rgb(base.color) }); }
        const yb = y - (conImg ? sizes[k] : sizes[k] * (1 + (est.line - 1) * .5));
        // se juntan las palabras seguidas con el mismo estilo en un solo texto; la justificación usa el espaciado entre palabras del PDF
        const seg = []; for (const w of l.w) { const u = seg[seg.length - 1]; if (!w.img && u && !u.img && u.o === w.o) { u.t += w.t; u.n += w.esp ? (w.t.match(/ /g) || []).length : 0; } else seg.push(w.img ? w : { t: w.t, o: w.o, fo: w.fo, n: w.esp ? (w.t.match(/ /g) || []).length : 0 }); }
        for (const g of seg) {
          if (g.img) { page.drawImage(g.img, { x: x, y: yb, width: g.w, height: g.h }); x += g.w; continue; }
          const ancho2 = g.fo.widthOfTextAtSize(g.t, g.o.sz) + g.n * extra;
          if (extra) page.pushOperators(PDFLib.setWordSpacing(extra));
          page.drawText(g.t, { x: x, y: yb, size: g.o.sz, font: g.fo, color: rgb(g.o.color) });
          if (extra) page.pushOperators(PDFLib.setWordSpacing(0));
          if (g.o.u) page.drawLine({ start: { x: x, y: yb - 1.5 }, end: { x: x + ancho2, y: yb - 1.5 }, thickness: .6, color: rgb(g.o.color) });
          if (g.o.strike) page.drawLine({ start: { x: x, y: yb + g.o.sz * .3 }, end: { x: x + ancho2, y: yb + g.o.sz * .3 }, thickness: .6, color: rgb(g.o.color) });
          x += ancho2;
        }
        y -= lh; k++;
      }
      y -= est.after; return alto;
    }
    async function tabla(t) {
      const grid = hijos(hijo(t, 'tblGrid'), 'gridCol').map(function (g) { return tw(at(g, 'w'), 60); });
      const disp = PW - ML - MR, total = grid.reduce(function (a, b) { return a + b; }, 0) || disp, k = Math.min(1, disp / total), cols = grid.map(function (g) { return g * k; });
      const pad = 4;
      for (const tr of hijos(t, 'tr')) {
        const celdas = hijos(tr, 'tc'); let ci = 0; const pos = [];
        for (const tc of celdas) { const span = +(at(hijo(hijo(tc, 'tcPr'), 'gridSpan'), 'val') || 1), w = cols.slice(ci, ci + span).reduce(function (a, b) { return a + b; }, 0) || disp / celdas.length; pos.push({ tc: tc, x: ML + cols.slice(0, ci).reduce(function (a, b) { return a + b; }, 0), w: w }); ci += span; }
        let alto = 0; for (const c of pos) { let h = 0; for (const p of hijos(c.tc, 'p')) h += await parrafo(p, 0, c.w - 2 * pad, false, true); alto = Math.max(alto, h + 2 * pad); }
        if (y - alto < MB) nueva();
        const y0 = y;
        for (const c of pos) {
          const sh = hijo(hijo(c.tc, 'tcPr'), 'shd'), fill = sh && at(sh, 'fill') && at(sh, 'fill') !== 'auto' ? at(sh, 'fill') : null;
          if (fill) page.drawRectangle({ x: c.x, y: y0 - alto, width: c.w, height: alto, color: rgb(fill) });
          page.drawRectangle({ x: c.x, y: y0 - alto, width: c.w, height: alto, borderColor: PDFLib.rgb(.55, .55, .55), borderWidth: .5 });
          y = y0 - pad; for (const p of hijos(c.tc, 'p')) await parrafo(p, c.x + pad, c.w - 2 * pad, true, true);
        }
        y = y0 - alto;
      }
      y -= 8;
    }
    const bloques = hijos(body).filter(function (n) { return n.localName === 'p' || n.localName === 'tbl' || n.localName === 'sdt'; });
    for (let i = 0; i < bloques.length; i++) {
      let b = bloques[i];
      if (b.localName === 'sdt') { const c = hijo(b, 'sdtContent'); for (const s of hijos(c)) { if (s.localName === 'p') await parrafo(s, ML, PW - ML - MR, true); else if (s.localName === 'tbl') await tabla(s); } continue; }
      if (b.localName === 'tbl') await tabla(b); else { if (hijo(hijo(b, 'pPr'), 'pageBreakBefore')) nueva(); await parrafo(b, ML, PW - ML - MR, true); }
      if (i % 20 === 0) { $('barra').style.width = (i / bloques.length * 100) + '%'; await new Promise(function (r) { setTimeout(r, 0); }); }
    }
    pdf.setProducer('Conversor AURZANE'); pdf.setTitle(CV.base(file.name));
    return { bytes: await pdf.save(), paginas: pdf.getPageCount() };
  }
  async function abrir(files) {
    f = files.find(function (x) { return /\.docx$/i.test(x.name); });
    if (!f) return CV.estado(est, files[0] && /\.doc$/i.test(files[0].name) ? 'Es un .doc antiguo. Ábrelo en Word y guárdalo como .docx, o espera a la versión con servidor.' : 'Elige un documento de Word (.docx).', true);
    $('lista').innerHTML = '<li><span class="pdfi">DOCX</span><span class="nom"></span><span class="peso"></span></li>';
    $('lista').querySelector('.nom').textContent = f.name; $('lista').querySelector('.peso').textContent = CV.peso(f.size);
    CV.estado(est, 'Convirtiendo ' + f.name + '…'); $('barra').style.width = '5%';
    try {
      const r = await convertir(f); $('barra').style.width = '100%';
      const n = CV.base(f.name) + '.pdf', b = new Blob([r.bytes], { type: 'application/pdf' }); CV.bajar(b, n);
      CV.estado(est, 'Listo: ' + n + ', ' + r.paginas + (r.paginas === 1 ? ' página' : ' páginas') + ' (' + CV.peso(r.bytes.length) + '). Revisa el resultado: los diseños muy complejos pueden salir simplificados.');
    } catch (e) { CV.estado(est, 'No se pudo convertir: ' + e.message, true); $('barra').style.width = '0'; }
  }
  CV.zona($('soltar'), $('archivo'), abrir);
})();
