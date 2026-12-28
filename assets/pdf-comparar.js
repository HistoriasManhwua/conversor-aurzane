/* Comparar PDF: saca el texto de dos versiones de un documento y marca qué se añadió y qué se quitó, palabra a palabra */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), docs = [];
  async function texto(f) { const pdf = await (await CV.pdfjs()).getDocument({ data: await f.arrayBuffer() }).promise, t = []; for (let p = 1; p <= pdf.numPages; p++) (await CV.parrafosPagina(await pdf.getPage(p))).forEach(function (x) { t.push(x.texto); }); return t.join('\n'); }
  function dif(a, b) {   // diferencias por palabras (Myers simplificado con LCS por bloques de párrafo)
    const A = a.split(/(\s+)/), B = b.split(/(\s+)/), n = A.length, m = B.length;
    if (n * m > 4e7) return null;
    const L = []; for (let i = 0; i <= n; i++) L.push(new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const r = []; let i = 0, j = 0;
    const push = function (t, s) { const u = r[r.length - 1]; if (u && u.t === t) u.s += s; else r.push({ t: t, s: s }); };
    while (i < n && j < m) { if (A[i] === B[j]) { push('=', A[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) push('-', A[i++]); else push('+', B[j++]); }
    while (i < n) push('-', A[i++]); while (j < m) push('+', B[j++]); return r;
  }
  function pintar() {
    $('lista').innerHTML = docs.map(function (f, i) { return '<li><span class="pdfi">' + (i ? 'NUEVO' : 'ANTES') + '</span><span class="nom"></span><span class="peso">' + CV.peso(f.size) + '</span></li>'; }).join('');
    [].forEach.call($('lista').querySelectorAll('.nom'), function (n, i) { n.textContent = docs[i].name; });
    $('convertir').disabled = docs.length !== 2; CV.estado(est, docs.length === 2 ? 'Pulsa «Comparar».' : docs.length ? 'Ahora elige la otra versión.' : '');
  }
  CV.zona($('soltar'), $('archivo'), function (files) { files.filter(CV.esPdf).forEach(function (f) { if (docs.length === 2) docs.shift(); docs.push(f); }); pintar(); });
  $('convertir').onclick = async function () {
    CV.estado(est, 'Leyendo los dos documentos…');
    try {
      const a = await texto(docs[0]), b = await texto(docs[1]), r = dif(a, b);
      if (!r) return CV.estado(est, 'Los documentos son demasiado largos para compararlos enteros en el navegador. Prueba por partes con «Dividir PDF».', true);
      let mas = 0, menos = 0; const v = $('resultadoDif'); v.innerHTML = '';
      r.forEach(function (x) { const e = document.createElement(x.t === '=' ? 'span' : x.t === '+' ? 'ins' : 'del'); e.textContent = x.s; v.appendChild(e); if (x.t === '+') mas += x.s.trim().split(/\s+/).filter(Boolean).length; if (x.t === '-') menos += x.s.trim().split(/\s+/).filter(Boolean).length; });
      v.hidden = false; CV.estado(est, mas || menos ? 'Cambios: ' + mas + ' palabras añadidas (en verde) y ' + menos + ' quitadas (en rojo).' : 'Los dos documentos tienen el mismo texto.');
    } catch (e) { CV.estado(est, 'No se pudo comparar: ' + e.message, true); }
  };
})();
