/* Portada: según el archivo que sueltes, abre la herramienta que toca (o te deja elegir si hay varias) y le pasa el archivo */
(function () {
  var est = document.getElementById('estado');
  var PDF = [['unir-pdf/', 'Unir'], ['comprimir-pdf/', 'Comprimir'], ['dividir-pdf/', 'Dividir'], ['pdf-a-jpg/', 'A JPG'], ['organizar-pdf/', 'Organizar'], ['rotar-pdf/', 'Rotar']];
  var IMG = [['jpg-a-pdf/', 'Pasar a PDF'], ['comprimir-imagen/', 'Comprimir'], ['redimensionar-imagen/', 'Cambiar tamaño'], ['convertir-imagen/', 'Cambiar formato']];
  function tipo(f) {
    if (CV.esPdf(f)) return 'pdf';
    if (/\.hei[cf]$/i.test(f.name) || /hei[cf]/.test(f.type)) return 'heic';
    if (/^(video|audio)\//.test(f.type) || /\.(mp4|mov|m4a|webm|mkv|wav|aac)$/i.test(f.name)) return 'av';
    if (/^image\//.test(f.type)) return 'img';
    return null;
  }
  function ir(files, d) { CV.estado(est, 'Abriendo la herramienta…'); CV.dejar(files).then(function () { location.href = d; }); }
  CV.zona(document.getElementById('soltar'), document.getElementById('archivo'), function (files) {
    var t = tipo(files[0]); files = files.filter(function (f) { return tipo(f) === t; });
    if (!t) return CV.estado(est, 'Todavía no convertimos archivos «' + (files[0] ? files[0].name.split('.').pop() : '?') + '». Prueba con PDF, fotos o vídeos.', true);
    if (t === 'heic') return ir(files, 'heic-a-jpg/');
    if (t === 'av') return ir(files, 'mp4-a-mp3/');
    var ops = t === 'pdf' ? PDF : IMG;
    est.classList.remove('error'); est.innerHTML = '';
    var p = document.createElement('div'); p.className = 'acciones'; p.innerHTML = '<span style="align-self:center;font-weight:700">¿Qué quieres hacer con ' + (files.length > 1 ? 'estos ' + files.length + ' archivos' : 'este archivo') + '?</span>';
    ops.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'boton'; b.textContent = o[1]; b.onclick = function () { ir(files, o[0]); }; p.appendChild(b); });
    est.appendChild(p);
  });
})();
