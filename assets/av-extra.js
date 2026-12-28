/* Más audio y vídeo: sacar fotogramas, grabar la pantalla, grabadora de voz, convertir audio y unir audios. Todo en tu navegador */
(function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estado'), modo = document.body.dataset.modo, lista = [];
  function hms(s) { var m = Math.floor(s / 60), r = Math.floor(s % 60); return m + ':' + (r < 10 ? '0' : '') + r; }
  function mp3(buf, kbps) {
    return new Promise(function (ok, ko) {
      var w = new Worker(CV.raiz + 'assets/mp3-trabajador.js'), izq = buf.getChannelData(0).slice(), der = buf.numberOfChannels > 1 ? buf.getChannelData(1).slice() : null;
      w.onmessage = function (e) { if (e.data.fin) { ok(e.data.fin); w.terminate(); } else $('barra').style.width = Math.round(e.data.avance * 100) + '%'; };
      w.onerror = function (e) { ko(new Error(e.message)); }; w.postMessage({ raiz: CV.raiz, izq: izq, der: der, frec: buf.sampleRate, kbps: kbps || 192 });
    });
  }
  function wav(buf) {
    var n = buf.numberOfChannels, L = buf.length, o = new DataView(new ArrayBuffer(44 + L * n * 2)), p = 0, s = function (t) { for (var i = 0; i < t.length; i++) o.setUint8(p++, t.charCodeAt(i)); };
    s('RIFF'); o.setUint32(p, 36 + L * n * 2, true); p += 4; s('WAVEfmt '); o.setUint32(p, 16, true); p += 4; o.setUint16(p, 1, true); p += 2; o.setUint16(p, n, true); p += 2; o.setUint32(p, buf.sampleRate, true); p += 4; o.setUint32(p, buf.sampleRate * n * 2, true); p += 4; o.setUint16(p, n * 2, true); p += 2; o.setUint16(p, 16, true); p += 2; s('data'); o.setUint32(p, L * n * 2, true); p += 4;
    var ch = []; for (var c = 0; c < n; c++) ch.push(buf.getChannelData(c));
    for (var i = 0; i < L; i++) for (var c2 = 0; c2 < n; c2++) { var v = Math.max(-1, Math.min(1, ch[c2][i])); o.setInt16(p, v < 0 ? v * 32768 : v * 32767, true); p += 2; }
    return new Blob([o.buffer], { type: 'audio/wav' });
  }
  async function decodificar(f, frec) { var ctx = new (window.AudioContext || window.webkitAudioContext)(frec ? { sampleRate: frec } : undefined), b = await ctx.decodeAudioData(await f.arrayBuffer()); ctx.close(); return b; }
  function pintarLista() {
    var l = $('lista'); l.innerHTML = '';
    lista.forEach(function (f, i) { var li = document.createElement('li'); li.innerHTML = '<span class="pdfi">' + (i + 1) + '</span><span class="nom"></span><span class="peso"></span>' + (modo === 'unir' ? '<button class="mini" type="button" aria-label="Subir">↑</button>' : '') + '<button class="mini" type="button" aria-label="Quitar">✕</button>'; li.querySelector('.nom').textContent = f.name; li.querySelector('.peso').textContent = CV.peso(f.size);
      var bs = li.querySelectorAll('button'); if (modo === 'unir') bs[0].onclick = function () { if (i) { lista.splice(i - 1, 0, lista.splice(i, 1)[0]); pintarLista(); } }; bs[bs.length - 1].onclick = function () { lista.splice(i, 1); pintarLista(); }; l.appendChild(li); });
    $('convertir').disabled = modo === 'unir' ? lista.length < 2 : !lista.length;
  }
  // ---------- convertir y unir audio ----------
  if (modo === 'audio' || modo === 'unir') {
    CV.zona($('soltar'), $('archivo'), function (files) { files.filter(function (f) { return /^(audio|video)\//.test(f.type) || /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|webm|mp4|wma)$/i.test(f.name); }).forEach(function (f) { lista.push(f); }); pintarLista(); CV.estado(est, lista.length ? 'Pulsa el botón cuando estés listo.' : ''); });
    $('convertir').onclick = async function () {
      var b = this; b.disabled = true; var sal = $('salida').value, kbps = +$('kbps').value;
      try {
        if (modo === 'unir') {
          CV.estado(est, 'Leyendo los audios…'); var bufs = []; for (var f of lista) bufs.push(await decodificar(f, 44100));
          var n = Math.max.apply(null, bufs.map(function (x) { return x.numberOfChannels; })), largo = bufs.reduce(function (a, x) { return a + x.length; }, 0), pausa = Math.round(+$('pausa').value * 44100);
          largo += pausa * (bufs.length - 1); var ctx = new OfflineAudioContext(n, largo, 44100), todo = ctx.createBuffer(n, largo, 44100), off = 0;
          bufs.forEach(function (x) { for (var c = 0; c < n; c++) todo.getChannelData(c).set(x.getChannelData(Math.min(c, x.numberOfChannels - 1)), off); off += x.length + pausa; });
          CV.estado(est, 'Creando el archivo…'); var bl = sal === 'wav' ? wav(todo) : await mp3(todo, kbps); CV.bajar(bl, 'audios-unidos.' + sal); CV.estado(est, 'Listo: ' + hms(largo / 44100) + ' de audio, ' + CV.peso(bl.size) + '.');
        } else {
          var salidas = [];
          for (var i = 0; i < lista.length; i++) { CV.estado(est, 'Convirtiendo ' + (i + 1) + ' de ' + lista.length + '…'); var buf = await decodificar(lista[i]), bl2 = sal === 'wav' ? wav(buf) : await mp3(buf, kbps); salidas.push({ b: bl2, n: CV.base(lista[i].name) + '.' + sal }); }
          if (salidas.length === 1) CV.bajar(salidas[0].b, salidas[0].n); else { await CV.cargar(CV.raiz + 'vendor/jszip.min.js'); var z = new JSZip(); salidas.forEach(function (s) { z.file(s.n, s.b); }); CV.bajar(await z.generateAsync({ type: 'blob' }), 'audios.zip'); }
          CV.estado(est, 'Listo: ' + salidas.length + (salidas.length === 1 ? ' archivo.' : ' archivos en un ZIP.'));
        }
        $('barra').style.width = '100%';
      } catch (e) { CV.estado(est, 'No se pudo: ' + (e.message || 'formato de audio no compatible con tu navegador') + '.', true); }
      b.disabled = false;
    };
  }
  // ---------- fotogramas ----------
  if (modo === 'fotogramas') {
    var v = $('vid'), nombre = 'video';
    CV.zona($('soltar'), $('archivo'), function (files) { var f = files[0]; if (!f) return; nombre = CV.base(f.name); v.src = URL.createObjectURL(f); $('reproductor').hidden = false; v.onloadedmetadata = function () { $('info').textContent = v.videoWidth + ' × ' + v.videoHeight + ' px · ' + hms(v.duration); $('convertir').disabled = $('actual').disabled = false; CV.estado(est, 'Captura el fotograma que ves, o saca uno cada pocos segundos.'); }; });
    var foto = function () { var c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); return CV.aBlob(c, $('formatoF').value, .92); };
    var ext = function () { return $('formatoF').value === 'image/png' ? 'png' : 'jpg'; };
    $('actual').onclick = async function () { CV.bajar(await foto(), nombre + '-' + v.currentTime.toFixed(1).replace('.', 's') + '.' + ext()); CV.estado(est, 'Fotograma guardado (segundo ' + v.currentTime.toFixed(1) + ').'); };
    $('convertir').onclick = async function () {
      var paso = +$('cada').value, n = Math.min(300, Math.floor(v.duration / paso) + 1); await CV.cargar(CV.raiz + 'vendor/jszip.min.js'); var z = new JSZip(); v.pause();
      for (var i = 0; i < n; i++) { await new Promise(function (ok) { v.onseeked = ok; v.currentTime = Math.min(v.duration - .05, i * paso); }); z.file(nombre + '-' + String(i + 1).padStart(3, '0') + '.' + ext(), await foto()); $('barra').style.width = Math.round((i + 1) / n * 100) + '%'; CV.estado(est, 'Fotograma ' + (i + 1) + ' de ' + n + '…'); }
      CV.bajar(await z.generateAsync({ type: 'blob' }), nombre + '-fotogramas.zip'); CV.estado(est, 'Listo: ' + n + ' fotogramas en un ZIP.');
    };
  }
  // ---------- grabar pantalla y voz ----------
  if (modo === 'pantalla' || modo === 'voz') {
    var rec = null, trozos = [], flujo = null, t0 = 0, reloj = null, tipo = '';
    function elegirTipo() { var op = modo === 'voz' ? ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'] : ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']; return op.find(function (t) { return window.MediaRecorder && MediaRecorder.isTypeSupported(t); }) || ''; }
    function parar() { if (rec && rec.state !== 'inactive') rec.stop(); if (flujo) flujo.getTracks().forEach(function (t) { t.stop(); }); clearInterval(reloj); $('grabar').textContent = modo === 'voz' ? '● Grabar' : '● Empezar a grabar'; $('grabar').classList.remove('grabando'); }
    $('grabar').onclick = async function () {
      if (rec && rec.state === 'recording') return parar();
      try {
        if (modo === 'voz') flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        else {
          var pant = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true }), pistas = pant.getVideoTracks().slice(), sonidos = pant.getAudioTracks();
          if ($('micro').checked) { try { var mic = await navigator.mediaDevices.getUserMedia({ audio: true }); var ctx = new AudioContext(), dest = ctx.createMediaStreamDestination(); [pant, mic].forEach(function (s) { if (s.getAudioTracks().length) ctx.createMediaStreamSource(s).connect(dest); }); sonidos = dest.stream.getAudioTracks(); pistas.push(mic.getAudioTracks()[0]); } catch (e) { CV.estado(est, 'Sin micrófono: se graba solo la pantalla.', true); } }
          flujo = new MediaStream(pant.getVideoTracks().concat(sonidos)); flujo._extra = pistas; pant.getVideoTracks()[0].onended = parar; $('vivo').srcObject = pant; $('reproductor').hidden = false;
        }
        tipo = elegirTipo(); trozos = []; rec = new MediaRecorder(flujo, tipo ? { mimeType: tipo, videoBitsPerSecond: 4e6 } : undefined);
        rec.ondataavailable = function (e) { if (e.data.size) trozos.push(e.data); };
        rec.onstop = async function () {
          if (flujo && flujo._extra) flujo._extra.forEach(function (t) { t.stop(); });
          var bl = new Blob(trozos, { type: rec.mimeType || tipo }), seg = (Date.now() - t0) / 1000, fecha = new Date().toISOString().slice(0, 16).replace('T', '-').replace(':', 'h');
          if (modo === 'voz' && $('salidaVoz').value === 'mp3') { CV.estado(est, 'Pasando a MP3…'); try { bl = await mp3(await decodificar(bl), 128); } catch (e) { } }
          var ext = /mpeg/.test(bl.type) ? 'mp3' : /mp4/.test(bl.type) ? (modo === 'voz' ? 'm4a' : 'mp4') : 'webm';
          $('resultado').src = URL.createObjectURL(bl); $('resultado').hidden = false; CV.bajar(bl, (modo === 'voz' ? 'grabacion-' : 'pantalla-') + fecha + '.' + ext);
          CV.estado(est, 'Listo: ' + hms(seg) + ' grabados, ' + CV.peso(bl.size) + '. Puedes escucharlo abajo.' + (ext === 'webm' && modo === 'pantalla' ? ' Si necesitas MP4, pásalo por «Convertir vídeo».' : ''));
        };
        rec.start(1000); t0 = Date.now(); this.textContent = '■ Parar'; this.classList.add('grabando');
        reloj = setInterval(function () { $('tiempo').textContent = hms((Date.now() - t0) / 1000); }, 250); CV.estado(est, 'Grabando… pulsa «Parar» al terminar.');
      } catch (e) { CV.estado(est, e.name === 'NotAllowedError' ? 'No se dio permiso. Pulsa otra vez y acepta en la ventana del navegador.' : 'No se pudo grabar: ' + e.message, true); }
    };
    if (!navigator.mediaDevices || (modo === 'pantalla' && !navigator.mediaDevices.getDisplayMedia)) { $('grabar').disabled = true; CV.estado(est, modo === 'pantalla' ? 'Tu navegador no permite grabar la pantalla. En el móvil, usa la grabación de pantalla del propio teléfono; en el ordenador, abre esta página con Chrome, Edge o Firefox.' : 'Tu navegador no permite grabar audio.', true); }
  }
})();
