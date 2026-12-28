/* Portada: según el archivo que sueltes, abre la herramienta que toca (o te deja elegir si hay varias) y le pasa el archivo */
(function () {
  var est = document.getElementById('estado');
  var PDF = [['unir-pdf/', 'Unir'], ['comprimir-pdf/', 'Comprimir'], ['dividir-pdf/', 'Dividir'], ['pdf-a-jpg/', 'A JPG'], ['pdf-a-word/', 'A Word'], ['editar-pdf/', 'Editar'], ['firmar-pdf/', 'Firmar'], ['organizar-pdf/', 'Organizar']];
  var IMG = [['jpg-a-pdf/', 'Pasar a PDF'], ['escanear-a-pdf/', 'Escanear'], ['ocr-pdf/', 'Sacar el texto'], ['comprimir-imagen/', 'Comprimir'], ['redimensionar-imagen/', 'Cambiar tamaño'], ['convertir-imagen/', 'Cambiar formato']];
  function tipo(f) {
    if (CV.esPdf(f)) return 'pdf';
    if (/\.docx$/i.test(f.name)) return 'docx';
    if (/\.(xlsx|csv)$/i.test(f.name)) return 'xlsx';
    if (/\.html?$/i.test(f.name)) return 'html';
    if (/\.hei[cf]$/i.test(f.name) || /hei[cf]/.test(f.type)) return 'heic';
    if (/^(video|audio)\//.test(f.type) || /\.(mp4|mov|m4a|webm|mkv|wav|aac)$/i.test(f.name)) return 'av';
    if (/^image\//.test(f.type)) return 'img';
    return null;
  }
  function ir(files, d) { CV.estado(est, 'Abriendo la herramienta…'); CV.dejar(files).then(function () { location.href = d; }); }
  CV.zona(document.getElementById('soltar'), document.getElementById('archivo'), function (files) {
    var t = tipo(files[0]); files = files.filter(function (f) { return tipo(f) === t; });
    if (!t) return CV.estado(est, 'Todavía no convertimos archivos «' + (files[0] ? files[0].name.split('.').pop() : '?') + '». Prueba con PDF, Word, Excel, fotos o vídeos.', true);
    if (t === 'heic') return ir(files, 'heic-a-jpg/');
    if (t === 'docx') return ir(files, 'word-a-pdf/');
    if (t === 'xlsx') return ir(files, 'excel-a-pdf/');
    if (t === 'html') return ir(files, 'html-a-pdf/');
    if (t === 'av') return ir(files, 'mp4-a-mp3/');
    var ops = t === 'pdf' ? PDF : IMG;
    est.classList.remove('error'); est.innerHTML = '';
    var p = document.createElement('div'); p.className = 'acciones'; p.innerHTML = '<span style="align-self:center;font-weight:700">¿Qué quieres hacer con ' + (files.length > 1 ? 'estos ' + files.length + ' archivos' : 'este archivo') + '?</span>';
    ops.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'boton'; b.textContent = o[1]; b.onclick = function () { ir(files, o[0]); }; p.appendChild(b); });
    est.appendChild(p);
  });
})();
/* portada: pestañas por categoría y buscador que mira en todas */
(function () {
  var q = document.getElementById('buscar'), tabs = [].slice.call(document.querySelectorAll('.pestanas [role=tab]')), grupos = [].slice.call(document.querySelectorAll('.grupo[role=tabpanel]'));
  function activar(id, foco) { tabs.forEach(function (t) { var si = t.getAttribute('aria-controls') === id; t.setAttribute('aria-selected', si); t.tabIndex = si ? 0 : -1; if (si && foco) t.focus(); }); grupos.forEach(function (g) { g.hidden = g.id !== id; }); }
  tabs.forEach(function (t, i) {
    t.onclick = function () { if (q) q.value = ''; limpiar(); activar(t.getAttribute('aria-controls')); history.replaceState(null, '', '#' + t.getAttribute('aria-controls')); };
    t.onkeydown = function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; activar(n.getAttribute('aria-controls'), true); } };
  });
  function limpiar() { [].forEach.call(document.querySelectorAll('.pieza, .panel'), function (e) { e.hidden = false; }); document.getElementById('sinres').hidden = true; document.querySelector('.pestanas').hidden = false; }
  function ir() { var h = location.hash.slice(1); if (grupos.some(function (g) { return g.id === h; })) { activar(h); var p = document.querySelector('.pestanas'); if (p) p.scrollIntoView({ block: 'start' }); } }
  window.addEventListener('hashchange', ir); ir();
  if (!q) return;
  function norm(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  q.addEventListener('input', function () {
    var p = norm(q.value).split(/\s+/).filter(Boolean), hay = 0;
    if (!p.length) { limpiar(); var sel = tabs.find(function (t) { return t.getAttribute('aria-selected') === 'true'; }); return activar(sel ? sel.getAttribute('aria-controls') : grupos[0].id); }
    document.querySelector('.pestanas').hidden = true;
    grupos.forEach(function (g) { var n = 0; [].forEach.call(g.querySelectorAll('.panel'), function (pa) { var m = 0; [].forEach.call(pa.querySelectorAll('.pieza'), function (a) { var ok = p.every(function (w) { return norm(a.dataset.q).indexOf(w) >= 0; }); a.hidden = !ok; if (ok) m++; }); pa.hidden = !m; n += m; }); g.hidden = !n; hay += n; });
    document.getElementById('sinres').hidden = !!hay;
  });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = document.querySelector('.grupo:not([hidden]) .pieza:not([hidden])'); if (a) location.href = a.href; } });
})();
