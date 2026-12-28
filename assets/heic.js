/* HEIC (fotos de iPhone) a JPG o PNG, en el navegador con heic2any */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var hechos = [], lista = $('lista'), est = $('estado');
  function esHeic(f) { return /\.hei[cf]$/i.test(f.name) || /hei[cf]/.test(f.type); }
  async function convertir(files) {
    files = files.filter(function (f) { if (!esHeic(f)) CV.estado(est, '«' + f.name + '» no es una foto HEIC.', true); return esHeic(f); });
    if (!files.length) return;
    CV.estado(est, 'Preparando el conversor…');
    try { await CV.cargar(CV.raiz + 'vendor/heic2any.min.js'); } catch (e) { return CV.estado(est, e.message, true); }
    const tipo = $('formato').value, ext = tipo === 'image/png' ? 'png' : 'jpg', q = +$('calidad').value / 100;
    for (let i = 0; i < files.length; i++) {
      const f = files[i]; CV.estado(est, 'Convirtiendo ' + (i + 1) + ' de ' + files.length + ': ' + f.name + '…');
      $('barra').style.width = (i / files.length * 100) + '%';
      try {
        let r = await heic2any({ blob: f, toType: tipo, quality: q }); r = Array.isArray(r) ? r : [r];
        r.forEach(function (b, k) {
          const nombre = CV.base(f.name) + (r.length > 1 ? '-' + (k + 1) : '') + '.' + ext;
          hechos.push({ b: b, n: nombre }); fila(b, nombre, f.size);
        });
      } catch (e) { CV.estado(est, 'No se pudo convertir ' + f.name + '. ¿Es una foto HEIC válida?', true); }
    }
    $('barra').style.width = '100%';
    CV.estado(est, hechos.length + (hechos.length === 1 ? ' foto convertida.' : ' fotos convertidas.') + ' Descárgalas una a una o todas juntas.');
    $('todo').disabled = hechos.length < 2;
  }
  function fila(b, nombre, antes) {
    const li = document.createElement('li'), u = URL.createObjectURL(b);
    li.innerHTML = '<img alt=""><span class="nom"></span><span class="peso"></span><button class="boton" type="button">Descargar</button>';
    li.querySelector('img').src = u; li.querySelector('.nom').textContent = nombre;
    li.querySelector('.peso').textContent = CV.peso(antes) + ' → ' + CV.peso(b.size);
    li.querySelector('button').onclick = function () { CV.bajar(b, nombre); };
    lista.appendChild(li);
  }
  $('todo').onclick = async function () {
    CV.estado(est, 'Preparando el ZIP…');
    await CV.cargar(CV.raiz + 'vendor/jszip.min.js'); const z = new JSZip();
    hechos.forEach(function (h) { z.file(h.n, h.b); });
    CV.bajar(await z.generateAsync({ type: 'blob' }), 'fotos-convertidas.zip'); CV.estado(est, 'ZIP descargado con ' + hechos.length + ' fotos.');
  };
  $('calidad').oninput = function () { $('calv').textContent = this.value + ' %'; };
  CV.zona($('soltar'), $('archivo'), convertir);
})();
