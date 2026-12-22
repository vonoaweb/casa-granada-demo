/* Demo de inventario para Casa Granada.
   Del catálogo: clave, nombre, precio, fotos, medidas y las 4 piezas agotadas.
   De ejemplo: costos, restauración, lugares, fechas, apartados, clientes y canales. */
const KEY = 'casa_granada_demo_v1';
const VENCE = new Date('2027-01-06T23:59:59-06:00'); // 15 días
const $ = s => document.querySelector(s);
const vencio = () => Date.now() > VENCE.getTime();
function fin() {
  try { localStorage.removeItem(KEY); } catch (e) {}
  document.body.style.overflow = '';
  $('#capa').innerHTML = $('#imprimir').innerHTML = '';
  $('#root').innerHTML = `<div class="fin"><img src="logo.png" alt="Casa Granada"><h1>Este demo ya terminó</h1><p>Gracias por probarlo. Si te gustó, lo dejamos funcionando con todas tus piezas.</p><a class="btn gr" href="https://vonoaweb.com">Hablar con Vonoa</a></div>`;
}
if (vencio()) { fin(); throw new Error('Demo vencido'); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const $m = n => '$' + Math.round(n).toLocaleString('es-MX');
const DIA = 864e5;
const hace = d => new Date(Date.now() - d * DIA).toISOString();
const dias = f => Math.max(0, Math.floor((Date.now() - new Date(f)) / DIA));
const fecha = f => new Date(f).toLocaleDateString('es-MX', {day: 'numeric', month: 'short', year: 'numeric'});
const LUGARES = ['Galería', 'Bodega', 'Restauración'];
const CANALES = ['Página web', '1stDibs', 'Facebook'];
const ESTADOS = {disponible: 'Disponible', apartada: 'Apartada', vendida: 'Vendida', restauracion: 'En restauración'};
const CLAVES = {'Puertas': 'PU', 'Ventanas': 'VE', 'Baúles': 'BA', 'Mesas': 'ME', 'Bancos': 'BCA', 'Bateas': 'BAT', 'Barro': 'PB', 'Vidrio': 'DG', 'Morteros': 'VM', 'Cantera': 'P', 'Piezas únicas': 'OK'};

const IC = {
  inicio: '<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.500a.5.5 0 0 1-.5-.5z"/>',
  piezas: '<path d="M4 9h16v10H4z"/><path d="M4 9c0-3 1.500-4.500 3.500-4.500h9C18.500 4.500 20 6 20 9M10.500 9v4h3V9"/>',
  ventas: '<path d="M4 20h16M6 20V12M12 20V5M18 20v-6"/>',
  mas: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  busca: '<circle cx="11" cy="11" r="6.500"/><path d="m20 20-4-4"/>',
  ojo: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
  noojo: '<path d="M4 4l16 16M9.500 5.900A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a16 16 0 0 1-3 3.700M6 7.700A16 16 0 0 0 2.500 12S6 18.500 12 18.500a9 9 0 0 0 4-.9"/>'
};
const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

function semilla() {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const red = n => Math.round(n / 50) * 50;
  const piezas = CATALOGO.map(c => {
    const grande = ['Puertas', 'Ventanas', 'Cantera'].includes(c.tipo);
    const entrada = hace(25 + Math.floor(r() * 420));
    const costo = red(c.precio * (.34 + r() * .18));
    const p = {...c, costo, rest: r() < .45 ? red(c.precio * (.04 + r() * .08)) : 0, entrada,
      lugar: r() < (grande ? .8 : .3) ? 'Bodega' : 'Galería', st: 'disponible',
      pub: CANALES.filter((_, i) => r() < [.9, .45, .35][i]), hist: [[entrada, 'Entró al inventario']]};
    return p;
  });
  const q = k => piezas.find(p => p.sku === k);
  for (const k of ['BAT-00550', 'VE-00515-B', 'MU-00511']) { const p = q(k); p.st = 'restauracion'; p.lugar = 'Restauración'; p.pub = []; p.hist.unshift([hace(9), 'Se mandó a restauración']); }
  const ap = (k, cliente, ant, d, v) => { const p = q(k); p.st = 'apartada'; p.ap = {cliente, ant, vence: hace(-v)}; p.hist.unshift([hace(d), `Apartada con ${$m(ant)}`]); };
  ap('ME-00522', 'Cliente de ejemplo 1', 9000, 4, 11); ap('BA-00557', 'Cliente de ejemplo 2', 2500, 8, 3);
  const ve = (k, d, pf, canal, pub) => { const p = q(k); p.st = 'vendida'; p.pub = pub; if (dias(p.entrada) < d + 30) { p.entrada = hace(d + 95); p.hist = [[p.entrada, 'Entró al inventario']]; } p.ve = {f: hace(d), precio: pf, canal}; p.hist.unshift([p.ve.f, `Vendida en ${$m(pf)} · ${canal}`]); };
  ve('PU-00539', 1, 12000, 'Galería', ['1stDibs']);
  ve('PU-00537-B', 12, 26500, '1stDibs', []); ve('PB-00505', 21, 7800, 'WhatsApp', []); ve('P-00504-B', 40, 4000, 'Galería', []);
  return {piezas};
}

let DB; try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!DB?.piezas) DB = semilla();
const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { aviso('La memoria del navegador está llena'); } };
const UI = {v: 'inicio', q: '', tipo: '', st: '', lugar: '', costos: true, ficha: null, foto: 0, modal: null, nueva: null};
const pz = id => DB.piezas.find(p => p.id === id);
const inv = p => p.costo + p.rest;
const enCasa = () => DB.piezas.filter(p => p.st !== 'vendida');
const suma = (a, f) => a.reduce((t, x) => t + f(x), 0);
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const tag = p => `<span class="tag ${p.st}">${ESTADOS[p.st]}</span>`;
const foto = (p, i = 0) => esc(p.fotos[i] || p.fotos[0]);

