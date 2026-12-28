/* Conversores del día a día: zonas horarias, tallas de ropa y calzado, cocina (tazas a gramos), números romanos y bases numéricas.
   Todo instantáneo y en tu navegador. El modo lo dice <body data-modo>. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, modo = document.body.dataset.modo, est = $('estado');
  var nf = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 });
  function num(t) { t = String(t).trim().replace(/\s/g, '').replace(',', '.'); if (/^\d+\/\d+$/.test(t)) { var p = t.split('/'); return +p[0] / +p[1]; } return t === '' ? NaN : +t; }

  // ---------- zonas horarias ----------
  if (modo === 'horas') {
    var Z = [['Europe/Madrid', 'Madrid'], ['Atlantic/Canary', 'Canarias'], ['Europe/London', 'Londres'], ['Europe/Paris', 'París'], ['America/New_York', 'Nueva York'], ['America/Chicago', 'Chicago'], ['America/Denver', 'Denver'], ['America/Los_Angeles', 'Los Ángeles'], ['America/Mexico_City', 'Ciudad de México'], ['America/Bogota', 'Bogotá'], ['America/Lima', 'Lima'], ['America/Guayaquil', 'Quito y Guayaquil'], ['America/Caracas', 'Caracas'], ['America/Santiago', 'Santiago de Chile'], ['America/Argentina/Buenos_Aires', 'Buenos Aires'], ['America/Montevideo', 'Montevideo'], ['America/Sao_Paulo', 'São Paulo'], ['America/La_Paz', 'La Paz'], ['America/Asuncion', 'Asunción'], ['America/Panama', 'Panamá'], ['America/Costa_Rica', 'San José (Costa Rica)'], ['America/Guatemala', 'Guatemala'], ['America/Santo_Domingo', 'Santo Domingo'], ['America/Havana', 'La Habana'], ['America/Puerto_Rico', 'San Juan (Puerto Rico)'], ['Europe/Berlin', 'Berlín'], ['Europe/Rome', 'Roma'], ['Europe/Lisbon', 'Lisboa'], ['Europe/Moscow', 'Moscú'], ['Africa/Casablanca', 'Casablanca'], ['Asia/Dubai', 'Dubái'], ['Asia/Kolkata', 'India'], ['Asia/Shanghai', 'China'], ['Asia/Tokyo', 'Tokio'], ['Asia/Seoul', 'Seúl'], ['Australia/Sydney', 'Sídney'], ['Pacific/Auckland', 'Auckland'], ['UTC', 'UTC']];
    var mia = Intl.DateTimeFormat().resolvedOptions().timeZone, elegidas = JSON.parse(localStorage.getItem('cv-zonas') || 'null') || ['Europe/Madrid', 'America/New_York', 'America/Mexico_City', 'America/Bogota', 'America/Guayaquil', 'America/Argentina/Buenos_Aires', 'Asia/Tokyo'];
    if (!Z.some(function (z) { return z[0] === mia; })) Z.unshift([mia, 'Tu zona (' + mia.split('/').pop().replace(/_/g, ' ') + ')']);
    var op = Z.map(function (z) { return '<option value="' + z[0] + '">' + z[1] + '</option>'; }).join('');
    $('origen').innerHTML = op; $('origen').value = mia; $('nueva').innerHTML = op;
    function desfase(tz, d) { var p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(d), o = {}; p.forEach(function (x) { o[x.type] = +x.value; }); return (Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute, o.second) - d.getTime()) / 6e4; }
    function instante() { var v = $('cuando').value; if (!v) return new Date(); var q = v.split(/[-T:]/).map(Number), base = Date.UTC(q[0], q[1] - 1, q[2], q[3], q[4]), tz = $('origen').value, t = base - desfase(tz, new Date(base)) * 6e4; return new Date(base - desfase(tz, new Date(t)) * 6e4); }
    function pintar() {
      var d = instante(), l = $('zonas'); l.innerHTML = '';
      elegidas.forEach(function (tz, i) {
        var nom = (Z.find(function (z) { return z[0] === tz; }) || [tz, tz])[1], h = new Intl.DateTimeFormat('es-ES', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(d), dia = new Intl.DateTimeFormat('es-ES', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' }).format(d);
        var dif = (desfase(tz, d) - desfase($('origen').value, d)) / 60, hora = +new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(d), noche = hora < 7 || hora >= 22;
        var li = document.createElement('li'); li.className = noche ? 'noche' : 'dia';
        li.innerHTML = '<b class="h"></b><div><b class="n"></b><small></small></div><span class="dif"></span><button class="mini" type="button" aria-label="Quitar">✕</button>';
        li.querySelector('.h').textContent = h; li.querySelector('.n').textContent = nom; li.querySelector('small').textContent = dia + (noche ? ' · de noche' : '');
        li.querySelector('.dif').textContent = dif === 0 ? 'misma hora' : (dif > 0 ? '+' : '') + nf.format(dif) + ' h';
        li.querySelector('button').onclick = function () { elegidas.splice(i, 1); guardar(); pintar(); }; l.appendChild(li);
      });
    }
    function guardar() { try { localStorage.setItem('cv-zonas', JSON.stringify(elegidas)); } catch (e) { } }
    $('anadir').onclick = function () { var v = $('nueva').value; if (elegidas.indexOf(v) < 0) { elegidas.push(v); guardar(); pintar(); } };
    $('ahora').onclick = function () { $('cuando').value = ''; pintar(); };
    $('cuando').oninput = $('origen').onchange = pintar; pintar(); setInterval(function () { if (!$('cuando').value) pintar(); }, 30000);
  }

  // ---------- tallas ----------
  if (modo === 'tallas') {
    var T = {
      calzado: { cab: ['Europa', 'Reino Unido', 'EE. UU. hombre', 'EE. UU. mujer', 'México', 'Pie (cm)'], f: [[35, 2.5, 3.5, 5, 22, 22], [36, 3.5, 4.5, 6, 23, 22.5], [37, 4, 5, 6.5, 23.5, 23], [38, 5, 6, 7.5, 24, 24], [39, 6, 7, 8.5, 25, 25], [40, 6.5, 7.5, 9, 25.5, 25.5], [41, 7.5, 8.5, 10, 26, 26], [42, 8, 9, 10.5, 26.5, 26.5], [43, 9, 10, 11.5, 27.5, 27.5], [44, 9.5, 10.5, 12, 28, 28], [45, 10.5, 11.5, 13, 29, 29], [46, 11, 12, 13.5, 29.5, 29.5], [47, 12, 13, 14.5, 30, 30.5]] },
      mujer: { cab: ['España / Francia', 'Letra', 'EE. UU.', 'Reino Unido', 'Italia', 'Alemania', 'México'], f: [[32, 'XXS', 0, 4, 36, 30, 1], [34, 'XS', 2, 6, 38, 32, 3], [36, 'S', 4, 8, 40, 34, 5], [38, 'M', 6, 10, 42, 36, 7], [40, 'M / L', 8, 12, 44, 38, 9], [42, 'L', 10, 14, 46, 40, 11], [44, 'XL', 12, 16, 48, 42, 13], [46, 'XXL', 14, 18, 50, 44, 15], [48, '3XL', 16, 20, 52, 46, 17]] },
      hombre: { cab: ['España / Europa', 'Letra', 'EE. UU. / R. Unido (pecho, pulgadas)', 'Pecho (cm)', 'Cuello de camisa (cm)'], f: [[44, 'XS', 34, '86-90', 36], [46, 'S', 36, '90-94', 37], [48, 'M', 38, '94-98', 39], [50, 'L', 40, '98-102', 41], [52, 'XL', 42, '102-106', 43], [54, 'XXL', 44, '106-110', 44], [56, '3XL', 46, '110-114', 45]] },
      vaqueros: { cab: ['EE. UU. (cintura, pulgadas)', 'España / Europa', 'Letra', 'Cintura (cm)'], f: [[26, 34, 'XS', 66], [27, 36, 'XS', 69], [28, 38, 'S', 71], [29, 38, 'S', 74], [30, 40, 'M', 76], [31, 40, 'M', 79], [32, 42, 'L', 81], [33, 42, 'L', 84], [34, 44, 'L', 86], [36, 46, 'XL', 91], [38, 48, 'XXL', 97], [40, 50, 'XXL', 102]] }
    };
    function tabla() {
      var t = T[$('tipoTalla').value], q = String($('buscarTalla').value).trim().toLowerCase().replace(',', '.'), h = '<thead><tr>' + t.cab.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>';
      t.f.forEach(function (r) { var marca = q && r.some(function (c) { return String(c).toLowerCase() === q; }); h += '<tr' + (marca ? ' class="marcada"' : '') + '>' + r.map(function (c) { return '<td>' + (typeof c === 'number' ? nf.format(c) : c) + '</td>'; }).join('') + '</tr>'; });
      $('tablaTallas').innerHTML = h + '</tbody>'; var m = $('tablaTallas').querySelector('.marcada'); CV.estado(est, q ? (m ? 'Tu talla está marcada en la tabla.' : 'No hay ninguna talla «' + q + '» en esta tabla.') : 'Escribe tu talla para marcarla en la tabla.', q && !m);
    }
    $('tipoTalla').onchange = $('buscarTalla').oninput = tabla; tabla();
  }

  // ---------- cocina ----------
  if (modo === 'cocina') {
    var ING = { harina: ['Harina de trigo', 125], azucar: ['Azúcar blanco', 200], moreno: ['Azúcar moreno', 220], glas: ['Azúcar glas', 120], mantequilla: ['Mantequilla', 227], aceite: ['Aceite', 218], leche: ['Leche', 245], agua: ['Agua', 237], nata: ['Nata', 240], miel: ['Miel', 340], arroz: ['Arroz', 185], avena: ['Copos de avena', 90], cacao: ['Cacao en polvo', 85], sal: ['Sal fina', 288], almendra: ['Almendra molida', 96], pan: ['Pan rallado', 110], maicena: ['Maicena', 128], chocolate: ['Pepitas de chocolate', 170], queso: ['Queso rallado', 100], yogur: ['Yogur', 245] };
    var U = { taza: [1, 'tazas'], media: [.5, 'medias tazas'], tercio: [1 / 3, 'tercios de taza'], cuarto: [.25, 'cuartos de taza'], cda: [1 / 16, 'cucharadas'], cdta: [1 / 48, 'cucharaditas'], ml: [1 / 236.588, 'mililitros'], g: [0, 'gramos'], oz: [0, 'onzas'] };
    $('ingrediente').innerHTML = Object.keys(ING).map(function (k) { return '<option value="' + k + '">' + ING[k][0] + '</option>'; }).join('');
    $('unidad').innerHTML = Object.keys(U).map(function (k) { return '<option value="' + k + '">' + U[k][1] + '</option>'; }).join('');
    function calc() {
      var v = num($('cantidad').value), ing = ING[$('ingrediente').value], u = $('unidad').value, gpt = ing[1]; if (!(v >= 0)) return CV.estado(est, 'Escribe una cantidad, por ejemplo 1, 0,5 o 3/4.', true);
      var tazas = u === 'g' ? v / gpt : u === 'oz' ? v * 28.3495 / gpt : v * U[u][0], g = tazas * gpt;
      var filas = [['Gramos', nf.format(g) + ' g'], ['Onzas', nf.format(g / 28.3495) + ' oz'], ['Mililitros', nf.format(tazas * 236.588) + ' ml'], ['Tazas', nf.format(tazas) + ' tazas'], ['Cucharadas', nf.format(tazas * 16)], ['Cucharaditas', nf.format(tazas * 48)]];
      $('resCocina').innerHTML = filas.map(function (f) { return '<div><b>' + f[1] + '</b><span>' + f[0] + '</span></div>'; }).join('');
      CV.estado(est, nf.format(v) + ' ' + U[u][1] + ' de ' + ing[0].toLowerCase() + ' son unos ' + nf.format(g) + ' g. Una taza de ' + ing[0].toLowerCase() + ' pesa unos ' + gpt + ' g.');
    }
    $('cantidad').oninput = $('ingrediente').onchange = $('unidad').onchange = calc; calc();
  }

  // ---------- números romanos ----------
  if (modo === 'romanos') {
    var R = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    function aRom(n) { var s = ''; R.forEach(function (r) { while (n >= r[0]) { s += r[1]; n -= r[0]; } }); return s; }
    function deRom(s) { s = s.toUpperCase().trim(); if (!/^[MDCLXVI]+$/.test(s)) return NaN; var n = 0, i = 0; R.forEach(function (r) { while (s.substr(i, r[1].length) === r[1]) { n += r[0]; i += r[1].length; } }); return i === s.length && aRom(n) === s ? n : NaN; }
    $('arabigo').oninput = function () { var n = parseInt(this.value, 10); if (n >= 1 && n <= 3999) { $('romano').value = aRom(n); CV.estado(est, n + ' = ' + aRom(n)); } else CV.estado(est, 'Los números romanos van del 1 al 3999.', !!this.value); };
    $('romano').oninput = function () { var n = deRom(this.value); if (n) { $('arabigo').value = n; CV.estado(est, this.value.toUpperCase() + ' = ' + n); } else CV.estado(est, this.value ? 'Ese número romano no está bien escrito. Usa I, V, X, L, C, D y M.' : '', !!this.value); };
    $('arabigo').value = new Date().getFullYear(); $('arabigo').oninput();
  }

  // ---------- bases numéricas ----------
  if (modo === 'bases') {
    var B = { bin: 2, oct: 8, dec: 10, hex: 16 }, ok = { bin: /^[01]+$/, oct: /^[0-7]+$/, dec: /^\d+$/, hex: /^[0-9a-f]+$/i };
    Object.keys(B).forEach(function (k) {
      $(k).oninput = function () {
        var v = this.value.trim().replace(/\s/g, '').replace(/^0[xbo]/i, ''); if (!v) return; if (!ok[k].test(v)) return CV.estado(est, 'Ese número no es válido en ' + { bin: 'binario (solo 0 y 1)', oct: 'octal (del 0 al 7)', dec: 'decimal', hex: 'hexadecimal (0-9 y A-F)' }[k] + '.', true);
        var n = [...v.toLowerCase()].reduce(function (a, c) { return a * BigInt(B[k]) + BigInt(parseInt(c, 16)); }, 0n);
        Object.keys(B).forEach(function (o) { if (o !== k) $(o).value = o === 'hex' ? n.toString(16).toUpperCase() : n.toString(B[o]); });
        CV.estado(est, 'Decimal ' + n.toString() + ' · ' + n.toString(2).length + ' bits');
      };
    });
    $('dec').value = '255'; $('dec').oninput();
  }
})();
