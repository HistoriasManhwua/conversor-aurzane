/* Cuenta del Conversor AURZANE (Supabase, proyecto propio del Conversor, separado de AURZANE para llevar sus propios cobros).
   En cada página solo se mira si hay sesión guardada; la biblioteca de Supabase se carga cuando de verdad hace falta. */
(function () {
  var URLSB = 'https://rgagkjhojtwcpyihelsg.supabase.co', CLAVE = 'sb_publishable_HqJ387SRxM5dWAJ_uWtCGA_nZv3rex7', LLAVE = 'sb-rgagkjhojtwcpyihelsg-auth-token';
  var raiz = (document.querySelector('link[rel=manifest]') || { getAttribute: function () { return '/manifest.webmanifest'; } }).getAttribute('href').replace('manifest.webmanifest', '');
  var sb = null, cargando = null;
  function haySesion() { try { var v = JSON.parse(localStorage.getItem(LLAVE) || 'null'); return v && v.user ? v.user : null; } catch (e) { return null; } }
  function cliente() {
    if (sb) return Promise.resolve(sb);
    if (!cargando) cargando = new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = raiz + 'vendor/supabase.js'; s.onload = function () { sb = supabase.createClient(URLSB, CLAVE, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } }); ok(sb); }; s.onerror = ko; document.head.appendChild(s); });
    return cargando;
  }
  function leerFavs() { try { return JSON.parse(localStorage.getItem('cv-fav-herr') || '[]'); } catch (e) { return []; } }
  function guardarFavs(l) { try { localStorage.setItem('cv-fav-herr', JSON.stringify(l)); } catch (e) { } }
  function prefs() { try { return JSON.parse(localStorage.getItem('cv-prefs') || '{}'); } catch (e) { return {}; } }
  var slug = (location.pathname.replace(/\/+$/, '').split('/').pop() || '');
  window.CVCuenta = { cabecera: function () { cabecera(); }, cliente: cliente, haySesion: haySesion, leerFavs: leerFavs, guardarFavs: guardarFavs, prefs: prefs, raiz: raiz,
    sincronizar: async function () {   // une las favoritas de este navegador con las de la cuenta
      var c = await cliente(), u = (await c.auth.getUser()).data.user; if (!u) return;
      var r = await c.from('conversor_favoritos').select('herramienta'); if (r.error) return;
      var nube = r.data.map(function (x) { return x.herramienta; }), local = leerFavs(), faltan = local.filter(function (h) { return nube.indexOf(h) < 0; });
      if (faltan.length) await c.from('conversor_favoritos').insert(faltan.map(function (h) { return { herramienta: h }; }));
      var todas = nube.concat(faltan); guardarFavs(todas); return todas;
    } };
  function cabecera() {
    var u = haySesion(), b = document.getElementById('entrar'); if (!b) return;
    if (u) { var n = (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || u.email || ''; b.className = 'btn-registro con-sesion'; b.innerHTML = '<span class="ini"></span>Mi espacio'; b.querySelector('.ini').textContent = (n.trim()[0] || '·').toUpperCase(); b.title = n; var r = document.getElementById('registro'); if (r) r.remove(); [].forEach.call(document.querySelectorAll('.nav-registro'), function (x) { x.href = b.getAttribute('href'); x.textContent = 'Mi espacio'; }); }
  }
  function botonFav() {
    var b = document.getElementById('favHerr'); if (!b) return;
    var pintar = function () { var si = leerFavs().indexOf(slug) >= 0; b.setAttribute('aria-pressed', si); b.textContent = si ? '★ En tus favoritas' : '☆ Guardar en favoritas'; };
    b.onclick = async function () {
      var l = leerFavs(), i = l.indexOf(slug), si = i < 0; if (si) l.push(slug); else l.splice(i, 1); guardarFavs(l); pintar();
      if (haySesion()) { try { var c = await cliente(); if (si) await c.from('conversor_favoritos').insert({ herramienta: slug }); else await c.from('conversor_favoritos').delete().eq('herramienta', slug); } catch (e) { } }
    };
    pintar();
  }
  function favPortada() {
    var caja = document.getElementById('misFavs'); if (!caja) return; var l = leerFavs(), datos = window.CV_HERR || {};
    l = l.filter(function (h) { return datos[h]; }); caja.hidden = !l.length; if (!l.length) return;
    caja.querySelector('.chips-pop').innerHTML = ''; l.forEach(function (h) { var a = document.createElement('a'); a.href = h + '/'; a.className = 'cat-' + datos[h][1]; a.textContent = datos[h][0]; caja.querySelector('.chips-pop').appendChild(a); });
  }
  // historial: solo qué herramienta, cuándo y el tipo y peso del resultado (nunca el nombre del archivo)
  document.addEventListener('cv:descarga', async function (e) {
    if (!haySesion() || prefs().historial === false || !/^[a-z0-9-]{2,60}$/.test(slug)) return;
    try { var c = await cliente(), ext = (e.detail.nombre.split('.').pop() || '').toUpperCase().slice(0, 6), p = e.detail.peso, peso = p > 1048576 ? (p / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(p / 1024)) + ' KB'; await c.from('conversor_historial').insert({ herramienta: slug, detalle: ext + ' · ' + peso }); } catch (x) { }
  });
  function iniciar() { cabecera(); botonFav(); favPortada(); if (haySesion() && !sessionStorage.getItem('cv-sinc')) { sessionStorage.setItem('cv-sinc', 1); window.CVCuenta.sincronizar().then(favPortada).catch(function () { }); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
