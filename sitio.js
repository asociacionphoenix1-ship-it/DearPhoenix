/* Phoenix. La única línea que hay que cambiar está en config.js */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var API = (window.PHOENIX && window.PHOENIX.api || '').trim(), datos = null;

  /* Textos en inglés para lo que escribe este archivo */
  var EN = document.documentElement.lang === 'en', IN = {
    'Cerrar menú': 'Close menu', 'Abrir menú': 'Open menu', 'Enviando…': 'Sending…', 'Abriendo Mercado Pago…': 'Opening Mercado Pago…',
    'Esta web todavía no está conectada, así que tu respuesta no se envió.': "This site isn't connected yet, so your answer was not sent.",
    'No hay conexión. Lo que escribiste sigue aquí: intenta de nuevo.': "There's no connection. What you wrote is still here: please try again.",
    'No pudimos enviarlo. Intenta de nuevo.': "We couldn't send it. Please try again.",
    'Tu aporte ayuda a llevar un Kit Esencial.': 'Your donation helps deliver one Essential Kit.',
    'Cualquier monto suma para llevar un Kit Esencial.': 'Any amount helps deliver an Essential Kit.',
    'Escribe cuánto quieres donar.': "Enter how much you'd like to give.",
    'El mensaje es demasiado largo.': 'The message is too long.', 'Falta un dato obligatorio.': 'A required field is missing.',
    'No pudimos guardar tu respuesta. Intenta de nuevo en un momento.': "We couldn't save your answer. Please try again in a moment.",
    'Estamos recibiendo muchas respuestas. Intenta en unos minutos.': "We're getting a lot of answers. Please try again in a few minutes.",
    'Phoenix acompaña a personas desde los 14 años.': 'Phoenix supports people aged 14 and over.', 'Falta la dirección de envío.': 'The delivery address is missing.',
    'Las donaciones con tarjeta todavía no están activas.': "Card donations aren't active yet.",
    'No pudimos abrir el pago. Intenta de nuevo en un momento.': "We couldn't open the payment. Please try again in a moment.",
    'Escribe un monto entre 1 y 10 000 soles.': 'Enter an amount between 1 and 10,000 soles.', 'Revisa tu correo.': 'Please check your email address.',
    'No pudimos leer esa foto. Prueba con otra.': "We couldn't read that photo. Please try another one.", 'Puedes subir hasta 4 fotos.': 'You can upload up to 4 photos.', 'Quitar foto': 'Remove photo', 'Foto': 'Photo', 'Copiada': 'Copied',
    'voluntarios': 'volunteers', 'recolectados': 'raised', 'chapters abiertos': 'chapters open', 'kits entregados': 'kits delivered'
  };
  function T(x) { return EN && IN[x] || x; }

  /* Fotos reales: la que esté en config.js reemplaza a su imagen 3D. Si no carga, queda la 3D */
  var reales = window.PHOENIX && window.PHOENIX.fotos || {};
  $$('img[data-foto]').forEach(function (i) {
    var n = i.dataset.foto, antes = i.getAttribute('src'), alt = i.alt; if (!reales[n]) return;
    i.onerror = function () { i.onerror = null; i.classList.remove('real'); i.src = antes; i.alt = alt; };
    i.classList.add('real'); i.alt = i.closest('a') ? '' : reales[n]; i.src = antes.replace(/img\/[^/]+$/, 'fotos/' + n + '.jpg');
  });

  /* Salir rápido: reemplaza esta página para que "atrás" no regrese aquí */
  $$('[data-salir]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); try { sessionStorage.clear(); } catch (x) { /* sigue igual */ } location.replace('https://www.google.com'); }); });

  /* Menú */
  var menu = $('#menu'), abre = $('#abre-menu');
  if (abre) abre.addEventListener('click', function () { var v = menu.classList.toggle('abierto'); abre.setAttribute('aria-expanded', v); abre.setAttribute('aria-label', v ? T('Cerrar menú') : T('Abrir menú')); });
  $$('.sub > button').forEach(function (b) {
    b.addEventListener('click', function () { var v = b.getAttribute('aria-expanded') !== 'true'; cierra(); b.setAttribute('aria-expanded', v); });
  });
  function cierra() { $$('.sub > button').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }
  document.addEventListener('click', function (e) { if (!e.target.closest('.sub')) cierra(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cierra(); });

  /* Partes que dependen de una respuesta: data-si="campo=valor" */
  function valor(f, n) {
    var c = $$('[name="' + n + '"]', f).filter(function (x) { return !/radio|checkbox/.test(x.type) || x.checked; });
    return c.map(function (x) { return x.value; });
  }
  function dependientes(f) {
    $$('[data-si]', f).forEach(function (d) {
      var p = d.getAttribute('data-si').split('='), v = valor(f, p[0]).indexOf(p[1]) >= 0;
      d.hidden = !v;
      $$('input,select,textarea', d).forEach(function (x) { x.disabled = !v; });
    });
  }
  $$('form').forEach(function (f) { dependientes(f); f.addEventListener('change', function () { dependientes(f); }); });

  /* Hablar con la hoja de Google */
  function manda(cuerpo) {
    if (!API) return Promise.reject(new Error(T('Esta web todavía no está conectada, así que tu respuesta no se envió.')));
    return fetch(API, { method: 'POST', body: JSON.stringify(cuerpo) }).then(function (r) { return r.json(); }, function () {
      throw new Error(T('No hay conexión. Lo que escribiste sigue aquí: intenta de nuevo.'));
    }).then(function (j) { if (!j.ok) throw new Error(T(j.error || 'No pudimos enviarlo. Intenta de nuevo.')); return j; });
  }
  function error(f, t) { var p = $('.error', f); p.textContent = t || ''; p.hidden = !t; }
  function ocupado(b, t) { if (t) { b.dataset.texto = b.textContent; b.textContent = t; b.disabled = true; } else { b.textContent = b.dataset.texto || b.textContent; b.disabled = false; } }

  /* Fotos de ropa: se achican aquí mismo, y al redibujarlas se pierde la ubicación que guarda el celular */
  var fotos = [], elige = $('#fotos');
  function achica(a) {
    return new Promise(function (ok, no) {
      var i = new Image(), u = URL.createObjectURL(a);
      i.onload = function () {
        var e = Math.min(1, 960 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(i.naturalWidth * e)); c.height = Math.max(1, Math.round(i.naturalHeight * e));
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.8));
      };
      i.onerror = function () { URL.revokeObjectURL(u); no(new Error(T('No pudimos leer esa foto. Prueba con otra.'))); };
      i.src = u;
    });
  }
  function verFotos() {
    $('#ver-fotos').replaceChildren.apply($('#ver-fotos'), fotos.map(function (d, n) {
      var c = document.createElement('div'), i = document.createElement('img'), b = document.createElement('button');
      i.src = d; i.alt = T('Foto') + ' ' + (n + 1); b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', T('Quitar foto') + ' ' + (n + 1));
      b.onclick = function () { fotos.splice(n, 1); verFotos(); }; c.append(i, b); return c;
    }));
  }
  if (elige) elige.addEventListener('change', function () {
    var f = elige.form, a = [].slice.call(elige.files); elige.value = ''; error(f, fotos.length + a.length > 4 ? T('Puedes subir hasta 4 fotos.') : '');
    a.slice(0, 4 - fotos.length).reduce(function (p, x) { return p.then(function () { return achica(x); }).then(function (d) { if (fotos.length < 4) fotos.push(d); verFotos(); }); }, Promise.resolve()).catch(function (x) { error(f, x.message); });
  });

  $$('form[data-tipo]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); error(f);
      var b = $('[type=submit]', f), o = {};
      new FormData(f).forEach(function (v, k) { o[k] = k in o ? [].concat(o[k], v) : v; });
      var trampa = o.apellido2; delete o.apellido2;
      if (o.genero === 'Otro' && o.generoOtro) o.genero = o.generoOtro;
      var cuerpo = { tipo: f.dataset.tipo, datos: o, apellido2: trampa };
      if (f.dataset.tipo === 'ropa' && fotos.length) cuerpo.fotos = fotos.map(function (d) { return d.split(',')[1]; });
      try { if (f.dataset.tipo === 'kit' && sessionStorage.getItem('clave')) cuerpo.clave = sessionStorage.getItem('clave'); } catch (x) { /* sin sesión */ }
      ocupado(b, T('Enviando…'));
      manda(cuerpo).then(function (r) {
        ocupado(b); var l = $('#listo-' + f.dataset.tipo); f.hidden = true; l.hidden = false;
        var c = $('[data-codigo]', l); if (c && r.codigo) { c.textContent = r.codigo; c.closest('p').hidden = false; }
        if (r.clave) { $('[data-clave]', l).textContent = r.clave; try { sessionStorage.setItem('clave', r.clave); } catch (x) { /* entra a mano */ } }
        if (elige) { fotos = []; verFotos(); }
        f.reset(); dependientes(f); l.focus(); l.scrollIntoView({ block: 'center' });
      }, function (x) { ocupado(b); error(f, x.message); });
    });
  });
  $$('[data-volver]').forEach(function (b) { b.addEventListener('click', function () { var t = b.dataset.volver; $('#listo-' + t).hidden = true; $('form[data-tipo=' + t + ']').hidden = false; }); });

  $$('[data-copia]').forEach(function (b) { b.addEventListener('click', function () { navigator.clipboard.writeText($('[data-clave]').textContent).then(function () { b.textContent = T('Copiada'); }, function () { getSelection().selectAllChildren($('[data-clave]')); }); }); });

  /* Donar */
  var pago = $('#pago');
  if (pago) {
    var monto = 20, otro = $('#otro');
    var tipo = function (t) {
      $$('[data-dona]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.dona === t); });
      $('#dona-dinero').hidden = t !== 'dinero'; $('#dona-ropa').hidden = t !== 'ropa';
    };
    $$('[data-dona]').forEach(function (b) { b.addEventListener('click', function () { tipo(b.dataset.dona); }); });
    if (location.hash === '#ropa') tipo('ropa');
    var pinta = function () {
      $$('[data-monto]').forEach(function (b) { b.setAttribute('aria-pressed', !otro.value && Number(b.dataset.monto) === monto); });
      var k = Math.floor(monto / 20);
      $('#equivale').textContent = k >= 2 ? (EN ? 'Your donation helps deliver ' + k + ' Essential Kits.' : 'Tu aporte ayuda a llevar ' + k + ' Kits Esenciales.') : T(k === 1 ? 'Tu aporte ayuda a llevar un Kit Esencial.' : 'Cualquier monto suma para llevar un Kit Esencial.');
    };
    $$('[data-monto]').forEach(function (b) { b.addEventListener('click', function () { otro.value = ''; monto = Number(b.dataset.monto); pinta(); }); });
    otro.addEventListener('input', function () { monto = Number(otro.value) || 0; pinta(); });
    pago.addEventListener('submit', function (e) {
      e.preventDefault(); error(pago);
      if (!(monto >= 1)) return error(pago, T('Escribe cuánto quieres donar.'));
      var b = $('[type=submit]', pago); ocupado(b, T('Abriendo Mercado Pago…'));
      manda({ tipo: 'donar', datos: { monto: monto, correo: $('[name=correo]', pago).value, en: EN } }).then(function (r) { location.href = r.url; }, function (x) { ocupado(b); error(pago, x.message); });
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) ocupado($('[type=submit]', pago)); });
    pinta();
  }

  /* Regreso de Mercado Pago: el resultado se le pregunta a Mercado Pago, no al enlace */
  var res = $('#resultado');
  if (res) {
    var cod = new URLSearchParams(location.search).get('c') || '', veces = 0;
    var muestra = function (k) { $$('[data-estado]', res).forEach(function (x) { x.hidden = x.dataset.estado !== k; }); };
    var mira = function () {
      manda({ tipo: 'verPago', codigo: cod }).then(function (r) {
        if (r.estado === 'Pagada') { $('#monto-pagado').textContent = 'S/ ' + (r.monto % 1 ? Number(r.monto).toFixed(2) : r.monto); return muestra('pagada'); }
        if (/Rechazada|Cancelada/.test(r.estado)) return muestra('rechazada');
        if (++veces < 5) return setTimeout(mira, 3000);
        muestra('revision');
      }, function () { muestra('revision'); });
    };
    muestra('mirando'); mira();
  }

  /* Datos que vienen de la hoja: números, contacto, taller, Yape */
  function aplica(d) {
    $$('[data-dato]').forEach(function (x) {
      var v = d[x.dataset.dato], caja = x.closest('[data-caja]') || x;
      if (Array.isArray(v) ? !v.length : !v) return;
      caja.hidden = false;
      if (x.tagName === 'SELECT') { x.replaceChildren.apply(x, v.map(function (p) { return new Option(p, p); })); x.disabled = !!x.closest('[data-si][hidden]'); }
      else x.textContent = v;
      if (x.dataset.dato === 'instagram') x.href = 'https://www.instagram.com/' + encodeURIComponent(v.replace(/^@/, '')) + '/';
      if (x.dataset.dato === 'correo') x.href = 'mailto:' + v;
    });
    $$('[data-sin]').forEach(function (x) { var v = d[x.dataset.sin]; x.hidden = Array.isArray(v) ? !!v.length : !!v; });
    var n = $('#numeros');
    if (n && d.numeros && d.numeros.length) {
      var col = ['#E9BCC0', '#FAF3EA', '#B4CDDD'];
      n.replaceChildren.apply(n, d.numeros.map(function (x, i) {
        var c = document.createElement('div'), a = document.createElement('span'), b = document.createElement('span');
        a.className = 'cifra'; a.style.color = col[i % 3]; a.textContent = (x.soles ? 'S/ ' : '') + Math.floor(x.valor).toLocaleString('es-PE'); b.textContent = x.valor === 1 && !x.soles ? T(x.texto).replace(/s(?=\s|$)/g, '') : T(x.texto);
        c.append(a, b); return c;
      }));
      n.hidden = false;
    }
    var v = $('[data-formulario]');
    var form = v && (EN && d[v.dataset.formulario + '_en'] || d[v.dataset.formulario]);
    if (v && /^https:\/\/docs\.google\.com\/forms\//.test(form || '')) { v.href = form; v.removeAttribute('aria-disabled'); v.target = '_blank'; v.rel = 'noopener'; $('#sin-formulario').hidden = true; }
    if (pago) {
      $('#con-yape').hidden = !d.yape; $('#con-tarjeta').hidden = !d.tarjeta; $('#sin-pago').hidden = !!(d.yape || d.tarjeta);
      $('#medios').hidden = !(d.yape && d.tarjeta); $('#de-prueba').hidden = !(d.tarjeta && d.prueba);
      var r = $('[name=pago][value=' + (d.tarjeta ? 'tarjeta' : 'yape') + ']', pago); r.checked = true; dependientes(pago);
      if (!d.tarjeta && !d.yape) $$('[data-si]', pago).forEach(function (x) { x.hidden = true; });
    }
  }
  var hace = {};
  try { hace = JSON.parse(sessionStorage.getItem('d') || '{}'); } catch (e) { hace = {}; }
  if (hace.d) aplica(hace.d);
  if (API && !(hace.t > Date.now() - 120000)) fetch(API).then(function (r) { return r.json(); }).then(function (d) {
    if (!d.ok) return; aplica(d); try { sessionStorage.setItem('d', JSON.stringify({ t: Date.now(), d: d })); } catch (e) { return; }
  }).catch(function () { return; });
})();