/* ---------- pantallas ---------- */
const nav = () => [['inicio', 'Inicio'], ['piezas', 'Piezas'], ['ventas', 'Ventas']].map(([k, t]) => `<button data-a="ir" data-v="${k}" class="${UI.v === k ? 'on' : ''}">${ic(k)}${t}</button>`).join('');
const cabeza = (t, s) => `<div class="top"><div><h1>${t}</h1><p>${s}</p></div><div class="tools">
  <button class="btn li" data-a="costos" aria-label="${UI.costos ? 'Ocultar costos' : 'Mostrar costos'}">${ic(UI.costos ? 'noojo' : 'ojo')}<span>${UI.costos ? 'Ocultar costos' : 'Mostrar costos'}</span></button>
  <button class="btn gr" data-a="nueva">${ic('mas')}Nueva pieza</button></div></div>`;
const fila = (p, der, sub) => `<button class="fila" data-a="abre" data-id="${p.id}"><img src="${foto(p)}" alt="" loading="lazy"><span><span class="tt">${esc(p.t)}</span><small>${sub}</small></span><span class="r n">${der}</span></button>`;

function inicio() {
  const c = enCasa(), d = c.filter(p => p.st === 'disponible'), ap = c.filter(p => p.st === 'apartada');
  const mal = DB.piezas.filter(p => p.st === 'vendida' && p.pub.length);
  const viejas = [...d].sort((a, b) => new Date(a.entrada) - new Date(b.entrada)).slice(0, 4);
  const val = suma(c, p => p.precio), ig = suma(c, inv);
  return cabeza(plural(d.length, 'pieza disponible', 'piezas disponibles'), `${plural(ap.length, 'apartada', 'apartadas')} y ${c.filter(p => p.st === 'restauracion').length} en restauración`) +
  mal.map(p => `<section class="aviso"><div class="ph"><img src="${foto(p)}" alt=""></div><div><h2>${esc(p.sku)} ya se vendió y sigue publicada en ${p.pub.join(' y ')}</h2><p>Quítala de ahí para que nadie más la compre.</p></div><button class="btn w" data-a="quitar" data-id="${p.id}">Ya la quité</button></section>`).join('') +
  `<section class="cifras">
    <div class="cifra dk"><span>Tu inventario a precio de venta</span><b class="n">${$m(val)}</b><small>${c.length} piezas en casa</small></div>
    ${UI.costos ? `<div class="cifra"><span>Lo que has invertido</span><b class="n">${$m(ig)}</b><small>Compra y restauración</small></div>
    <div class="cifra"><span>Ganancia si se vende todo</span><b class="n">${$m(val - ig)}</b><small>A precio de lista</small></div>` : `<div class="cifra"><span>Apartadas</span><b class="n">${ap.length}</b><small>Con anticipo</small></div><div class="cifra"><span>En restauración</span><b class="n">${c.filter(p => p.st === 'restauracion').length}</b><small>Por regresar</small></div>`}
  </section>
  <h2>¿Dónde están tus piezas?</h2>
  <section class="lugares">${LUGARES.map(l => { const x = c.filter(p => p.lugar === l); return `<button class="lugar" data-a="lugar" data-v="${l}"><span class="h"><b>${l}</b><span class="n mut">${plural(x.length, 'pieza', 'piezas')}</span></span><span class="tira">${x.slice(0, 4).map(p => `<img src="${foto(p)}" alt="">`).join('')}</span></button>`; }).join('')}</section>
  <div class="dos"><section><h2>Apartadas</h2>${ap.length ? ap.map(p => { const v = Math.ceil((new Date(p.ap.vence) - Date.now()) / DIA); return fila(p, `${$m(p.precio - p.ap.ant)}<small>por cobrar</small>`, `${esc(p.ap.cliente)} · ${v > 0 ? 'vence en ' + plural(v, 'día', 'días') : 'ya venció'}`); }).join('') : '<p class="mut" style="margin-top:10px">No hay piezas apartadas.</p>'}</section>
  <section><h2>Las que llevan más tiempo contigo</h2>${viejas.map(p => fila(p, $m(p.precio), `${esc(p.sku)} · ${dias(p.entrada)} días`)).join('')}</section></div>`;
}

