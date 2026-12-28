/* Página «Mi espacio»: entrar, crear cuenta (o usar la de AURZANE), recuperar la contraseña y el panel con plan, favoritas,
   historial, preferencias y borrado de datos. Las contraseñas las escribe la persona y van directas a Supabase. */
document.addEventListener('DOMContentLoaded', function () {
  var $ = function (id) { return document.getElementById(id); }, est = $('estadoCuenta'), K = window.CVCuenta, H = window.CV_HERR || {};
  function aviso(t, mal) { est.textContent = t; est.classList.toggle('error', !!mal); }
  function vista(v) { ['vEntrar', 'vPanel', 'vNueva'].forEach(function (id) { $(id).hidden = id !== v; }); }
  var vuelta = location.origin + location.pathname;
  function traducir(e) {
    var m = (e && e.message) || String(e);
    if (/Invalid login/i.test(m)) return 'El correo o la contraseña no son correctos.';
    if (/Email not confirmed/i.test(m)) return 'Falta confirmar tu correo: abre el enlace que te enviamos.';
    if (/already registered/i.test(m)) return 'Ya hay una cuenta con ese correo (puede ser tu cuenta de AURZANE). Entra con ella.';
    if (/Password should be/i.test(m)) return 'La contraseña debe tener al menos 8 caracteres.';
    if (/rate limit|too many/i.test(m)) return 'Demasiados intentos. Espera unos minutos.';
    if (/redirect/i.test(m)) return 'El inicio de sesión aún no está activado para esta web. Inténtalo más tarde.';
    return 'No se pudo: ' + m;
  }
  // ---------- entrar y crear cuenta ----------
  var modoForm = 'entrar';
  [].forEach.call(document.querySelectorAll('[data-form]'), function (b) { b.onclick = function () { modoForm = b.dataset.form; [].forEach.call(document.querySelectorAll('[data-form]'), function (x) { x.setAttribute('aria-selected', x === b); }); $('campoNombre').hidden = modoForm !== 'crear'; $('clave').autocomplete = modoForm === 'crear' ? 'new-password' : 'current-password'; $('enviar').textContent = modoForm === 'crear' ? 'Crear cuenta' : 'Entrar'; $('legalCrear').hidden = modoForm !== 'crear'; aviso(''); }; });
  $('formCuenta').onsubmit = async function (e) {
    e.preventDefault(); var c = await K.cliente(), correo = $('correo').value.trim(), clave = $('clave').value;
    if (modoForm === 'crear' && !$('acepto').checked) return aviso('Para crear la cuenta tienes que aceptar los términos y la privacidad.', true);
    $('enviar').disabled = true; aviso(modoForm === 'crear' ? 'Creando tu cuenta…' : 'Entrando…');
    try {
      if (modoForm === 'crear') { var r = await c.auth.signUp({ email: correo, password: clave, options: { emailRedirectTo: vuelta, data: { full_name: $('nombre').value.trim(), origen: 'conversor' } } }); if (r.error) throw r.error; if (!r.data.session) { aviso('Te hemos enviado un correo para confirmar la cuenta. Ábrelo y volverás aquí ya dentro.'); $('enviar').disabled = false; return; } }
      else { var r2 = await c.auth.signInWithPassword({ email: correo, password: clave }); if (r2.error) throw r2.error; }
      location.reload();
    } catch (x) { aviso(traducir(x), true); $('enviar').disabled = false; }
  };
  $('google').onclick = async function () { var c = await K.cliente(), r = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: vuelta } }); if (r.error) aviso(traducir(r.error), true); };
  $('enlace').onclick = async function () { var correo = $('correo').value.trim(); if (!correo) return aviso('Escribe tu correo arriba y vuelve a pulsar.', true); var c = await K.cliente(), r = await c.auth.signInWithOtp({ email: correo, options: { emailRedirectTo: vuelta, shouldCreateUser: false } }); aviso(r.error ? traducir(r.error) : 'Te hemos enviado un enlace para entrar sin contraseña. Mira tu correo.', !!r.error); };
  $('olvide').onclick = async function () { var correo = $('correo').value.trim(); if (!correo) return aviso('Escribe tu correo arriba y vuelve a pulsar.', true); var c = await K.cliente(), r = await c.auth.resetPasswordForEmail(correo, { redirectTo: vuelta }); aviso(r.error ? traducir(r.error) : 'Te hemos enviado un correo para elegir una contraseña nueva.', !!r.error); };
  $('formNueva').onsubmit = async function (e) { e.preventDefault(); var c = await K.cliente(), r = await c.auth.updateUser({ password: $('nuevaClave').value }); if (r.error) return aviso(traducir(r.error), true); aviso('Contraseña cambiada.'); setTimeout(function () { location.href = vuelta; }, 1200); };
  // ---------- panel ----------
  function fecha(t) { return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(t)); }
  async function panel(c, u) {
    vista('vPanel'); var n = (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || '';
    $('saludo').textContent = n ? 'Hola, ' + n.split(' ')[0] : 'Tu espacio'; $('miCorreo').textContent = u.email || '';
    var p = await c.rpc('conversor_mi_perfil');
    if (p.error) { aviso('Tu cuenta funciona, pero el espacio del Conversor aún se está preparando. Vuelve en un rato.', true); return; }
    var perfil = p.data, pro = perfil.plan === 'pro' && (!perfil.pro_hasta || new Date(perfil.pro_hasta) > new Date());
    $('planNombre').textContent = pro ? 'Pro' : 'Gratis'; $('planTexto').textContent = pro ? 'Tienes todas las ventajas Pro' + (perfil.pro_hasta ? ' hasta el ' + new Date(perfil.pro_hasta).toLocaleDateString('es-ES') : '') + '.' : 'Todas las herramientas son gratis y sin límites. Con tu cuenta guardas tus favoritas y tu historial en todos tus dispositivos.';
    var pr = perfil.preferencias || {}; localStorage.setItem('cv-prefs', JSON.stringify(pr)); $('prefHistorial').checked = pr.historial !== false; $('prefPortada').checked = pr.portada !== false;
    [$('prefHistorial'), $('prefPortada')].forEach(function (ch) { ch.onchange = async function () { pr.historial = $('prefHistorial').checked; pr.portada = $('prefPortada').checked; localStorage.setItem('cv-prefs', JSON.stringify(pr)); var r = await c.from('conversor_perfiles').update({ preferencias: pr, actualizado: new Date().toISOString() }).eq('id', u.id); aviso(r.error ? traducir(r.error) : 'Preferencias guardadas.', !!r.error); }; });
    var favs = await K.sincronizar() || []; pintarFavs(favs);
    pintarHist(c);
  }
  function pintarFavs(l) {
    var caja = $('listaFavs'); caja.innerHTML = ''; l = l.filter(function (h) { return H[h]; });
    if (!l.length) { caja.innerHTML = '<p class="vacio">Aún no tienes favoritas. En cualquier herramienta, pulsa «☆ Guardar en favoritas».</p>'; return; }
    l.forEach(function (h) { var a = document.createElement('a'); a.href = '../' + h + '/'; a.className = 'pieza cat-' + H[h][1]; a.innerHTML = '<b></b><small></small>'; a.querySelector('b').textContent = H[h][0]; a.querySelector('small').textContent = H[h][2]; caja.appendChild(a); });
  }
  async function pintarHist(c) {
    var r = await c.from('conversor_historial').select('id,herramienta,detalle,creado').order('creado', { ascending: false }).limit(60), caja = $('listaHist'); caja.innerHTML = '';
    if (r.error || !r.data.length) { caja.innerHTML = '<li class="vacio">Aquí verás lo que conviertas mientras tengas la sesión abierta (solo la herramienta, la fecha y el tipo de archivo, nunca el archivo).</li>'; return; }
    r.data.forEach(function (x) { var li = document.createElement('li'), d = H[x.herramienta]; li.innerHTML = '<a></a><span class="det"></span><time></time>'; li.querySelector('a').textContent = d ? d[0] : x.herramienta; li.querySelector('a').href = '../' + x.herramienta + '/'; li.querySelector('.det').textContent = x.detalle || ''; li.querySelector('time').textContent = fecha(x.creado); caja.appendChild(li); });
  }
  $('borrarHist').onclick = async function () { if (this.dataset.ok !== '1') { this.dataset.ok = '1'; this.textContent = 'Pulsa otra vez para borrar el historial'; return; } var c = await K.cliente(), u = (await c.auth.getUser()).data.user, r = await c.from('conversor_historial').delete().eq('usuario', u.id); this.dataset.ok = ''; this.textContent = 'Borrar historial'; aviso(r.error ? traducir(r.error) : 'Historial borrado.', !!r.error); pintarHist(c); };
  $('salir').onclick = async function () { var c = await K.cliente(); await c.auth.signOut(); sessionStorage.removeItem('cv-sinc'); location.reload(); };
  $('borrarDatos').onclick = async function () {
    if (this.dataset.ok !== '1') { this.dataset.ok = '1'; this.textContent = 'Sí, borrar mis datos del Conversor'; aviso('Se borrarán tus favoritas, tu historial y tus preferencias del Conversor. Tu cuenta de AURZANE no se toca. Pulsa otra vez para confirmar.', true); return; }
    var c = await K.cliente(), r = await c.rpc('conversor_borrar_mis_datos'); if (r.error) return aviso(traducir(r.error), true);
    localStorage.removeItem('cv-fav-herr'); localStorage.removeItem('cv-prefs'); await c.auth.signOut(); aviso('Datos del Conversor borrados y sesión cerrada.'); setTimeout(function () { location.reload(); }, 1500);
  };
  // ---------- arranque ----------
  (async function () {
    if (!K.haySesion() && !/code=|access_token|type=recovery|error/.test(location.search + location.hash)) return vista('vEntrar');
    try {
      var c = await K.cliente();
      c.auth.onAuthStateChange(function (ev) { if (ev === 'PASSWORD_RECOVERY') vista('vNueva'); });
      if (/error_description/.test(location.search + location.hash)) aviso(decodeURIComponent((location.search + location.hash).match(/error_description=([^&]+)/)[1].replace(/\+/g, ' ')), true);
      var s = (await c.auth.getSession()).data.session; if (!s) return vista('vEntrar');
      if (/type=recovery/.test(location.hash + location.search)) return vista('vNueva');
      if (location.search) history.replaceState(null, '', location.pathname);
      panel(c, s.user);
    } catch (e) { vista('vEntrar'); aviso('No se pudo conectar con el servicio de cuentas. Revisa tu conexión.', true); }
  })();
});
