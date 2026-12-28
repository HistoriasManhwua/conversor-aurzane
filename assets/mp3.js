/* Vídeo (MP4, MOV, WEBM…) o audio a MP3, en el navegador: el navegador extrae el sonido y lamejs lo codifica */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var est = $('estado'), ocupado = false;
  async function convertir(files) {
    if (ocupado) return; const f = files[0];
    if (!/^(video|audio)\//.test(f.type) && !/\.(mp4|m4a|mov|webm|mkv|ogg|wav|aac|3gp)$/i.test(f.name)) return CV.estado(est, '«' + f.name + '» no parece un vídeo ni un audio.', true);
    if (f.size > 1.5e9) return CV.estado(est, 'El archivo pesa más de 1,5 GB. En el navegador puede quedarse sin memoria: prueba con uno más corto.', true);
    ocupado = true; $('lista').innerHTML = ''; $('barra').style.width = '5%';
    try {
      CV.estado(est, 'Extrayendo el sonido de ' + f.name + ' (' + CV.peso(f.size) + ')…');
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const buf = await new Promise(function (ok, ko) { f.arrayBuffer().then(function (ab) { ctx.decodeAudioData(ab, ok, function () { ko(new Error('el navegador no puede leer el sonido de este archivo')); }); }); });
      ctx.close && ctx.close(); $('barra').style.width = '30%';
      const kbps = +$('calidad').value, mono = $('canales').value === '1' || buf.numberOfChannels === 1;
      let izq = buf.getChannelData(0), der = mono ? null : buf.getChannelData(1);
      if (mono && buf.numberOfChannels > 1) { const r = buf.getChannelData(1), m = new Float32Array(izq.length); for (let i = 0; i < m.length; i++) m[i] = (izq[i] + r[i]) / 2; izq = m; }
      CV.estado(est, 'Creando el MP3 (' + Math.round(buf.duration / 60 * 10) / 10 + ' min de audio)…');
      const w = new Worker(CV.raiz + 'assets/mp3-trabajador.js');
      const blob = await new Promise(function (ok, ko) {
        w.onmessage = function (e) { if (e.data.fin) ok(e.data.fin); else $('barra').style.width = (30 + e.data.avance * 70) + '%'; };
        w.onerror = function (e) { ko(new Error(e.message || 'fallo al codificar')); };
        w.postMessage({ raiz: CV.raiz, izq: izq, der: der, frec: buf.sampleRate, kbps: kbps });
      });
      w.terminate(); $('barra').style.width = '100%';
      const nombre = CV.base(f.name) + '.mp3', u = URL.createObjectURL(blob), li = document.createElement('li');
      li.innerHTML = '<audio controls preload="metadata"></audio><span class="nom"></span><span class="peso"></span><button class="boton" type="button">Descargar MP3</button>';
      li.querySelector('audio').src = u; li.querySelector('.nom').textContent = nombre; li.querySelector('.peso').textContent = CV.peso(blob.size);
      li.querySelector('button').onclick = function () { CV.bajar(blob, nombre); };
      $('lista').appendChild(li); CV.bajar(blob, nombre);
      CV.estado(est, 'Listo: ' + nombre + ' (' + CV.peso(blob.size) + '). Puedes escucharlo aquí antes de guardarlo.');
    } catch (e) { CV.estado(est, 'No se pudo convertir: ' + e.message + '.', true); $('barra').style.width = '0'; }
    ocupado = false;
  }
  CV.zona($('soltar'), $('archivo'), convertir);
})();