function filtradas() {
  const n = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = n(UI.q).split(/\s+/).filter(Boolean);
  return DB.piezas.filter(p => (!UI.tipo || p.tipo === UI.tipo) && (UI.st ? p.st === UI.st : true) && (!UI.lugar || (p.lugar === UI.lugar && p.st !== 'vendida')) &&
    q.every(w => n([p.sku, p.t, p.tipo, p.origen, p.material, p.fecha, p.lugar, p.ap?.cliente].join(' ')).includes(w)));
}
const rejilla = () => { const l = filtradas(); return l.length ? `<div class="grid">${l.map(p => `<button class="pz ${p.st === 'vendida' ? 'vend' : ''}" data-a="abre" data-id="${p.id}"><span class="ph" style="display:block"><img src="${foto(p)}" alt="" loading="lazy">${p.st !== 'disponible' ? tag(p) : ''}</span><span class="l"><span>${esc(p.sku)}</span><span class="n">${$m(p.precio)}</span></span><span class="tt">${esc(p.t)}</span></button>`).join('')}</div>` : '<p class="nada">No encontré piezas con esa búsqueda.</p>'; };
function piezas() {
  const tipos = [...new Set(DB.piezas.map(p => p.tipo))].sort((a, b) => a.localeCompare(b));
  const op = (v, t, s) => `<option value="${v}" ${s === v ? 'selected' : ''}>${t}</option>`;
  return cabeza('Piezas', `${DB.piezas.length} en total, cada una con su clave`) +
  `<div class="busca"><label class="campo-b">${ic('busca')}<input id="q" type="search" placeholder="Busca: mezquite, Oaxaca, PU-00530…" value="${esc(UI.q)}" aria-label="Buscar piezas"></label>
  <select data-f="st" aria-label="Estado">${op('', 'Todo estado', UI.st)}${Object.entries(ESTADOS).map(([k, t]) => op(k, t, UI.st)).join('')}</select>
  <select data-f="lugar" aria-label="Lugar">${op('', 'Todo lugar', UI.lugar)}${LUGARES.map(l => op(l, l, UI.lugar)).join('')}</select></div>
  <div class="pills"><button data-a="tipo" data-v="" class="${UI.tipo ? '' : 'on'}">Todas</button>${tipos.map(t => `<button data-a="tipo" data-v="${t}" class="${UI.tipo === t ? 'on' : ''}">${t}<small>${DB.piezas.filter(p => p.tipo === t).length}</small></button>`).join('')}</div><div id="rej">${rejilla()}</div>`;
}

