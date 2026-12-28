/* Motor propio de lectura de PDF: rehace líneas y párrafos a partir del texto con posición de pdf.js,
   y detecta títulos (por tamaño), negritas y texto centrado. Lo usan PDF a Word, PDF a Markdown y Comparar PDF. */
(function () {
  CV.parrafosPagina = async function (pag) {
    const tc = await pag.getTextContent(), vw = pag.getViewport({ scale: 1 }).width;
    const it = tc.items.filter(function (i) { return i.str !== undefined; }).map(function (i) { return { s: i.str, x: i.transform[4], y: i.transform[5], h: Math.hypot(i.transform[2], i.transform[3]) || i.height, w: i.width, b: /bold|black|heavy|semibold/i.test((tc.styles[i.fontName] || {}).fontFamily + ' ' + i.fontName), fin: i.hasEOL }; });
    const lineas = []; it.sort(function (a, b) { return b.y - a.y || a.x - b.x; });
    it.forEach(function (i) { const u = lineas[lineas.length - 1]; if (!i.s.trim() && !i.fin) { if (u) u.t.push(i); return; } if (u && Math.abs(u.y - i.y) < Math.max(2, i.h * .4)) u.t.push(i); else lineas.push({ y: i.y, h: i.h, t: [i] }); });
    lineas.forEach(function (l) { l.t.sort(function (a, b) { return a.x - b.x; }); l.h = Math.max.apply(null, l.t.map(function (i) { return i.h || 0; })); l.x = l.t[0].x; l.fin = l.t[l.t.length - 1].x + l.t[l.t.length - 1].w; });
    const tams = lineas.map(function (l) { return Math.round(l.h); }).sort(function (a, b) { return a - b; }), normal = tams[Math.floor(tams.length / 2)] || 11;
    const pars = [];
    lineas.forEach(function (l, k) {
      const prev = lineas[k - 1], u = pars[pars.length - 1], salto = prev ? prev.y - l.y : 0;
      const sigue = u && prev && Math.abs(prev.h - l.h) < 1 && salto < l.h * 1.75 && !(prev.fin < vw * .6 && /[.:!?]$/.test(prev.t.map(function (i) { return i.s; }).join('').trim()));
      if (sigue) u.l.push(l); else pars.push({ l: [l], h: l.h, centro: Math.abs((l.x + l.fin) / 2 - vw / 2) < vw * .05 && l.fin - l.x < vw * .6 });
    });
    return pars.map(function (pa) {
      const runs = [];
      pa.l.forEach(function (l, k) {
        l.t.forEach(function (i, j) {
          let s = i.s; const ant = l.t[j - 1]; if (ant && i.x - (ant.x + ant.w) > i.h * .2 && !/\s$/.test(ant.s) && !/^\s/.test(s)) s = ' ' + s;
          const u = runs[runs.length - 1]; if (u && u.b === i.b) u.t += s; else runs.push({ t: s, b: i.b });
        });
        if (k < pa.l.length - 1) { const u = runs[runs.length - 1]; if (/-$/.test(u.t)) u.t = u.t.slice(0, -1); else u.t += ' '; }
      });
      const texto = runs.map(function (r) { return r.t; }).join('').replace(/\s+/g, ' ').trim();
      return { runs: runs, texto: texto, h: pa.h, nivel: pa.h > normal * 1.7 ? 1 : pa.h > normal * 1.25 ? 2 : 0, centro: pa.centro };
    }).filter(function (p) { return p.texto; });
  };
})();
