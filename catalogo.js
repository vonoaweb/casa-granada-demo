/* Cotización de varias piezas, catálogo que ve el cliente y fotos por clave. */
const PARAM = new URLSearchParams(location.search), CLI = PARAM.has('catalogo') || PARAM.has('pieza');
const CLAVE_CAT = 'granada', BASE = /^http/.test(location.protocol) ? location.origin + location.pathname : location.href.split(/[?#]/)[0];
UI.c = {q: '', tipo: PARAM.get('catalogo') || '', tam: '', id: null, foto: 0, n: 60, ids: [], mal: false};
const lee = k => { try { return localStorage.getItem(KEY + k); } catch (e) { return null; } }, pon = (k, v) => { try { localStorage.setItem(KEY + k, v); } catch (e) {} };

/* ---------- cotización ---------- */
const piezasCot = () => COT().ids.map(pz).filter(p => p && cotizable(p));
const precioCot = p => COT().pr[p.id] ?? p.precio;
const totalCot = () => suma(piezasCot(), precioCot);
const qrMini = p => { const q = qrcode(0, 'L'); q.addData(BASE + '?pieza=' + encodeURIComponent(p.sku)); q.make(); return q.createSvgTag({scalable: true, margin: 0}); };
const hojaCot = () => { const c = COT(), l = piezasCot(); return `<div class="hoja cz"><div class="hh"><img src="logo.png" alt="Casa Granada"><div class="der"><b>Cotización</b><br>${fecha(new Date())}</div></div>${c.cliente ? `<p class="para">Para ${esc(c.cliente)}</p>` : ''}
  ${l.map(p => `<div class="rg"><img src="${foto(p)}" alt=""><div><b>${esc(p.t)}</b><span>${esc(p.sku)}</span>${medidas(p) ? `<span>${esc(medidas(p))}</span>` : ''}${[p.material, p.fecha].filter(Boolean).length ? `<span>${esc([p.material, p.fecha].filter(Boolean).join(' · '))}</span>` : ''}</div><div class="der"><strong class="n">${precioCot(p) ? $m(precioCot(p)) : 'Por definir'}</strong>${qrMini(p)}</div></div>`).join('')}
  ${c.total && l.length > 1 ? `<div class="tot"><span>Total</span><strong class="n">${$m(totalCot())}</strong></div>` : ''}<p class="mut fin-c">Cada pieza es única y está sujeta a disponibilidad. Escanea el código para ver más fotos.</p></div>`; };
const vistaCot = () => { const v = $('#vcot'); if (v) v.innerHTML = hojaCot(); };
function cotizar() {
  const c = COT(), l = piezasCot(), h = cabeza('Cotizar', l.length ? 'Se arma sola con las fotos, medidas y precios de cada pieza' : 'Escoge las piezas y la cotización se arma sola');
  if (!l.length) return h + `<div class="vacia"><p>Busca las piezas, por ejemplo «puertas grandes», y toca + en las que quieras cotizar.</p><button class="btn gr" data-a="ir" data-v="piezas">Escoger piezas</button></div>`;
  return h + `<section class="cot"><div>${inp('c-cl', 'Cliente', `placeholder="Nombre" value="${esc(c.cliente)}" autocomplete="off"`)}
    ${l.map(p => `<div class="cr"><img src="${foto(p)}" alt=""><div><b>${esc(p.sku)}</b>${p.st !== 'disponible' ? ' ' + tag(p) : ''}<span class="mut">${esc(p.t)}</span></div><label><span class="sr">Precio de ${esc(p.sku)}</span><input class="n" ${num} data-cp="${p.id}" value="${precioCot(p) || ''}"></label><button class="cerrar" data-a="cot" data-id="${p.id}" aria-label="Quitar ${esc(p.sku)}">${ic('x')}</button></div>`).join('')}
    <div class="lt"><button class="lig" data-a="ir" data-v="piezas">Agregar más piezas</button><label class="ck"><input type="checkbox" data-ct ${c.total ? 'checked' : ''}> Mostrar total</label></div>
    <div class="pies"><button class="btn li" data-a="cot-wa">Mandar por WhatsApp</button><button class="btn gr" data-a="imprime" data-v="cot">Guardar en PDF</button></div>
    <button class="lig" data-a="cot-no">Empezar otra cotización</button></div><div id="vcot">${hojaCot()}</div></section>`;
}

/* ---------- pantalla del dueño: qué ve el cliente ---------- */
const liga = t => BASE + '?catalogo' + (t ? '=' + encodeURIComponent(t) : '');
function catalogo() {
  const c = enCasa(), v = c.filter(enCatalogo), oc = c.filter(p => !p.ver).length, sf = c.filter(p => p.ver && !p.fotos.length).length, mp = DB.piezas.filter(esMP).length, tipos = [...new Set(v.map(p => p.tipo))].sort((a, b) => a.localeCompare(b));
  return cabeza('Catálogo', 'Lo que ven tus clientes. Si vendes una pieza, se quita sola') + `<section class="cifras"><div class="cifra dk"><span>En el catálogo</span><b class="n">${v.length.toLocaleString('es-MX')}</b><small>disponibles y con foto</small></div>
    <button class="cifra" data-a="fst" data-v="ocultas"><span>Ocultas por ti</span><b class="n">${oc.toLocaleString('es-MX')}</b><small>${mp ? `Aparte, ${mp.toLocaleString('es-MX')} de materia prima` : 'Tócalas para verlas'}</small></button><button class="cifra" data-a="fst" data-v="sinfoto"><span>Esperan foto</span><b class="n">${sf.toLocaleString('es-MX')}</b><small>Salen cuando la tengan</small></button></section>
    <section class="comp"><div><h2>Compártelo</h2><p class="mut">Tu cliente entra con una clave. En esta muestra es <b>${CLAVE_CAT}</b>.</p>
      <div class="campo"><label for="lt">¿Qué catálogo?</label><select id="lt"><option value="">Todas las piezas</option>${tipos.map(t => `<option value="${esc(t)}">Solo ${esc(t.toLowerCase())} (${v.filter(p => p.tipo === t).length})</option>`).join('')}</select></div>
      <div class="pies"><button class="btn li" data-a="cat-copia">Copiar liga</button><button class="btn gr" data-a="cat-ver">Ver como cliente</button></div>
      <label class="ck"><input type="checkbox" data-cp-precios ${CFG().precios ? 'checked' : ''}> Mostrar precios a los clientes</label></div>
      <div class="muestra">${v.slice(0, 6).map(p => `<img src="${foto(p)}" alt="${esc(p.t)}">`).join('')}</div></section>`;
}

/* ---------- catálogo que abre el cliente ---------- */
const catLista = () => DB.piezas.filter(p => enCatalogo(p) && (!UI.c.tipo || p.tipo === UI.c.tipo) && (!UI.c.tam || tam(p) === UI.c.tam) && coincidePub(p, UI.c.q));
const coincidePub = (p, q) => coincide({...p, lugar: '', uso: '', ap: null}, q); // sin datos internos
const precioPub = p => CFG().precios && p.precio ? $m(p.precio) : '';
const tarjeta = p => `<button class="pz" data-a="c-abre" data-id="${p.id}"><span class="ph" style="display:block"><img src="${foto(p)}" alt="" loading="lazy">${UI.c.ids.includes(p.id) ? '<span class="tag apartada">Elegida</span>' : ''}</span><span class="l"><span>${esc(p.sku)}</span><span class="n">${precioPub(p)}</span></span><span class="tt">${esc(p.t)}</span></button>`;
const rejCat = () => { const l = catLista(); return l.length ? `<p class="cuantas">${plural(l.length, 'pieza disponible', 'piezas disponibles')}</p><div class="grid">${l.slice(0, UI.c.n).map(tarjeta).join('')}</div>${l.length > UI.c.n ? '<button class="btn li todo" data-a="c-mas">Mostrar más</button>' : ''}` : '<p class="nada">No hay piezas disponibles con esa búsqueda.</p>'; };
function detalle(p) {
  const si = p && enCatalogo(p), otras = DB.piezas.filter(x => enCatalogo(x) && x !== p && (!p || x.tipo === p.tipo)).slice(0, 4), on = p && UI.c.ids.includes(p.id);
  const dueno = lee('_d') && p ? `<a class="lig" href="${BASE}#${encodeURIComponent(p.sku)}">Abrir en mi inventario</a>` : '';
  const abajo = otras.length ? `<h2 class="ot">${si ? 'También te pueden gustar' : 'Estas sí están disponibles'}</h2><div class="grid">${otras.map(tarjeta).join('')}</div>` : '';
  if (!si) return `<button class="lig" data-a="c-atras">Ver todo el catálogo</button><div class="vacia"><h1>${p?.st === 'vendida' ? 'Esta pieza ya se vendió' : p?.st === 'apartada' ? 'Esta pieza está apartada' : 'Esta pieza no está en el catálogo'}</h1>${dueno}</div>${abajo}`;
  return `<button class="lig" data-a="c-atras">Regresar al catálogo</button><article class="det"><div><img class="gr" src="${foto(p, UI.c.foto)}" alt="${esc(p.t)}">${p.fotos.length > 1 ? `<div class="minis">${p.fotos.map((f, i) => `<button data-a="c-foto" data-v="${i}" class="${i === UI.c.foto ? 'on' : ''}" aria-label="Foto ${i + 1}"><img src="${esc(f)}" alt=""></button>`).join('')}</div>` : ''}</div>
    <div><p class="mut">${esc(p.sku)}</p><h1>${esc(p.t)}</h1>${precioPub(p) ? `<div class="precio n">${precioPub(p)}</div>` : ''}<div class="acc"><button class="btn ${on ? 'li' : 'gr'}" data-a="c-elige" data-id="${p.id}">${on ? 'Quitar de mi cotización' : 'Agregar a mi cotización'}</button><button class="btn" data-a="c-wa" data-id="${p.id}">Preguntar por WhatsApp</button><button class="btn li" data-a="c-cita" data-id="${p.id}">Pedir cita para verla</button></div><dl class="dat">${datos(p)}</dl>${dueno}</div></article>${abajo}`;
}
function pintaCat() {
  const c = UI.c, ped = PARAM.get('pieza'), n = c.ids.filter(i => { const p = pz(i); return p && enCatalogo(p); }).length;
  document.title = 'Casa Granada';
  const marco = t => `<div class="cat"><header><button data-a="c-atras" aria-label="Ver el catálogo"><img src="logo.png" alt="Casa Granada"></button><span class="mut">Antigüedades mexicanas</span></header><main>${t}</main><footer class="pie"><span>Demo hecho por Vonoa, disponible hasta el 6 de enero de 2027. Piezas de tu catálogo de 2024.</span></footer></div>${n ? `<div class="bcot"><span><b>${plural(n, 'pieza', 'piezas')}</b> en tu cotización</span><button class="btn gr" data-a="c-pide">Pedir cotización</button></div>` : ''}`;
  if (c.id != null || (ped != null && !c.fuera)) return void ($('#root').innerHTML = marco(detalle(c.id != null ? pz(c.id) : DB.piezas.find(p => norm(p.sku) === norm(ped)))));
  if (!lee('_c')) return void ($('#root').innerHTML = `<div class="fin"><img src="logo.png" alt="Casa Granada"><h1>Catálogo privado</h1><p>Escribe la clave que te compartió Casa Granada.</p><form id="pase"><label class="sr" for="cl">Clave</label><input id="cl" autocomplete="off" autocapitalize="none" placeholder="Clave"><button class="btn gr">Entrar</button></form><p>${c.mal ? 'Esa clave no es. ' : ''}En esta muestra la clave es ${CLAVE_CAT}.</p></div>`);
  const todas = DB.piezas.filter(enCatalogo), tipos = [...new Set(todas.map(p => p.tipo))].sort((a, b) => a.localeCompare(b));
  $('#root').innerHTML = marco(`<div class="busca"><label class="campo-b">${ic('busca')}<input id="cq" type="search" placeholder="Busca: puerta grande, mezquite, Oaxaca…" value="${esc(c.q)}" aria-label="Buscar en el catálogo"></label><select data-ctam aria-label="Tamaño"><option value="">Todo tamaño</option>${TAMS.map(t => `<option ${c.tam === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="pills"><button data-a="c-tipo" data-v="" class="${c.tipo ? '' : 'on'}">Todas</button>${tipos.map(t => `<button data-a="c-tipo" data-v="${esc(t)}" class="${c.tipo === t ? 'on' : ''}">${esc(t)}<small>${todas.filter(p => p.tipo === t).length}</small></button>`).join('')}</div><div id="crej">${rejCat()}</div>`);
}
const wa = l => open('https://wa.me/?text=' + encodeURIComponent(l.filter(Boolean).join('\n')), '_blank', 'noopener');
const renglon = (p, pr) => `${p.t} (${p.sku})${medidas(p) ? ', ' + medidas(p) : ''}${pr ? ': ' + $m(pr) : ''}`;

/* ---------- fotos por clave ---------- */
const llaves = t => { const m = norm(t).match(/([a-z]{1,5})[\s_.-]*0*(\d+)(?:[\s_-]*([a-z])(?![a-z]))?/); if (m) return m[3] ? [m[1] + m[2] + m[3], m[1] + m[2]] : [m[1] + m[2]]; const n = norm(t).match(/\d+/); return n ? [String(+n[0])] : []; };
async function traeFotos(fs) {
  const por = {}; DB.piezas.forEach(p => { por[llaves(p.sku)[0]] = p; });
  const van = [], sin = []; for (const f of fs) { const p = llaves(f.name).map(k => por[k]).find(Boolean); p ? van.push([p, f]) : sin.push(f.name); }
  aviso('Acomodando fotos…'); const nuevas = new Map(); let mal = 0;
  for (const [p, f] of van.sort((a, b) => a[1].name.localeCompare(b[1].name, 'es', {numeric: true})).slice(0, 60)) {
    try { const b = await createImageBitmap(f), k = Math.min(1, 560 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); nuevas.set(p, [...(nuevas.get(p) || []), c.toDataURL('image/jpeg', .74)]); } catch (e) { mal++; }
  }
  nuevas.forEach((l, p) => { p.fotos = l; log(p, plural(l.length, 'foto agregada', 'fotos agregadas')); });
  UI.modal = null; listo(); UI.fotos = {n: suma([...nuevas.values()], l => l.length), p: nuevas.size, sin, mal, mas: Math.max(0, van.length - 60)};
  const x = UI.fotos; $('#capa').innerHTML = `<div class="velo c" data-a="cerrar-m"><div class="modal" role="dialog" aria-modal="true"><div class="cab"><h2>${x.n ? plural(x.n, 'foto acomodada', 'fotos acomodadas') : 'Ninguna foto coincidió'}</h2>${cierra}</div><p>${x.n ? `En ${plural(x.p, 'pieza', 'piezas')}.` : 'El nombre del archivo debe llevar la clave de la pieza.'}</p>${sin.length ? `<p class="mut" style="margin-top:8px">No encontré pieza para: ${esc(sin.slice(0, 6).join(', '))}${sin.length > 6 ? ` y ${sin.length - 6} más` : ''}</p>` : ''}${mal ? `<p class="mut">${plural(mal, 'archivo no se pudo abrir', 'archivos no se pudieron abrir')}.</p>` : ''}${x.mas ? '<p class="mut">En esta muestra entran hasta 60 fotos a la vez.</p>' : ''}</div></div>`;
}

Object.assign(A, {
  fst(v) { A.ir('piezas'); UI.st = v; UI.lista = true; pinta(); },
  'cot-no'() { DB.cot = null; guarda(); pinta(); scrollTo(0, 0); },
  'cot-wa'() { const c = COT(), l = piezasCot(); wa(['*Casa Granada*', 'Cotización' + (c.cliente ? ' para ' + c.cliente : ''), '', ...l.map((p, i) => `${i + 1}. ${renglon(p, precioCot(p))}`), '', c.total && l.length > 1 && 'Total: ' + $m(totalCot()), 'Cada pieza es única y está sujeta a disponibilidad.']); },
  async 'cat-copia'() { const u = liga($('#lt').value); try { await navigator.clipboard.writeText(u); aviso('Liga copiada'); } catch (e) { prompt('Copia la liga', u); } },
  'cat-ver'() { pon('_c', '1'); open(liga($('#lt').value), '_blank'); },
  'c-tipo'(v) { UI.c.tipo = v; UI.c.n = 60; pintaCat(); },
  'c-mas'() { UI.c.n += 60; $('#crej').innerHTML = rejCat(); },
  'c-abre'(v, id) { UI.c.y = UI.c.id == null ? scrollY : UI.c.y; UI.c.id = id; UI.c.foto = 0; if (history.state?.id == null) history.pushState({id}, ''); else history.replaceState({id}, ''); pintaCat(); scrollTo(0, 0); },
  'c-foto'(v) { UI.c.foto = +v; pintaCat(); },
  'c-atras'() { if (history.state?.id != null) return history.back(); UI.c.id = null; UI.c.fuera = true; pintaCat(); scrollTo(0, 0); },
  'c-elige'(v, id) { const c = UI.c; c.ids = c.ids.includes(id) ? c.ids.filter(x => x !== id) : [...c.ids, id]; pon('_l', JSON.stringify(c.ids)); pintaCat(); },
  'c-wa'(v, id) { const p = pz(id); wa([`Hola, me interesa ${renglon(p)}. ¿Sigue disponible?`]); },
  'c-cita'(v, id) { wa([`Hola, me gustaría una cita en la galería para ver ${renglon(pz(id))}.`]); },
  'c-pide'() { const l = UI.c.ids.map(pz).filter(p => p && enCatalogo(p)); wa(['Hola, me gustaría cotizar estas piezas:', '', ...l.map((p, i) => `${i + 1}. ${renglon(p, CFG().precios && p.precio)}`)]); }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-ct]')) { COT().total = e.target.checked; guarda(); vistaCot(); }
  if (e.target.matches('[data-cp-precios]')) { CFG().precios = e.target.checked; guarda(); aviso(e.target.checked ? 'Tus clientes ven precios' : 'Tus clientes ya no ven precios'); }
  if (e.target.matches('[data-ctam]')) { UI.c.tam = e.target.value; UI.c.n = 60; $('#crej').innerHTML = rejCat(); }
});
document.addEventListener('submit', e => { e.preventDefault(); if (norm($('#cl').value) === CLAVE_CAT) { pon('_c', '1'); UI.c.mal = false; } else UI.c.mal = true; pintaCat(); });
addEventListener('popstate', () => { if (!CLI) return; UI.c.id = history.state?.id ?? null; if (UI.c.id == null) UI.c.fuera = UI.c.fuera || false; pintaCat(); scrollTo(0, UI.c.id == null ? UI.c.y || 0 : 0); });
addEventListener('storage', e => { if (CLI && e.key === KEY && e.newValue) { DB = JSON.parse(e.newValue); pintaCat(); } }); // se vende en el inventario y aquí desaparece

if (CLI) { try { UI.c.ids = JSON.parse(lee('_l')) || []; } catch (e) {} } else pon('_d', '1');
pinta(); porHash();