function ventas() {
  const v = DB.piezas.filter(p => p.ve).sort((a, b) => new Date(b.ve.f) - new Date(a.ve.f));
  const m = v.filter(p => dias(p.ve.f) < 30), g = p => p.ve.precio - inv(p);
  return cabeza('Ventas', 'Lo que vendiste, dónde y cuánto te dejó') +
  `<section class="cifras"><div class="cifra dk"><span>Vendido en los últimos 30 días</span><b class="n">${$m(suma(m, p => p.ve.precio))}</b><small>${plural(m.length, 'pieza', 'piezas')}</small></div>
  ${UI.costos ? `<div class="cifra"><span>Ganancia</span><b class="n">${$m(suma(m, g))}</b><small>Ya sin compra ni restauración</small></div>` : ''}
  <div class="cifra"><span>Tardan en venderse</span><b class="n">${v.length ? Math.round(suma(v, p => (new Date(p.ve.f) - new Date(p.entrada)) / DIA) / v.length) : 0} días</b><small>En promedio</small></div></section>
  <table class="tabla"><thead><tr><th>Pieza</th><th class="oc">Fecha</th><th class="oc">Dónde</th><th class="d">Venta</th>${UI.costos ? '<th class="d">Ganancia</th>' : ''}</tr></thead><tbody>${v.map(p => `<tr><td><button class="p" data-a="abre" data-id="${p.id}"><img src="${foto(p)}" alt=""><span><b>${esc(p.sku)}</b><br><span class="mut">${esc(p.t.length > 58 ? p.t.slice(0, 56) + '…' : p.t)}</span></span></button></td><td class="oc">${fecha(p.ve.f)}</td><td class="oc">${esc(p.ve.canal)}</td><td class="d n">${$m(p.ve.precio)}</td>${UI.costos ? `<td class="d n">${$m(g(p))}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}

/* ---------- ficha ---------- */
const medidas = p => [['alto', p.alto], ['largo', p.largo], ['ancho', p.ancho]].filter(x => x[1]).map(x => `${x[1]} cm ${x[0]}`).join(' · ');
const datos = (p, vacios) => [['Origen', p.origen], ['Época', p.fecha], ['Material', p.material], ['Conservación', p.estado], ['Medidas', medidas(p)]].filter(x => x[1] || vacios).map(([a, b]) => `<dt>${a}</dt><dd class="${b ? '' : 'vacio'}">${esc(b) || 'Sin capturar'}</dd>`).join('');
function ficha(p) {
  const v = p.st === 'vendida';
  return `<div class="velo" data-a="cerrar-f"><article class="ficha" role="dialog" aria-label="${esc(p.sku)}">
  <div class="izq"><img src="${foto(p, UI.foto)}" alt="${esc(p.t)}">${p.fotos.length > 1 ? `<div class="minis">${p.fotos.map((f, i) => `<button data-a="foto" data-v="${i}" class="${i === UI.foto ? 'on' : ''}" aria-label="Foto ${i + 1}"><img src="${esc(f)}" alt=""></button>`).join('')}</div>` : ''}</div>
  <div class="der"><div class="cab"><span class="c">${esc(p.sku)} ${tag(p)}</span><button class="cerrar x" data-a="cerrar-f" aria-label="Cerrar">${ic('x')}</button></div>
  <h2>${esc(p.t)}</h2><div class="precio n">${$m(v ? p.ve.precio : p.precio)}</div>
  ${p.ap ? `<div class="res"><span>${esc(p.ap.cliente)} dejó ${$m(p.ap.ant)}</span><strong class="n">Faltan ${$m(p.precio - p.ap.ant)}</strong></div>` : ''}
  <div class="acc">${v ? '' : `<button class="btn gr" data-a="m" data-v="vender">Vender</button>${p.st === 'apartada' ? '<button class="btn li" data-a="liberar">Quitar apartado</button>' : '<button class="btn" data-a="m" data-v="apartar">Apartar</button>'}`}
  <button class="btn li" data-a="m" data-v="cliente">Ficha para cliente</button><button class="btn li" data-a="m" data-v="etiqueta">Etiqueta con QR</button></div>
  ${UI.costos ? `<div class="costos n"><div><span>Compra</span><b>${$m(p.costo)}</b></div><div><span>Restauración</span><b>${$m(p.rest)}</b></div><div class="g"><span>Ganancia</span><b>${$m((v ? p.ve.precio : p.precio) - inv(p))}</b></div></div>` : ''}
  <dl class="dat">${datos(p, true)}</dl>
  ${v ? '' : `<h3>¿Dónde está?</h3><div class="pub">${LUGARES.map(l => `<button data-a="mover" data-v="${l}" class="${p.lugar === l ? 'on' : ''}">${l}</button>`).join('')}</div>`}
  <h3>${v && p.pub.length ? 'Sigue publicada aquí, falta quitarla' : 'Publicada en'}</h3><div class="pub ${v ? 'mal' : ''}">${CANALES.map(l => `<button data-a="pub" data-v="${l}" class="${p.pub.includes(l) ? 'on' : ''}">${l}</button>`).join('')}</div>
  <h3>Historia de la pieza</h3><ul class="hist">${p.hist.map(([f, t]) => `<li><span>${fecha(f)}</span>${esc(t)}</li>`).join('')}</ul></div></article></div>`;
}

/* ---------- ventanas ---------- */
function qr(p) {
  const url = /^http/.test(location.protocol) ? location.origin + location.pathname + '#' + p.sku : p.sku;
  const q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({scalable: true, margin: 0});
}
const etiqueta = p => `<div class="etq">${qr(p)}<div><img class="logo" src="logo.png" alt="Casa Granada"><b>${esc(p.sku)}</b><div class="mut">${esc(p.tipo)}${p.fecha ? '<br>' + esc(p.fecha) : ''}</div></div></div>`;
const hoja = p => `<div class="hoja"><div class="hh"><img src="logo.png" alt="Casa Granada"><b>${esc(p.sku)}</b></div><div class="cu"><img src="${foto(p)}" alt=""><div><h2>${esc(p.t)}</h2><div class="precio n">${$m(p.precio)}</div><dl class="dat">${datos(p)}</dl></div></div></div>`;
const cierra = `<button class="cerrar" data-a="cerrar-m" aria-label="Cerrar">${ic('x')}</button>`;
const inp = (id, l, x = '') => `<div class="campo"><label for="${id}">${l}</label><input id="${id}" ${x}></div>`;
const num = 'type="number" inputmode="decimal" min="0"';
function modal() {
  const p = pz(UI.ficha), M = {
    vender: () => `<div class="cab"><h2>Vender ${esc(p.sku)}</h2>${cierra}</div>${inp('v-p', 'Precio final', num + ` value="${p.precio}"`)}
      <div class="campo"><label for="v-c">¿Dónde se vendió?</label><select id="v-c">${['Galería', 'WhatsApp', ...CANALES].map(c => `<option>${c}</option>`).join('')}</select></div>
      ${UI.costos ? `<div class="res"><span>Te deja</span><b class="n" id="v-g">${$m(p.precio - inv(p))}</b></div>` : ''}<div class="pies"><button class="btn gr" data-a="ok-vender">Confirmar venta</button></div>`,
    apartar: () => `<div class="cab"><h2>Apartar ${esc(p.sku)}</h2>${cierra}</div>${inp('a-c', 'Cliente', 'placeholder="Nombre"')}<div class="g2">${inp('a-a', 'Anticipo', num + ` value="${Math.round(p.precio * .3 / 50) * 50}"`)}${inp('a-d', 'Días para liquidar', num + ' value="15"')}</div><div class="pies"><button class="btn gr" data-a="ok-apartar">Apartar pieza</button></div>`,
    etiqueta: () => `<div class="cab"><h2>Etiqueta</h2>${cierra}</div><p class="sub">Se pega en la pieza. Al escanearla con el celular se abre su ficha.</p>${etiqueta(p)}<div class="pies"><button class="btn gr" data-a="imprime" data-v="etiqueta">Imprimir</button></div>`,
    cliente: () => `<div class="cab"><h2>Ficha para cliente</h2>${cierra}</div><p class="sub">Sin costos ni datos internos.</p>${hoja(p)}<div class="pies"><button class="btn li" data-a="wa">Mandar por WhatsApp</button><button class="btn gr" data-a="imprime" data-v="cliente">Guardar en PDF</button></div>`,
    nueva: () => { const t = Object.keys(CLAVES); return `<div class="cab"><h2>Nueva pieza</h2>${cierra}</div><div class="nueva"><div><div class="sube" id="sube"><span>Tomar o subir foto</span><input id="n-f" type="file" accept="image/*" aria-label="Foto de la pieza"></div><div class="clave"><span>Clave</span><b id="n-k">${clave(t[0])}</b></div></div>
      <div><div class="g2"><div class="campo"><label for="n-t">Tipo</label><select id="n-t">${t.map(x => `<option>${x}</option>`).join('')}</select></div><div class="campo"><label for="n-l">Lugar</label><select id="n-l">${LUGARES.map(x => `<option>${x}</option>`).join('')}</select></div></div>
      ${inp('n-n', 'Nombre', 'placeholder="Puerta de mezquite, siglo XIX"')}<div class="g2">${inp('n-o', 'Origen', 'placeholder="Ojuelos, Jalisco"')}${inp('n-m', 'Material', 'placeholder="Madera de mezquite"')}</div>
      <div class="g3">${inp('n-1', 'Alto (cm)', num)}${inp('n-2', 'Largo (cm)', num)}${inp('n-3', 'Ancho (cm)', num)}</div><div class="g3">${inp('n-c', 'Compra', num)}${inp('n-r', 'Restauración', num)}${inp('n-p', 'Precio', num)}</div>
      <div class="pies"><button class="btn gr" data-a="ok-nueva">Guardar pieza</button></div></div></div>`; }
  };
  return `<div class="velo c" data-a="cerrar-m"><div class="modal ${['nueva', 'cliente'].includes(UI.modal) ? 'an' : ''}" role="dialog" aria-modal="true">${M[UI.modal]()}</div></div>`;
}
function clave(tipo) {
  const c = CLAVES[tipo], n = Math.max(500, ...DB.piezas.filter(p => p.sku.split('-')[0] === c).map(p => +p.sku.split('-')[1] || 0));
  return `${c}-${String(n + 1).padStart(5, '0')}`;
}

/* ---------- pintar y acciones ---------- */
function pinta() {
  if (vencio()) return fin();
  $('#root').innerHTML = `<div class="app"><nav class="side" aria-label="Menú"><img src="mono.png" alt="Casa Granada">${nav()}<span class="sp"></span></nav><main>${{inicio, piezas, ventas}[UI.v]()}
  <footer class="pie"><span>Demo hecho por Vonoa, disponible hasta el 6 de enero de 2027. Claves, fotos y precios de tu catálogo de 2024. Costos, lugares, clientes y ventas son de ejemplo.</span><button data-a="reinicia">Reiniciar demo</button></footer></main></div>
  <nav class="bnav" aria-label="Menú">${nav()}<button data-a="nueva">${ic('mas')}Nueva</button></nav>`;
  capa();
}
function capa(mantener) {
  const y = mantener ? $('.ficha')?.scrollTop : 0;
  $('#capa').className = mantener ? 'quieto' : '';
  $('#capa').innerHTML = (UI.ficha != null ? ficha(pz(UI.ficha)) : '') + (UI.modal ? modal() : '');
  if (y) $('.ficha').scrollTop = y;
  document.body.style.overflow = UI.ficha != null || UI.modal ? 'hidden' : '';
}
let tt; function aviso(t) { document.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); clearTimeout(tt); tt = setTimeout(() => d.remove(), 2800); }
const log = (p, t) => p.hist.unshift([new Date().toISOString(), t]);
const val = id => $('#' + id).value.trim(), nval = id => Math.max(0, parseFloat($('#' + id).value) || 0);
const listo = t => { guarda(); UI.modal = null; const y = scrollY, f = $('.ficha')?.scrollTop; pinta(); scrollTo(0, y); capa(true); if (f && $('.ficha')) $('.ficha').scrollTop = f; if (t) aviso(t); };

const A = {
  ir(v) { Object.assign(UI, {v, q: '', tipo: '', st: '', lugar: '', ficha: null}); pinta(); scrollTo(0, 0); },
  costos() { UI.costos = !UI.costos; pinta(); },
  tipo(v) { UI.tipo = v; pinta(); },
  lugar(v) { Object.assign(UI, {v: 'piezas', lugar: v, tipo: '', st: '', q: ''}); pinta(); scrollTo(0, 0); },
  abre(v, id) { UI.ficha = id; UI.foto = 0; capa(); },
  foto(v) { UI.foto = +v; capa(true); },
  'cerrar-f'() { UI.ficha = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search); capa(); },
  'cerrar-m'() { UI.modal = null; UI.nueva = null; capa(true); },
  m(v) { UI.modal = v; capa(true); },
  nueva() { UI.modal = 'nueva'; UI.nueva = null; capa(); },
  quitar(v, id) { const p = pz(id); log(p, 'Se quitó de ' + p.pub.join(' y ')); p.pub = []; listo('Listo, ya no aparece como pendiente'); },
  mover(v) { const p = pz(UI.ficha); if (p.lugar === v) return; p.lugar = v; if (v === 'Restauración' && p.st === 'disponible') p.st = 'restauracion'; else if (v !== 'Restauración' && p.st === 'restauracion') p.st = 'disponible'; log(p, 'Se movió a ' + v); listo(`${p.sku} ahora está en ${v}`); },
  pub(v) { const p = pz(UI.ficha); if (p.pub.includes(v)) { p.pub = p.pub.filter(x => x !== v); log(p, 'Se quitó de ' + v); } else if (p.st === 'vendida') return aviso('Esta pieza ya se vendió'); else { p.pub.push(v); log(p, 'Se publicó en ' + v); } listo(); },
  liberar() { const p = pz(UI.ficha); delete p.ap; p.st = p.lugar === 'Restauración' ? 'restauracion' : 'disponible'; log(p, 'Se quitó el apartado'); listo('La pieza volvió a estar disponible'); },
  'ok-vender'() { const p = pz(UI.ficha), pr = nval('v-p'); if (!pr) return aviso('Escribe el precio final'); p.ve = {f: new Date().toISOString(), precio: pr, canal: val('v-c')}; p.pub = p.pub.filter(x => x !== p.ve.canal); p.st = 'vendida'; delete p.ap; log(p, `Vendida en ${$m(pr)} · ${p.ve.canal}`); listo(p.pub.length ? `Vendida. Falta quitarla de ${p.pub.join(' y ')}` : 'Venta guardada'); },
  'ok-apartar'() { const p = pz(UI.ficha), c = val('a-c'), a = nval('a-a'); if (!c) return aviso('Escribe el nombre del cliente'); if (a > p.precio) return aviso('El anticipo es mayor que el precio'); p.ap = {cliente: c, ant: a, vence: hace(-nval('a-d'))}; p.st = 'apartada'; log(p, `Apartada con ${$m(a)}`); listo(`${p.sku} apartada para ${c}`); },
  'ok-nueva'() {
    if (!UI.nueva) return aviso('Falta la foto'); const t = val('n-n'), precio = nval('n-p'); if (!t) return aviso('Falta el nombre'); if (!precio) return aviso('Falta el precio');
    const tipo = val('n-t'), lugar = val('n-l'), f = new Date().toISOString();
    const p = {id: Math.max(...DB.piezas.map(x => x.id)) + 1, sku: clave(tipo), tipo, t, precio, origen: val('n-o'), fecha: '', material: val('n-m'), estado: '', alto: val('n-1'), largo: val('n-2'), ancho: val('n-3'), fotos: [UI.nueva], costo: nval('n-c'), rest: nval('n-r'), entrada: f, lugar, st: lugar === 'Restauración' ? 'restauracion' : 'disponible', pub: [], hist: [[f, 'Entró al inventario']]};
    DB.piezas.unshift(p); UI.nueva = null; UI.ficha = p.id; UI.foto = 0; UI.v = 'piezas'; listo(`${p.sku} guardada`);
  },
  imprime(v) { const p = pz(UI.ficha); $('#imprimir').innerHTML = v === 'etiqueta' ? etiqueta(p) : hoja(p); const o = document.title; document.title = `Casa Granada ${p.sku}`; const im = [...document.querySelectorAll('#imprimir img')]; Promise.all(im.map(i => i.decode().catch(() => {}))).then(() => { print(); document.title = o; }); },
  wa() { const p = pz(UI.ficha); open('https://wa.me/?text=' + encodeURIComponent([`*${p.t}*`, `Clave ${p.sku}`, p.origen && 'Origen: ' + p.origen, p.material && 'Material: ' + p.material, medidas(p) && 'Medidas: ' + medidas(p), 'Precio: ' + $m(p.precio)].filter(Boolean).join('\n')), '_blank', 'noopener'); },
  reinicia() { localStorage.removeItem(KEY); DB = semilla(); Object.assign(UI, {v: 'inicio', costos: true, ficha: null, modal: null}); pinta(); scrollTo(0, 0); aviso('Demo reiniciado'); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.classList.contains('velo') && e.target !== b) return;
  A[b.dataset.a](b.dataset.v, b.dataset.id != null ? +b.dataset.id : null);
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { UI.q = e.target.value; $('#rej').innerHTML = rejilla(); }
  if (e.target.id === 'v-p' && $('#v-g')) $('#v-g').textContent = $m(nval('v-p') - inv(pz(UI.ficha)));
});
document.addEventListener('change', e => {
  if (e.target.dataset.f) { UI[e.target.dataset.f] = e.target.value; pinta(); }
  if (e.target.id === 'n-t') $('#n-k').textContent = clave(e.target.value);
  if (e.target.id === 'n-f' && e.target.files[0]) {
    const im = new Image(), u = URL.createObjectURL(e.target.files[0]);
    im.onload = () => { const k = Math.min(1, 800 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); UI.nueva = c.toDataURL('image/jpeg', .8); const s = $('#sube'); if (s) { s.classList.add('si'); s.querySelector('span,img').outerHTML = `<img src="${UI.nueva}" alt="Foto de la pieza">`; } };
    im.onerror = () => aviso('No pude abrir esa foto'); im.src = u;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') UI.modal ? A['cerrar-m']() : UI.ficha != null && A['cerrar-f'](); });
const porHash = () => { const p = DB.piezas.find(x => x.sku === decodeURIComponent(location.hash.slice(1))); if (p) { UI.modal = null; A.abre('', p.id); } };
addEventListener('hashchange', porHash);
pinta(); porHash();
