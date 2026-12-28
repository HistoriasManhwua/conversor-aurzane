/* Portada: según el archivo que sueltes, abre la herramienta que toca y le pasa el archivo */
(function () {
  var est = document.getElementById('estado');
  function destino(f) {
    if (/\.hei[cf]$/i.test(f.name) || /hei[cf]/.test(f.type)) return 'heic-a-jpg/';
    if (/^(video|audio)\//.test(f.type) || /\.(mp4|mov|m4a|webm|mkv|wav|aac)$/i.test(f.name)) return 'mp4-a-mp3/';
    if (/^image\//.test(f.type)) return 'jpg-a-pdf/';
    return null;
  }
  CV.zona(document.getElementById('soltar'), document.getElementById('archivo'), function (files) {
    var d = destino(files[0]);
    if (!d) return CV.estado(est, 'Todavía no convertimos archivos «' + (files[0].name.split('.').pop() || '?') + '». Prueba con fotos, fotos HEIC o vídeos.', true);
    CV.estado(est, 'Abriendo la herramienta…');
    CV.dejar(files.filter(function (f) { return destino(f) === d; })).then(function () { location.href = d; });
  });
})();
