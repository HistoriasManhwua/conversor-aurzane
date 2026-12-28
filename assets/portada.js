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
/* buscador de la portada: filtra las herramientas mientras escribes */
(function () {
  var q = document.getElementById('buscar'); if (!q) return;
  function norm(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  q.addEventListener('input', function () {
    var p = norm(q.value).split(/\s+/).filter(Boolean), hay = 0;
    [].forEach.call(document.querySelectorAll('.grupo'), function (g) {
      var n = 0; [].forEach.call(g.querySelectorAll('.pieza'), function (a) { var ok = p.every(function (w) { return norm(a.dataset.q).indexOf(w) >= 0; }); a.hidden = !ok; if (ok) n++; });
      g.hidden = !n; hay += n;
    });
    document.getElementById('sinres').hidden = !!hay;
  });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = document.querySelector('.pieza:not([hidden])'); if (a) location.href = a.href; } });
})();
