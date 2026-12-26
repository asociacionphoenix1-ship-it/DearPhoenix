/* Portal de miembros y voluntarios. La clave vive solo en esta pestaña y se borra al cerrarla o al salir. */
(function () {
  var $ = function (i) { return document.getElementById(i); }, API = (window.PHOENIX && window.PHOENIX.api || '').trim();
  var EN = document.documentElement.lang === 'en', D = null, reloj = null, abierta = '';
  var IN = {
    'Hola,': 'Hi,', 'Este es tu espacio en Phoenix.': 'This is your space at Phoenix.', 'Gracias por estar aquí.': 'Thank you for being here.', 'Entrando…': 'Signing in…',
    'Tu kit': 'Your kit', 'Pedido': 'Requested', 'Armando': 'Packing', 'Listo': 'Ready', 'Entregado': 'Delivered', 'Cancelado': 'Cancelled', 'Código': 'Code',
    'Todavía no tienes un kit en tu portal.': "You don't have a kit in your portal yet.", 'Pedir mi kit': 'Request my kit', '¿Ya lo pediste? Escribe su código.': 'Already requested it? Enter its code.', 'Agregar': 'Add',
    'Tu acompañante': 'Your companion', 'Te acompaña': 'Your companion is', 'Estamos buscando a alguien para ti.': "We're looking for someone for you.", 'Aún no pediste uno.': "You haven't asked for one yet.", 'Escríbenos si quieres uno': 'Write to us if you want one',
    'El chat todavía no está abierto. Te avisaremos aquí.': "The chat isn't open yet. We'll tell you here.",
    'Como uno de los dos es menor de edad, esta conversación necesita un moderador. Te escribiremos para organizarla.': 'Because one of you is under 18, this conversation needs a moderator. We will write to you to set it up.',
    'Abrir el chat': 'Open the chat', 'Próximos talleres': 'Upcoming workshops', 'Talleres abiertos': 'Open workshops', 'Juntas para armar kits': 'Kit-packing meetups',
    'Todavía no hay talleres con fecha.': 'No workshops scheduled yet.', 'Todavía no hay juntas con fecha.': 'No meetups scheduled yet.', 'Apuntarme': 'Sign me up', 'Ya no puedo ir': "I can't make it", 'Sin cupos': 'Full', 'Quedan': 'Spots left:', 'Vas a ir.': "You're going.", 'Lugar:': 'Place:', 'Te confirmaremos el lugar.': "We'll confirm the place with you.", 'hora de Perú': 'Peru time',
    'Tus horas': 'Your hours', 'horas aprobadas': 'approved hours', 'por revisar': 'to be reviewed', 'Anotar horas': 'Log hours', 'Día': 'Day', 'Horas': 'Hours', '¿Qué hiciste?': 'What did you do?', 'Guardar': 'Save', 'Por revisar': 'To review', 'Aprobada': 'Approved', 'Rechazada': 'Not approved', 'Listo. Las revisamos y se suman.': "Done. We'll review them and add them up.",
    'A quién acompañas': 'Who you support', 'Todavía no tienes a nadie asignado.': "You haven't been matched with anyone yet.",
    'Un moderador de Phoenix puede leer este chat. No compartas tu dirección ni contraseñas.': "A Phoenix moderator can read this chat. Don't share your address or passwords.", 'Mensaje': 'Message', 'Enviar': 'Send', 'Pedir ayuda a un moderador': 'Ask a moderator for help', 'Listo, un moderador lo va a revisar.': 'Done, a moderator will look at it.', 'Todavía no hay mensajes.': 'No messages yet.', 'Cerrar el chat': 'Close the chat', 'Tú': 'You',
    'Esta web todavía no está conectada.': "This site isn't connected yet.", 'No hay conexión. Intenta de nuevo.': "There's no connection. Please try again.", 'No pudimos cargarlo. Intenta de nuevo.': "We couldn't load it. Please try again.",
    'Esa clave no funciona. Revísala o escríbenos para darte una nueva.': "That key doesn't work. Check it, or write to us for a new one.", 'Esa fecha ya no está disponible.': 'That date is no longer available.', 'Ya no quedan cupos.': 'There are no spots left.', 'No encontramos un kit con ese código.': "We couldn't find a kit with that code.",
    'Anota entre 15 minutos y 12 horas por día.': 'Log between 15 minutes and 12 hours per day.', 'Elige un día de los últimos 90.': 'Choose a day in the last 90.', 'Cuéntanos qué hiciste.': 'Tell us what you did.', 'El chat no está abierto.': "The chat isn't open.", 'Estamos recibiendo muchas respuestas. Intenta en unos minutos.': "We're getting a lot of answers. Please try again in a few minutes.",
    'Llevar mi kit a este portal': 'Add my kit to this portal', 'Algo cambió. Entra otra vez.': 'Something changed. Please sign in again.'
  };
  function T(x) { return EN && IN[x] || x; }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function con(e) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) e.append(arguments[i]); return e; }
  function guarda(k) { try { k ? sessionStorage.setItem('clave', k) : sessionStorage.removeItem('clave'); } catch (e) { return; } }
  function clave() { try { return sessionStorage.getItem('clave') || ''; } catch (e) { return ''; } }
  var enMano = clave();

  function pide(tipo, datos, k) {
    if (!API) return Promise.reject(new Error(T('Esta web todavía no está conectada.')));
    return fetch(API, { method: 'POST', body: JSON.stringify({ tipo: tipo, clave: k || enMano, datos: datos || {} }) }).then(function (r) { return r.json(); }, function () { throw new Error(T('No hay conexión. Intenta de nuevo.')); })
      .then(function (j) { if (!j.ok) throw new Error(T(j.error || 'No pudimos cargarlo. Intenta de nuevo.')); return j; });
  }
  function boton(texto, clase, f) {
    var b = el('button', 'bt ' + (clase || ''), texto); b.type = 'button';
    b.onclick = function () { b.disabled = true; Promise.resolve(f()).catch(function (e) { b.disabled = false; falla(b, e.message); }); };
    return b;
  }
  function falla(cerca, t) { var c = cerca.closest('.tarj') || cerca.parentNode, p = c.querySelector('.error') || el('p', 'error'); p.setAttribute('role', 'alert'); p.textContent = t; c.append(p); }
  function enlace(t, h, c) { var a = el('a', 'bt ' + (c || ''), t); a.href = h; return a; }
  function haz(tipo, datos) { return pide(tipo, datos).then(function (d) { D = d; pinta(); }); }
  function campo(t, n, tipo, x) { var l = el('label', 'et', t), i = el('input', 'campo'); i.type = tipo; i.name = n; i.required = true; Object.keys(x || {}).forEach(function (k) { i[k] = x[k]; }); l.append(i); return l; }
  function forma(cosas, texto, f) {
    var o = el('form', 'forma'), b = el('button', 'bt', texto); b.type = 'submit'; cosas.forEach(function (c) { o.append(c); }); o.append(b);
    o.onsubmit = function (e) { e.preventDefault(); b.disabled = true; f(Object.fromEntries(new FormData(o))).catch(function (x) { b.disabled = false; falla(o, x.message); }); };
    return o;
  }
  function tarjeta(titulo, clase) { return con(el('section', 'tarj ' + (clase || '')), el('h2', '', titulo)); }
  function cuando(f) {
    var t = new Date(f), l = EN ? 'en-GB' : 'es-PE';
    return t.toLocaleDateString(l, { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + t.toLocaleTimeString(l, { hour: 'numeric', minute: '2-digit', hour12: true }) + ' (' + T('hora de Perú') + ')';
  }

  function tKit() {
    var c = tarjeta(T('Tu kit'), 'rosa ancha'), pasos = ['Pedido', 'Armando', 'Listo', 'Entregado'];
    D.kits.forEach(function (k) {
      var n = { Nuevo: 0, Armando: 1, Listo: 2, Entregado: 3 }[k.estado], g = el('div', 'kit');
      g.append(el('p', 'chico', T('Código') + ' ' + k.codigo));
      if (n === undefined) g.append(el('p', '', T(k.estado)));
      else {
        var ol = el('ol', 'pasos');
        pasos.forEach(function (p, i) { var li = el('li', i <= n ? 'hecho' : '', T(p)); if (i === n) li.setAttribute('aria-current', 'step'); ol.append(li); });
        g.append(ol);
      }
      c.append(g);
    });
    if (!D.kits.length) con(c, el('p', '', T('Todavía no tienes un kit en tu portal.')), enlace(T('Pedir mi kit'), 'pedir-kit.html'),
      forma([campo(T('¿Ya lo pediste? Escribe su código.'), 'codigo', 'text', { maxLength: 6, autocomplete: 'off' })], T('Agregar'), function (d) { return haz('vincular', d); }));
    return c;
  }
  function estadoChat(c, p) {
    if (p.chat === 'abierto') c.append(boton(T('Abrir el chat'), '', function () { return chat(p); }));
    else c.append(el('p', '', T(p.chat === 'grupo' ? 'Como uno de los dos es menor de edad, esta conversación necesita un moderador. Te escribiremos para organizarla.' : 'El chat todavía no está abierto. Te avisaremos aquí.')));
  }
  function tAcompanante() {
    var c = tarjeta(T('Tu acompañante'), 'azul');
    if (D.acompanante) { con(c, el('p', '', T('Te acompaña')), el('p', 'nombre', D.acompanante.nombre)); estadoChat(c, D.acompanante); }
    else if (D.busca) c.append(el('p', '', T('Estamos buscando a alguien para ti.')));
    else con(c, el('p', '', T('Aún no pediste uno.')), enlace(T('Escríbenos si quieres uno'), 'contacto.html'));
    return c;
  }
  function tAcompanas() {
    var c = tarjeta(T('A quién acompañas'), 'azul');
    if (!D.acompana.length) c.append(el('p', '', T('Todavía no tienes a nadie asignado.')));
    D.acompana.forEach(function (p) { var g = el('div', 'kit'); g.className += ' tarj-in'; con(g, el('p', 'nombre', p.nombre + (p.pronombres ? ' (' + p.pronombres + ')' : ''))); c.append(g); estadoChat(g, p); });
    return c;
  }
  function tAgenda(titulo, vacio, lista, clase) {
    var c = tarjeta(titulo, clase);
    if (!lista.length) c.append(el('p', '', vacio));
    lista.forEach(function (v) {
      var g = con(el('article', 'fecha'), el('h3', '', v.titulo), el('p', '', cuando(v.fecha)));
      if (v.detalles) g.append(el('p', '', v.detalles));
      if (v.voy) con(g, con(el('p', 'voy'), el('strong', '', T('Vas a ir.')), ' ' + (v.lugar ? T('Lugar:') + ' ' + v.lugar : T('Te confirmaremos el lugar.'))), boton(T('Ya no puedo ir'), 'linea', function () { return haz('apuntar', { id: v.id, va: false }); }));
      else if (v.libres === 0) g.append(el('p', '', T('Sin cupos')));
      else con(g, v.libres !== null && el('p', 'chico', T('Quedan') + ' ' + v.libres + (EN ? '' : v.libres === 1 ? ' cupo' : ' cupos')), boton(T('Apuntarme'), '', function () { return haz('apuntar', { id: v.id, va: true }); }));
      c.append(g);
    });
    return c;
  }
  function tHoras() {
    var c = tarjeta(T('Tus horas'), 'rosa ancha'), h = D.horas, dos = el('div', 'dos'), a = el('div'), hoy = new Date(Date.now() - 5 * 3600000).toISOString().slice(0, 10);
    con(a, el('p', 'cifra', String(h.total)), el('p', '', T('horas aprobadas')), h.revision ? el('p', 'chico', h.revision + ' ' + T('por revisar')) : null);
    var f = forma([campo(T('Día'), 'dia', 'date', { max: hoy, value: hoy }), campo(T('Horas'), 'horas', 'number', { min: 0.25, max: 12, step: 0.25, inputMode: 'decimal' }), campo(T('¿Qué hiciste?'), 'actividad', 'text', { maxLength: 300 })], T('Anotar horas'), function (d) { return haz('horas', d); });
    c.append(con(dos, a, f));
    if (h.lista.length) {
      var u = el('ul', 'lista');
      h.lista.forEach(function (x) { u.append(con(el('li'), el('span', '', x.dia.split('-').reverse().join('/') + ', ' + x.horas + ' h'), el('span', '', x.actividad), el('strong', '', T(x.estado)))); });
      c.append(u);
    }
    return c;
  }

  function chat(p) {
    return pide('chatLeer', { sala: p.sala }).then(function (r) {
      abierta = p.sala; clearInterval(reloj);
      var c = tarjeta(p.nombre, 'azul ancha chat'), caja = el('div', 'mensajes'), i = el('textarea', 'campo'), f = el('form', 'forma'), b = el('button', 'bt', T('Enviar')), antes = '';
      caja.setAttribute('role', 'log'); caja.tabIndex = 0; i.maxLength = 1000; i.rows = 2; i.required = true; i.setAttribute('aria-label', T('Mensaje')); b.type = 'submit';
      function lista(m) {
        var ahora = JSON.stringify(m); if (ahora === antes) return; antes = ahora;
        caja.replaceChildren.apply(caja, m.length ? m.map(function (x) { return con(el('div', 'msj' + (x.yo ? ' yo' : '')), el('small', '', (x.yo ? T('Tú') : x.nombre) + ', ' + x.fecha.slice(8, 10) + '/' + x.fecha.slice(5, 7) + ' ' + x.fecha.slice(11)), el('p', '', x.texto)); }) : [el('p', '', T('Todavía no hay mensajes.'))]);
        caja.scrollTop = caja.scrollHeight;
      }
      f.onsubmit = function (e) { e.preventDefault(); b.disabled = true; pide('chatEnviar', { sala: p.sala, texto: i.value }).then(function (r) { i.value = ''; b.disabled = false; lista(r.mensajes); }, function (x) { b.disabled = false; falla(f, x.message); }); };
      var rep = boton(T('Pedir ayuda a un moderador'), 'linea', function () { return pide('chatReportar', { sala: p.sala }).then(function (r) { lista(r.mensajes); rep.replaceWith(el('p', 'voy', T('Listo, un moderador lo va a revisar.'))); }); });
      con(c, el('p', 'chico', T('Un moderador de Phoenix puede leer este chat. No compartas tu dirección ni contraseñas.')), caja, con(f, i, b), con(el('div', 'fila'), rep, boton(T('Cerrar el chat'), 'linea', function () { pinta(); })));
      pinta(); $('tarjetas').prepend(c); lista(r.mensajes); c.scrollIntoView({ block: 'start' });
      abierta = p.sala;
      reloj = setInterval(function () { if (document.hidden || abierta !== p.sala) return; pide('chatLeer', { sala: p.sala }).then(function (r) { if (abierta === p.sala) lista(r.mensajes); }, function () { return; }); }, 15000);
    });
  }

  function pinta() {
    clearInterval(reloj); abierta = '';
    var v = D.tipo === 'voluntario', t = function (x) { return D.agenda.filter(function (e) { return e.junta === x; }); };
    $('saludo').replaceChildren(T('Hola,') + ' ', el('em', '', D.nombre + '.'));
    $('bajada').textContent = T(v ? 'Gracias por estar aquí.' : 'Este es tu espacio en Phoenix.');
    $('entrar').hidden = true; $('portal').hidden = false; $('salir-portal').hidden = false;
    var talleres = tAgenda(T(v ? 'Talleres abiertos' : 'Próximos talleres'), T('Todavía no hay talleres con fecha.'), t(false), 'crema');
    $('tarjetas').replaceChildren.apply($('tarjetas'), v
      ? [tHoras(), tAgenda(T('Juntas para armar kits'), T('Todavía no hay juntas con fecha.'), t(true), 'crema'), talleres, tAcompanas()]
      : [tKit(), talleres, tAcompanante()].concat(t(true).length ? [tAgenda(T('Juntas para armar kits'), '', t(true), 'crema')] : []));
  }
  function entra(k) { return pide('portal', {}, k).then(function (d) { D = d; enMano = k; guarda(k); pinta(); }); }
  function fuera() { clearInterval(reloj); abierta = ''; D = null; enMano = ''; guarda(''); location.reload(); }

  var f = $('entrar'), b = f.querySelector('[type=submit]'), er = f.querySelector('.error');
  f.addEventListener('submit', function (e) {
    e.preventDefault(); er.hidden = true; var t = b.textContent; b.disabled = true; b.textContent = T('Entrando…');
    entra(f.clave.value.trim()).catch(function (x) { er.textContent = x.message; er.hidden = false; f.clave.focus(); }).then(function () { b.disabled = false; b.textContent = t; f.clave.value = D ? '' : f.clave.value; });
  });
  $('salir-portal').addEventListener('click', fuera);
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  if (enMano) { b.disabled = true; var t0 = b.textContent; b.textContent = T('Entrando…'); entra(enMano).catch(function (x) { enMano = ''; guarda(''); er.textContent = x.message; er.hidden = false; }).then(function () { b.disabled = false; b.textContent = t0; }); }
})();
