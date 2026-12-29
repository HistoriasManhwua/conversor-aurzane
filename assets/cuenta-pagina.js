/* «Mi espacio»: acceso (Google, correo y contraseña, enlace mágico, recuperar contraseña) y tablero con resumen, favoritas,
   historial, plan y pagos, y ajustes. Las contraseñas las escribe la persona y van directas a Supabase. */
document.addEventListener('DOMContentLoaded', function () {
  var $ = function (id) { return document.getElementById(id); }, K = window.CVCuenta, H = window.CV_HERR || {}, cli = null, yo = null;
  var vuelta = location.origin + location.pathname, est = $('estadoCuenta');
  function aviso(t, mal, donde) { var e = donde || (yo ? $('estadoPanel') : est); e.textContent = t; e.classList.toggle('error', !!mal); }
  function vista(v) { ['vEntrar', 'vPanel', 'vNueva'].forEach(function (id) { $(id).hidden = id !== v; }); }
  function traducir(e) {
    var m = (e && e.message) || String(e);
    if (/Invalid login/i.test(m)) return 'El correo o la contraseña no son correctos.';
    if (/Email not confirmed/i.test(m)) return 'Falta confirmar tu correo: abre el enlace que te enviamos.';
    if (/already registered|already been registered/i.test(m)) return 'Ya hay una cuenta con ese correo. Entra con ella o recupera la contraseña.';
    if (/Password should|weak/i.test(m)) return 'Elige una contraseña más segura: al menos 8 caracteres, con letras y números.';
    if (/rate limit|too many|security purposes/i.test(m)) return 'Demasiados intentos seguidos. Espera un minuto y vuelve a probar.';
    if (/provider is not enabled|Unsupported provider/i.test(m)) return 'El acceso con Google se está activando. Mientras, entra con tu correo.';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'No hay conexión con el servicio de cuentas. Revisa tu internet.';
    return 'No se pudo completar: ' + m;
  }
  // ---------- formulario de acceso ----------
  var modo = 'entrar';
  function ponerModo(m) {
    modo = m; [].forEach.call(document.querySelectorAll('[data-form]'), function (x) { x.setAttribute('aria-selected', x.dataset.form === m); });
    var crear = m === 'crear'; $('campoNombre').hidden = !crear; $('legalCrear').hidden = !crear; $('medidor').hidden = !crear;
    $('clave').autocomplete = crear ? 'new-password' : 'current-password'; $('enviar').textContent = crear ? 'Crear mi cuenta' : 'Entrar';
    $('tituloForm').textContent = crear ? 'Crea tu cuenta gratis' : 'Bienvenido de nuevo'; $('subForm').textContent = crear ? 'En menos de un minuto. Con Google, en un clic.' : 'Entra con Google en un clic o con tu correo.';
    $('olvide').hidden = crear; aviso('', false, est);
  }
  [].forEach.call(document.querySelectorAll('[data-form]'), function (b) { b.onclick = function () { ponerModo(b.dataset.form); }; });
  if (/registro|crear/.test(location.hash)) ponerModo('crear');
  $('verClave').onclick = function () { var i = $('clave'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; this.textContent = v ? 'Ocultar' : 'Ver'; this.setAttribute('aria-label', v ? 'Ocultar contraseña' : 'Mostrar contraseña'); };
  $('clave').oninput = function () {
    if (modo !== 'crear') return; var v = this.value, p = (v.length >= 8) + (v.length >= 12) + (/[a-z]/.test(v) && /[A-Z]/.test(v)) + /\d/.test(v) + /[^A-Za-z0-9]/.test(v), t = ['Muy débil', 'Débil', 'Aceptable', 'Buena', 'Fuerte', 'Muy fuerte'][p];
    var i = $('medidor').querySelector('i'); i.style.setProperty('--p', (p / 5 * 100) + '%'); i.dataset.n = p; $('medidor').querySelector('small').textContent = v ? t : '';
  };
  $('formCuenta').onsubmit = async function (e) {
    e.preventDefault(); var correo = $('correo').value.trim(), clave = $('clave').value;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) return aviso('Escribe un correo válido.', true, est);
    if (clave.length < 8) return aviso('La contraseña necesita al menos 8 caracteres.', true, est);
    if (modo === 'crear' && !$('acepto').checked) return aviso('Para crear la cuenta tienes que aceptar los términos y la privacidad.', true, est);
    var b = $('enviar'); b.disabled = true; b.classList.add('cargando'); aviso(modo === 'crear' ? 'Creando tu cuenta…' : 'Entrando…', false, est);
    try {
      var c = await K.cliente();
      if (modo === 'crear') { var r = await c.auth.signUp({ email: correo, password: clave, options: { emailRedirectTo: vuelta, data: { full_name: $('nombre').value.trim() } } }); if (r.error) throw r.error; if (!r.data.session) { aviso('¡Listo! Te hemos enviado un correo a ' + correo + '. Ábrelo para confirmar y volverás aquí ya dentro.', false, est); b.disabled = false; b.classList.remove('cargando'); return; } }
      else { var r2 = await c.auth.signInWithPassword({ email: correo, password: clave }); if (r2.error) throw r2.error; }
      location.replace(vuelta);
    } catch (x) { aviso(traducir(x), true, est); b.disabled = false; b.classList.remove('cargando'); if (/Email not confirmed/i.test((x && x.message) || '')) $('reenviar').hidden = false; }
  };
  $('reenviar').onclick = async function () { var correo = $('correo').value.trim(); if (!correo) return aviso('Escribe tu correo.', true, est); var c = await K.cliente(), r = await c.auth.resend({ type: 'signup', email: correo, options: { emailRedirectTo: vuelta } }); aviso(r.error ? traducir(r.error) : 'Te hemos vuelto a enviar el correo de confirmación a ' + correo + '.', !!r.error, est); };
  $('google').onclick = async function () { var b = this; b.classList.add('cargando'); try { var c = await K.cliente(), r = await c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: vuelta, queryParams: { prompt: 'select_account' } } }); if (r.error) throw r.error; } catch (x) { b.classList.remove('cargando'); aviso(traducir(x), true, est); } };
  $('enlace').onclick = async function () { var correo = $('correo').value.trim(); if (!correo) { $('correo').focus(); return aviso('Escribe tu correo y vuelve a pulsar.', true, est); } var c = await K.cliente(), r = await c.auth.signInWithOtp({ email: correo, options: { emailRedirectTo: vuelta } }); aviso(r.error ? traducir(r.error) : 'Te hemos enviado un enlace a ' + correo + ' para entrar sin contraseña.', !!r.error, est); };
  $('olvide').onclick = async function () { var correo = $('correo').value.trim(); if (!correo) { $('correo').focus(); return aviso('Escribe tu correo y vuelve a pulsar.', true, est); } var c = await K.cliente(), r = await c.auth.resetPasswordForEmail(correo, { redirectTo: vuelta + '#nueva-clave' }); aviso(r.error ? traducir(r.error) : 'Te hemos enviado un correo para elegir una contraseña nueva.', !!r.error, est); };
  function medir(v, caja) { var p = (v.length >= 8) + (v.length >= 12) + (/[a-z]/.test(v) && /[A-Z]/.test(v)) + /\d/.test(v) + /[^A-Za-z0-9]/.test(v), i = caja.querySelector('i'); i.style.setProperty('--p', (p / 5 * 100) + '%'); i.dataset.n = p; caja.querySelector('small').textContent = v ? ['Muy débil', 'Débil', 'Aceptable', 'Buena', 'Fuerte', 'Muy fuerte'][p] : ''; }
  $('nuevaClave').oninput = function () { medir(this.value, $('medidorNueva')); };
  $('verNueva').onclick = function () { var v = $('nuevaClave').type === 'password'; $('nuevaClave').type = $('nuevaClave2').type = v ? 'text' : 'password'; this.textContent = v ? 'Ocultar' : 'Ver'; };
  $('cancelarNueva').onclick = function () { if (yo) { vista('vPanel'); ir('ajustes'); } else { history.replaceState(null, '', location.pathname); vista('vEntrar'); } };
  $('formNueva').onsubmit = async function (e) {
    e.preventDefault(); var en = $('estadoNueva'), v = $('nuevaClave').value;
    if (v.length < 8) return aviso('La contraseña necesita al menos 8 caracteres.', true, en);
    if (v !== $('nuevaClave2').value) return aviso('Las dos contraseñas no coinciden.', true, en);
    var b = $('guardarNueva'); b.disabled = true; aviso('Guardando…', false, en);
    var c = await K.cliente(), r = await c.auth.updateUser({ password: v }); b.disabled = false;
    if (r.error) return aviso(/different from the old|same password/i.test(r.error.message) ? 'La nueva contraseña tiene que ser distinta de la anterior.' : traducir(r.error), true, en);
    aviso('Contraseña guardada. Entrando…', false, en); setTimeout(function () { history.replaceState(null, '', location.pathname + '#ajustes'); location.reload(); }, 900);
  };
  // ---------- tablero ----------
  function ir(sec) {
    [].forEach.call(document.querySelectorAll('.lado-nav button'), function (b) { if (b.dataset.sec === sec) { b.setAttribute('aria-current', 'page'); if (innerWidth < 900 && b.scrollIntoView) b.scrollIntoView({ inline: 'center', block: 'nearest' }); } else b.removeAttribute('aria-current'); });
    [].forEach.call(document.querySelectorAll('.secciones > .sec'), function (s) { s.hidden = s.dataset.sec !== sec; }); history.replaceState(null, '', '#' + sec); aviso('');
  }
  [].forEach.call(document.querySelectorAll('.lado-nav [data-sec]'), function (b) { b.onclick = function () { ir(b.dataset.sec); }; });
  [].forEach.call(document.querySelectorAll('[data-ir]'), function (b) { b.onclick = function () { ir(b.dataset.ir); }; });
  function fecha(t, corta) { return new Intl.DateTimeFormat('es-ES', corta ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(t)); }
  function euros(c, m) { return new Intl.NumberFormat('es-ES', { style: 'currency', currency: m || 'EUR' }).format(c / 100); }
  function pieza(h, extra) { var d = H[h]; if (!d) return null; var a = document.createElement('a'); a.href = '../' + h + '/'; a.className = 'pieza cat-' + d[1]; a.innerHTML = '<b></b><small></small>'; a.querySelector('b').textContent = d[0]; a.querySelector('small').textContent = extra || d[2]; return a; }
  async function panel(u) {
    yo = u; vista('vPanel'); var nom = (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || '', pila = nom.split(' ')[0];
    $('saludo').textContent = nom || 'Tu espacio'; $('miCorreo').textContent = u.email || ''; $('avatar').textContent = ((nom || u.email || '·').trim()[0] || '·').toUpperCase();
    var foto = u.user_metadata && (u.user_metadata.avatar_url || u.user_metadata.picture); if (foto && /^https:\/\//.test(foto)) { $('avatar').textContent = ''; $('avatar').style.backgroundImage = 'url("' + foto.replace(/["\\]/g, '') + '")'; }
    $('hola').textContent = pila ? 'Hola, ' + pila : 'Hola';
    var prov = (u.app_metadata && u.app_metadata.provider) || 'email'; $('datosCuenta').textContent = 'Entras con ' + (prov === 'google' ? 'Google' : 'tu correo') + ' (' + u.email + '). Cuenta creada el ' + new Date(u.created_at).toLocaleDateString('es-ES') + '.';
    K.cabecera();
    var conClave = (u.identities || []).some(function (i) { return i.provider === 'email'; }) || prov === 'email';
    $('cambiarClave').textContent = conClave ? 'Cambiar contraseña' : 'Crear una contraseña';
    $('cambiarClave').onclick = function () { $('tituloNueva').textContent = conClave ? 'Elige tu nueva contraseña' : 'Crea una contraseña para entrar también con tu correo'; $('nuevaClave').value = $('nuevaClave2').value = ''; vista('vNueva'); $('nuevaClave').focus(); };
    $('perfilNombre').value = nom; $('perfilCorreo').value = u.email || '';
    $('formPerfil').onsubmit = async function (e) { e.preventDefault(); var n = $('perfilNombre').value.trim().slice(0, 60), r = await cli.auth.updateUser({ data: { full_name: n } }); if (r.error) return aviso(traducir(r.error), true); $('saludo').textContent = n || 'Tu espacio'; $('hola').textContent = n ? 'Hola, ' + n.split(' ')[0] : 'Hola'; if (!foto) $('avatar').textContent = ((n || u.email || '·').trim()[0] || '·').toUpperCase(); aviso('Nombre guardado.'); };
    $('formCorreo').onsubmit = async function (e) { e.preventDefault(); var n = $('perfilCorreo').value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(n)) return aviso('Escribe un correo válido.', true); if (n === u.email) return aviso('Ese ya es tu correo.'); var r = await cli.auth.updateUser({ email: n }, { emailRedirectTo: vuelta + '#ajustes' }); aviso(r.error ? traducir(r.error) : 'Te hemos enviado un enlace a ' + n + '. Ábrelo para confirmar el cambio.', !!r.error); };
    var p = await cli.rpc('conversor_mi_perfil'); if (p.error) return aviso('Tu cuenta funciona, pero no se pudo cargar tu espacio: ' + p.error.message, true);
    var perfil = p.data, pro = perfil.plan !== 'gratis' && (!perfil.pro_hasta || new Date(perfil.pro_hasta) > new Date());
    $('chipPlan').textContent = pro ? 'Plan Pro' : 'Plan Gratis'; $('chipPlan').classList.toggle('pro', pro);
    var pr = perfil.preferencias || {}; localStorage.setItem('cv-prefs', JSON.stringify(pr)); $('prefHistorial').checked = pr.historial !== false; $('prefPortada').checked = pr.portada !== false;
    [$('prefHistorial'), $('prefPortada')].forEach(function (ch) { ch.onchange = async function () { pr.historial = $('prefHistorial').checked; pr.portada = $('prefPortada').checked; localStorage.setItem('cv-prefs', JSON.stringify(pr)); var r = await cli.from('conversor_perfiles').update({ preferencias: pr, actualizado: new Date().toISOString() }).eq('id', u.id); aviso(r.error ? traducir(r.error) : 'Guardado.', !!r.error); }; });
    var favs = (await K.sincronizar()) || K.leerFavs(); pintarFavs(favs); $('cFav').textContent = favs.filter(function (h) { return H[h]; }).length;
    await pintarHist(); pintarPlanes(perfil, pro); pintarPagos();
    var h = location.hash.slice(1); if (['resumen', 'favoritas', 'historial', 'plan', 'ajustes', 'ayuda'].indexOf(h) >= 0) ir(h);
  }
  function pintarFavs(l) {
    var caja = $('listaFavs'); caja.innerHTML = ''; l = l.filter(function (h) { return H[h]; });
    if (!l.length) { caja.innerHTML = '<div class="vacio-grande"><b>Aún no tienes favoritas</b><span>Abre cualquier herramienta y pulsa «☆ Guardar en favoritas».</span><a class="btn-principal corto" href="../">Ver herramientas</a></div>'; return; }
    l.forEach(function (h) { var a = pieza(h), q = document.createElement('button'); q.type = 'button'; q.className = 'quitar'; q.textContent = '✕'; q.setAttribute('aria-label', 'Quitar ' + H[h][0] + ' de favoritas');
      q.onclick = async function (e) { e.preventDefault(); e.stopPropagation(); var lista = K.leerFavs().filter(function (x) { return x !== h; }); K.guardarFavs(lista); await cli.from('conversor_favoritos').delete().eq('herramienta', h); pintarFavs(lista); $('cFav').textContent = lista.filter(function (x) { return H[x]; }).length; aviso('Quitada de favoritas.'); };
      a.appendChild(q); caja.appendChild(a); });
  }
  async function pintarHist() {
    var r = await cli.from('conversor_historial').select('id,herramienta,detalle,creado').order('creado', { ascending: false }).limit(300), caja = $('listaHist'), datos = r.error ? [] : r.data; caja.innerHTML = '';
    var mes = new Date(); mes.setDate(1); mes.setHours(0, 0, 0, 0);
    $('cTotal').textContent = datos.length; $('cMes').textContent = datos.filter(function (x) { return new Date(x.creado) >= mes; }).length;
    var distintas = []; datos.forEach(function (x) { if (distintas.indexOf(x.herramienta) < 0) distintas.push(x.herramienta); }); $('cHerr').textContent = distintas.length;
    var ult = $('ultimas'); ult.innerHTML = '';
    distintas.slice(0, 4).forEach(function (h) { var x = datos.find(function (d) { return d.herramienta === h; }), a = pieza(h, 'Usada el ' + fecha(x.creado, true)); if (a) ult.appendChild(a); });
    if (!distintas.length) ult.innerHTML = '<p class="vacio">Cuando conviertas algo con la sesión abierta, aparecerá aquí para repetirlo en un toque.</p>';
    todoHist = datos; filtrarHist();
  }
  var todoHist = [];
  function filtrarHist() {
    var caja = $('listaHist'), q = ($('buscaHist').value || '').trim().toLowerCase(), dias = +$('periodoHist').value, desde = dias ? Date.now() - dias * 864e5 : 0; caja.innerHTML = '';
    var datos = todoHist.filter(function (x) { var d = H[x.herramienta], n = (d ? d[0] : x.herramienta).toLowerCase(); return (!q || n.indexOf(q) >= 0) && (!desde || new Date(x.creado) >= desde); });
    if (!todoHist.length) { caja.innerHTML = '<li class="vacio">Todavía no hay nada en tu historial.</li>'; return; }
    if (!datos.length) { caja.innerHTML = '<li class="vacio">Nada coincide con tu búsqueda.</li>'; return; }
    datos.slice(0, 100).forEach(function (x) { var d = H[x.herramienta], li = document.createElement('li'); li.innerHTML = '<span class="punto cat-' + (d ? d[1] : 'txt') + '"></span><a></a><span class="det"></span><time></time>'; li.querySelector('a').textContent = d ? d[0] : x.herramienta; li.querySelector('a').href = '../' + x.herramienta + '/'; li.querySelector('.det').textContent = x.detalle || ''; li.querySelector('time').textContent = fecha(x.creado);
      var q2 = document.createElement('button'); q2.type = 'button'; q2.className = 'quitar-fila'; q2.textContent = '✕'; q2.setAttribute('aria-label', 'Quitar del historial'); q2.onclick = async function () { var r = await cli.from('conversor_historial').delete().eq('id', x.id); if (r.error) return aviso(traducir(r.error), true); todoHist = todoHist.filter(function (y) { return y.id !== x.id; }); filtrarHist(); $('cTotal').textContent = todoHist.length; };
      li.appendChild(q2); caja.appendChild(li); });
  }
  $('buscaHist').oninput = filtrarHist; $('periodoHist').onchange = filtrarHist;
  async function pintarPlanes(perfil, pro) {
    var r = await cli.from('conversor_planes').select('*').order('orden'), caja = $('planes'); caja.innerHTML = ''; if (r.error) return;
    r.data.forEach(function (p) {
      var actual = p.id === (pro ? perfil.plan : 'gratis'), d = document.createElement('div'); d.className = 'plan' + (p.id !== 'gratis' ? ' destacado' : '') + (actual ? ' actual' : '');
      var precio = p.precio_mes_cent === 0 ? '0 €' : p.precio_mes_cent ? euros(p.precio_mes_cent, p.moneda) + '<small>/mes</small>' : 'Pronto';
      d.innerHTML = '<div class="plan-cab"><b></b>' + (actual ? '<span class="etq">Tu plan</span>' : '') + '</div><div class="precio">' + precio + '</div><p class="plan-desc"></p><ul></ul>';
      d.querySelector('b').textContent = p.nombre; d.querySelector('.plan-desc').textContent = p.descripcion || '';
      (p.ventajas || []).forEach(function (v) { var li = document.createElement('li'); li.textContent = v; d.querySelector('ul').appendChild(li); });
      var bt = document.createElement('button'); bt.type = 'button'; bt.className = actual ? 'boton sec' : 'btn-principal corto'; bt.disabled = actual || !p.activo; bt.textContent = actual ? 'Plan actual' : p.activo ? 'Elegir ' + p.nombre : 'Disponible muy pronto'; d.appendChild(bt);
      caja.appendChild(d);
    });
  }
  async function pintarPagos() {
    var r = await cli.from('conversor_pagos').select('creado,importe_cent,moneda,estado,metodo,factura_url').order('creado', { ascending: false }).limit(50), caja = $('listaPagos'); if (r.error || !r.data.length) return;
    caja.innerHTML = ''; r.data.forEach(function (x) { var li = document.createElement('li'); li.innerHTML = '<span class="punto cat-med"></span><b></b><span class="det"></span><time></time>'; li.querySelector('b').textContent = euros(x.importe_cent, x.moneda); li.querySelector('.det').textContent = (x.metodo || '') + ' · ' + x.estado; li.querySelector('time').textContent = fecha(x.creado); if (x.factura_url && /^https:\/\//.test(x.factura_url)) { var a = document.createElement('a'); a.href = x.factura_url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Factura'; li.appendChild(a); } caja.appendChild(li); });
  }
  $('borrarHist').onclick = async function () { if (this.dataset.ok !== '1') { this.dataset.ok = '1'; this.textContent = 'Pulsa otra vez para confirmar'; return; } var r = await cli.from('conversor_historial').delete().eq('usuario', yo.id); this.dataset.ok = ''; this.textContent = 'Borrar historial'; aviso(r.error ? traducir(r.error) : 'Historial borrado.', !!r.error); pintarHist(); };
  $('salir').onclick = async function () { await cli.auth.signOut(); sessionStorage.removeItem('cv-sinc'); location.replace(vuelta); };
  $('salirTodos').onclick = async function () { await cli.auth.signOut({ scope: 'global' }); sessionStorage.removeItem('cv-sinc'); location.replace(vuelta); };
  $('exportar').onclick = async function () {
    var r = await Promise.all([cli.rpc('conversor_mi_perfil'), cli.from('conversor_favoritos').select('herramienta,creado'), cli.from('conversor_historial').select('herramienta,detalle,creado'), cli.from('conversor_pagos').select('creado,importe_cent,moneda,estado,metodo')]);
    var datos = { cuenta: { correo: yo.email, nombre: (yo.user_metadata || {}).full_name || '', creada: yo.created_at }, perfil: r[0].data, favoritas: r[1].data, historial: r[2].data, pagos: r[3].data, exportado: new Date().toISOString() };
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' })); a.download = 'mis-datos-conversor-aurzane.json'; a.click(); aviso('Descargado.');
  };
  $('borrarCuenta').onclick = async function () {
    if (this.dataset.ok !== '1') { this.dataset.ok = '1'; this.textContent = 'Sí, borrar mi cuenta para siempre'; aviso('Se borrará tu cuenta con todos sus datos y no se puede deshacer. Pulsa otra vez para confirmar.', true); return; }
    var r = await cli.rpc('conversor_borrar_mi_cuenta'); if (r.error) { this.dataset.ok = ''; this.textContent = 'Borrar mi cuenta'; return aviso(traducir(r.error), true); }
    ['cv-fav-herr', 'cv-prefs', 'sb-rgagkjhojtwcpyihelsg-auth-token'].forEach(function (k) { localStorage.removeItem(k); }); sessionStorage.removeItem('cv-sinc'); location.replace(vuelta + '?adios=1');
  };
  $('borrarDatos').onclick = async function () {
    if (this.dataset.ok !== '1') { this.dataset.ok = '1'; this.textContent = 'Sí, borrar mis datos'; aviso('Se borrarán tus favoritas, tu historial y tus preferencias. Pulsa otra vez para confirmar.', true); return; }
    var r = await cli.rpc('conversor_borrar_mis_datos'); if (r.error) return aviso(traducir(r.error), true);
    localStorage.removeItem('cv-fav-herr'); localStorage.removeItem('cv-prefs'); await cli.auth.signOut(); location.replace(vuelta);
  };
  // ---------- arranque ----------
  (async function () {
    var url = location.search + location.hash;
    if (/adios=1/.test(url)) { history.replaceState(null, '', location.pathname); vista('vEntrar'); return aviso('Tu cuenta se ha borrado. Gracias por haber usado el Conversor.', false, est); }
    if (!K.haySesion() && !/code=|access_token|type=recovery|error/.test(url)) return vista('vEntrar');
    try {
      cli = await K.cliente();
      cli.auth.onAuthStateChange(function (ev) { if (ev === 'PASSWORD_RECOVERY') vista('vNueva'); });
      var m = url.match(/error_description=([^&]+)/); if (m) { vista('vEntrar'); aviso(traducir({ message: decodeURIComponent(m[1].replace(/\+/g, ' ')) }), true, est); }
      var s = (await cli.auth.getSession()).data.session; if (!s) return vista('vEntrar');
      if (/nueva-clave|type=recovery/.test(url)) return vista('vNueva');
      if (location.search) history.replaceState(null, '', location.pathname + location.hash);
      panel(s.user);
    } catch (e) { vista('vEntrar'); aviso('No se pudo conectar con el servicio de cuentas. Revisa tu conexión.', true, est); }
  })();
});
