/* Conversores de unidades y de monedas: instantáneos y en los dos sentidos, con tabla de equivalencias,
   historial y favoritos (guardados solo en este navegador) y enlace para compartir. */
(function () {
  var M = {
    longitud: { u: { mm: [.001, 'milímetros'], cm: [.01, 'centímetros'], m: [1, 'metros'], km: [1000, 'kilómetros'], 'in': [.0254, 'pulgadas'], ft: [.3048, 'pies'], yd: [.9144, 'yardas'], mi: [1609.344, 'millas'], nmi: [1852, 'millas náuticas'] }, de: 'cm', a: 'in' },
    peso: { u: { mg: [1e-6, 'miligramos'], g: [.001, 'gramos'], kg: [1, 'kilos'], t: [1000, 'toneladas'], oz: [.028349523125, 'onzas'], lb: [.45359237, 'libras'], st: [6.35029318, 'stones'] }, de: 'kg', a: 'lb' },
    volumen: { u: { ml: [.001, 'mililitros'], cl: [.01, 'centilitros'], l: [1, 'litros'], m3: [1000, 'metros cúbicos'], cm3: [.001, 'centímetros cúbicos'], cdta: [.00492892159375, 'cucharaditas (EE. UU.)'], cda: [.01478676478125, 'cucharadas (EE. UU.)'], taza: [.2365882365, 'tazas (EE. UU.)'], floz: [.0295735295625, 'onzas líquidas (EE. UU.)'], pt: [.473176473, 'pintas (EE. UU.)'], gal: [3.785411784, 'galones (EE. UU.)'], galuk: [4.54609, 'galones imperiales'] }, de: 'l', a: 'gal' },
    area: { u: { mm2: [1e-6, 'milímetros cuadrados'], cm2: [1e-4, 'centímetros cuadrados'], m2: [1, 'metros cuadrados'], ha: [1e4, 'hectáreas'], km2: [1e6, 'kilómetros cuadrados'], in2: [.00064516, 'pulgadas cuadradas'], ft2: [.09290304, 'pies cuadrados'], yd2: [.83612736, 'yardas cuadradas'], acre: [4046.8564224, 'acres'] }, de: 'm2', a: 'ft2' },
    velocidad: { u: { ms: [1, 'metros por segundo'], kmh: [1 / 3.6, 'kilómetros por hora'], mph: [.44704, 'millas por hora'], kn: [1852 / 3600, 'nudos'], fts: [.3048, 'pies por segundo'] }, de: 'kmh', a: 'mph' },
    tiempo: { u: { ms: [.001, 'milisegundos'], s: [1, 'segundos'], min: [60, 'minutos'], h: [3600, 'horas'], d: [86400, 'días'], sem: [604800, 'semanas'], mes: [2629746, 'meses (promedio)'], anio: [31556952, 'años (promedio)'] }, de: 'h', a: 'min' },
    datos: { u: { bit: [.125, 'bits'], B: [1, 'bytes'], KB: [1e3, 'kilobytes (KB)'], MB: [1e6, 'megabytes (MB)'], GB: [1e9, 'gigabytes (GB)'], TB: [1e12, 'terabytes (TB)'], KiB: [1024, 'kibibytes (KiB)'], MiB: [1048576, 'mebibytes (MiB)'], GiB: [1073741824, 'gibibytes (GiB)'], TiB: [1099511627776, 'tebibytes (TiB)'] }, de: 'GB', a: 'MB' },
    presion: { u: { Pa: [1, 'pascales'], hPa: [100, 'hectopascales'], kPa: [1000, 'kilopascales'], bar: [1e5, 'bares'], atm: [101325, 'atmósferas'], psi: [6894.757293168, 'psi'], mmHg: [133.322387415, 'milímetros de mercurio'] }, de: 'bar', a: 'psi' },
    energia: { u: { J: [1, 'julios'], kJ: [1000, 'kilojulios'], cal: [4.184, 'calorías'], kcal: [4184, 'kilocalorías'], Wh: [3600, 'vatios hora'], kWh: [3.6e6, 'kilovatios hora'], BTU: [1055.05585262, 'BTU'] }, de: 'kcal', a: 'kJ' },
    potencia: { u: { W: [1, 'vatios'], kW: [1000, 'kilovatios'], CV: [735.49875, 'caballos de vapor (CV)'], hp: [745.69987158227, 'caballos de potencia (hp)'], BTUh: [.29307107, 'BTU por hora'] }, de: 'CV', a: 'kW' },
    angulo: { u: { deg: [Math.PI / 180, 'grados (°)'], rad: [1, 'radianes'], grad: [Math.PI / 200, 'gradianes'], vuelta: [2 * Math.PI, 'vueltas'], arcmin: [Math.PI / 10800, 'minutos de arco'], arcsec: [Math.PI / 648000, 'segundos de arco'] }, de: 'deg', a: 'rad' },
    frecuencia: { u: { Hz: [1, 'hercios (Hz)'], kHz: [1e3, 'kilohercios (kHz)'], MHz: [1e6, 'megahercios (MHz)'], GHz: [1e9, 'gigahercios (GHz)'], rpm: [1 / 60, 'revoluciones por minuto'], bpm: [1 / 60, 'pulsaciones por minuto'] }, de: 'MHz', a: 'Hz' },
    fuerza: { u: { N: [1, 'newtons'], kN: [1000, 'kilonewtons'], kgf: [9.80665, 'kilogramos fuerza'], lbf: [4.4482216152605, 'libras fuerza'], dyn: [1e-5, 'dinas'] }, de: 'kgf', a: 'N' },
    par: { u: { Nm: [1, 'newton metro (N·m)'], kgfm: [9.80665, 'kilogramo fuerza metro'], lbfft: [1.3558179483314, 'libra fuerza pie (lb·ft)'], lbfin: [.1129848290276, 'libra fuerza pulgada (lb·in)'] }, de: 'Nm', a: 'lbfft' },
    caudal: { u: { ls: [.001, 'litros por segundo'], lmin: [.001 / 60, 'litros por minuto'], lh: [.001 / 3600, 'litros por hora'], m3h: [1 / 3600, 'metros cúbicos por hora'], m3s: [1, 'metros cúbicos por segundo'], galmin: [.003785411784 / 60, 'galones (EE. UU.) por minuto'] }, de: 'lmin', a: 'm3h' },
    transferencia: { u: { bps: [1, 'bits por segundo'], kbps: [1e3, 'kilobits por segundo (kbps)'], Mbps: [1e6, 'megabits por segundo (Mbps)'], Gbps: [1e9, 'gigabits por segundo (Gbps)'], KBs: [8e3, 'kilobytes por segundo (KB/s)'], MBs: [8e6, 'megabytes por segundo (MB/s)'], GBs: [8e9, 'gigabytes por segundo (GB/s)'] }, de: 'Mbps', a: 'MBs' },
    consumo: { u: { l100: [0, 'litros a los 100 km'], kml: [0, 'kilómetros por litro'], mpgus: [0, 'millas por galón (EE. UU.)'], mpguk: [0, 'millas por galón (Reino Unido)'] }, de: 'l100', a: 'mpgus' },
    temperatura: { u: { C: [0, 'grados Celsius (°C)'], F: [0, 'grados Fahrenheit (°F)'], K: [0, 'kelvin (K)'] }, de: 'C', a: 'F' }
  };
  var MON = { EUR: 'euro', USD: 'dólar estadounidense', GBP: 'libra esterlina', JPY: 'yen japonés', CHF: 'franco suizo', CAD: 'dólar canadiense', AUD: 'dólar australiano', NZD: 'dólar neozelandés', CNY: 'yuan chino', HKD: 'dólar de Hong Kong', SGD: 'dólar de Singapur', KRW: 'won surcoreano', INR: 'rupia india', MXN: 'peso mexicano', BRL: 'real brasileño', SEK: 'corona sueca', NOK: 'corona noruega', DKK: 'corona danesa', PLN: 'esloti polaco', CZK: 'corona checa', HUF: 'forinto húngaro', RON: 'leu rumano', TRY: 'lira turca', ZAR: 'rand sudafricano', ILS: 'nuevo séquel', THB: 'bat tailandés', MYR: 'ringit malayo', PHP: 'peso filipino', IDR: 'rupia indonesia', ISK: 'corona islandesa', BGN: 'lev búlgaro' };
  var $ = function (id) { return document.getElementById(id); }, cual = document.body.dataset.mag, est = $('estado'), D, tasas = null;
  var fmt = new Intl.NumberFormat('es-ES', { maximumSignificantDigits: 10 }), fmt2 = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  function num(t) { t = String(t).trim().replace(/\s/g, ''); if (/,/.test(t) && /\./.test(t)) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, ''); else t = t.replace(',', '.'); return t === '' ? NaN : +t; }
  function conv(v, de, a) {
    if (cual === 'monedas') return v / tasas[de] * tasas[a];
    if (cual === 'temperatura') { var c = de === 'C' ? v : de === 'F' ? (v - 32) * 5 / 9 : v - 273.15; return a === 'C' ? c : a === 'F' ? c * 9 / 5 + 32 : c + 273.15; }
    if (cual === 'consumo') { var K = { kml: 1, mpgus: .425143707, mpguk: .35400619 }, kml = de === 'l100' ? 100 / v : v * K[de]; return a === 'l100' ? 100 / kml : kml / K[a]; }
    return v * D.u[de][0] / D.u[a][0];
  }
  function bonito(x) { return cual === 'monedas' ? fmt2.format(x) : fmt.format(+x.toPrecision(10)); }
  function nombre(k) { return cual === 'monedas' ? k + ' · ' + (MON[k] || k) : D.u[k][1]; }
  function llenar() {
    var ks = cual === 'monedas' ? Object.keys(tasas).sort(function (a, b) { return (MON[a] ? 0 : 1) - (MON[b] ? 0 : 1) || a.localeCompare(b); }) : Object.keys(D.u);
    ['ua', 'ub'].forEach(function (id) { $(id).innerHTML = ks.map(function (k) { return '<option value="' + k + '">' + nombre(k) + '</option>'; }).join(''); });
    var q = new URLSearchParams(location.search);
    $('ua').value = q.get('de') && ks.indexOf(q.get('de')) >= 0 ? q.get('de') : D.de; $('ub').value = q.get('a') && ks.indexOf(q.get('a')) >= 0 ? q.get('a') : D.a;
    $('va').value = q.get('v') || (cual === 'monedas' ? '100' : '1');
  }
  var guardarT = null;
  function calc(desde) {
    var de = $('ua').value, a = $('ub').value;
    if (desde === 'b') { var vb = num($('vb').value); if (!isNaN(vb)) $('va').value = bonito(conv(vb, a, de)); }
    var va = num($('va').value);
    if (isNaN(va)) { if (desde !== 'b') $('vb').value = ''; $('frase').textContent = 'Escribe un número.'; return; }
    var r = conv(va, de, a); if (desde !== 'b') $('vb').value = bonito(r);
    $('frase').textContent = bonito(va) + ' ' + (cual === 'monedas' ? de : D.u[de][1]) + ' = ' + bonito(r) + ' ' + (cual === 'monedas' ? a : D.u[a][1]);
    tabla(de, a); clearTimeout(guardarT); guardarT = setTimeout(function () { historial($('frase').textContent); }, 1500);
    history.replaceState(null, '', '?v=' + encodeURIComponent($('va').value) + '&de=' + de + '&a=' + a);
    pintarFav();
  }
  function tabla(de, a) {
    var base = cual === 'monedas' ? [1, 5, 10, 20, 50, 100, 200, 500, 1000] : cual === 'temperatura' ? [-40, -10, 0, 10, 20, 25, 30, 37, 40, 100] : cual === 'consumo' ? [3, 4, 5, 6, 7, 8, 10, 12, 15] : [1, 2, 5, 10, 20, 50, 100, 500, 1000];
    $('tabla').innerHTML = '<thead><tr><th>' + nombre(de) + '</th><th>' + nombre(a) + '</th></tr></thead><tbody>' + base.map(function (v) { return '<tr><td>' + bonito(v) + '</td><td>' + bonito(conv(v, de, a)) + '</td></tr>'; }).join('') + '</tbody>';
    if (cual === 'consumo') $('formula').textContent = 'Litros a los 100 km y kilómetros por litro van al revés: 100 ÷ km/l = l/100 km. Una milla por galón (EE. UU.) son 0,4251 km/l.';
    else if (cual !== 'monedas' && cual !== 'temperatura') { var k = D.u[de][0] / D.u[a][0]; $('formula').textContent = 'Fórmula: multiplica por ' + bonito(k) + ' (1 ' + D.u[de][1] + ' = ' + bonito(k) + ' ' + D.u[a][1] + ').'; }
    else if (cual === 'temperatura') $('formula').textContent = { CF: 'Fórmula: °F = °C × 9/5 + 32', FC: 'Fórmula: °C = (°F − 32) × 5/9', CK: 'Fórmula: K = °C + 273,15', KC: 'Fórmula: °C = K − 273,15', FK: 'Fórmula: K = (°F − 32) × 5/9 + 273,15', KF: 'Fórmula: °F = (K − 273,15) × 9/5 + 32' }[de + a] || 'Es la misma unidad.';
    else $('formula').textContent = '1 ' + de + ' = ' + fmt2.format(conv(1, de, a)) + ' ' + a + ' · 1 ' + a + ' = ' + fmt2.format(conv(1, a, de)) + ' ' + de;
  }
  // historial y favoritos: solo en este navegador
  function leer(k) { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } }
  function escribir(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function historial(t) { var h = leer('cva-hist').filter(function (x) { return x.t !== t; }); h.unshift({ t: t, u: location.pathname + location.search }); escribir('cva-hist', h.slice(0, 8)); pintarHist(); }
  function pintarHist() {
    var h = leer('cva-hist'); $('hist').innerHTML = h.length ? h.map(function (x) { return '<li><a href="' + x.u + '">' + x.t.replace(/</g, '') + '</a></li>'; }).join('') : '<li class="vacio">Aquí verás tus últimas conversiones.</li>';
  }
  function clave() { return location.pathname + '|' + $('ua').value + '|' + $('ub').value; }
  function pintarFav() {
    var fs = leer('cva-fav'), es = fs.some(function (x) { return x.k === clave(); }); $('fav').setAttribute('aria-pressed', es); $('fav').textContent = es ? '★ En favoritos' : '☆ Añadir a favoritos';
    $('favs').innerHTML = fs.length ? fs.map(function (x) { return '<li><a href="' + x.u + '">' + x.t + '</a></li>'; }).join('') : '<li class="vacio">Guarda aquí las conversiones que más usas.</li>';
  }
  $('fav').onclick = function () {
    var fs = leer('cva-fav'), k = clave(), i = fs.findIndex(function (x) { return x.k === k; });
    if (i >= 0) fs.splice(i, 1); else fs.unshift({ k: k, t: nombre($('ua').value) + ' a ' + nombre($('ub').value), u: location.pathname + '?de=' + $('ua').value + '&a=' + $('ub').value });
    escribir('cva-fav', fs.slice(0, 12)); pintarFav();
  };
  $('copiar').onclick = function () { var t = $('frase').textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { CV.estado(est, 'Copiado: ' + t); }, function () { CV.estado(est, 'Selecciona el texto y cópialo a mano.', true); }); };
  $('compartir').onclick = function () {
    var u = location.href, t = $('frase').textContent;
    if (navigator.share) navigator.share({ title: document.title, text: t, url: u })['catch'](function () {});
    else (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { CV.estado(est, 'Enlace copiado: al abrirlo saldrá esta misma conversión.'); }, function () {});
  };
  $('cambiar').onclick = function () { var x = $('ua').value; $('ua').value = $('ub').value; $('ub').value = x; calc('a'); };
  $('va').oninput = function () { calc('a'); }; $('vb').oninput = function () { calc('b'); };
  $('ua').onchange = $('ub').onchange = function () { calc('a'); };
  function empezar() { llenar(); calc('a'); pintarHist(); }
  if (cual === 'monedas') {
    D = { de: 'EUR', a: 'USD' };
    fetch(CV.raiz + 'datos/monedas.json?d=' + new Date().toISOString().slice(0, 10)).then(function (r) { return r.json(); }).then(function (j) {
      tasas = j.tasas; tasas.EUR = 1; $('fecha').textContent = 'Tipos de cambio de referencia del Banco Central Europeo del ' + new Date(j.fecha + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) + '. Se actualizan solos cada día laborable.'; empezar();
    })['catch'](function () { CV.estado(est, 'No se pudieron cargar los tipos de cambio. Revisa tu conexión y vuelve a intentarlo.', true); });
  } else { D = M[cual]; empezar(); }
})();
