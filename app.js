/* Demo de inventario para Casa Granada.
   Del catálogo: clave, nombre, precio, fotos, medidas y las 4 piezas agotadas.
   De ejemplo: materia prima, costos, restauración, lugares, fechas, apartados, clientes y canales. */
const KEY = 'casa_granada_demo_v3';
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
const CANALES = ['1stDibs', 'Facebook'];
const DONDE = ['Galería', 'WhatsApp', 'Bazar o expo', ...CANALES], PAGOS = ['Efectivo', 'Transferencia', 'Tarjeta'];
const ESTADOS = {disponible: 'Disponible', apartada: 'Apartada', vendida: 'Vendida', restauracion: 'En restauración'};
const CLAVES = {'Puertas': 'PU', 'Ventanas': 'VE', 'Baúles': 'BA', 'Mesas': 'ME', 'Bancos': 'BCA', 'Bateas': 'BAT', 'Barro': 'PB', 'Vidrio': 'DG', 'Morteros': 'VM', 'Cantera': 'P', 'Piezas únicas': 'OK', 'Materia prima': 'MP'};

const IC = {
  inicio: '<path d="M4 11 12 4l8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.500a.5.5 0 0 1-.5-.5z"/>',
  piezas: '<path d="M4 9h16v10H4z"/><path d="M4 9c0-3 1.500-4.500 3.500-4.500h9C18.500 4.500 20 6 20 9M10.500 9v4h3V9"/>',
  ventas: '<path d="M4 20h16M6 20V12M12 20V5M18 20v-6"/>',
  vender: '<path d="M12.500 3.500H20.500V11.500L11.500 20.500 3.500 12.500z"/><circle cx="16.300" cy="7.700" r="1.300"/>',
  excel: '<rect x="3.500" y="4" width="17" height="16" rx="2"/><path d="M3.500 9.500h17M3.500 14.700h17M9.500 4v16"/>',
  cotizar: '<path d="M6 3.500h8l4 4v13H6z"/><path d="M9 12h6M9 16h6"/>',
  catalogo: '<rect x="3.500" y="4" width="7" height="7" rx="1.500"/><rect x="13.500" y="4" width="7" height="7" rx="1.500"/><rect x="3.500" y="13.500" width="7" height="7" rx="1.500"/><rect x="13.500" y="13.500" width="7" height="7" rx="1.500"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', si: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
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
    const p = {...c, ver: true, tags: !c.alto && ['Puertas', 'Ventanas'].includes(c.tipo) ? c.tipo.slice(0, -1).toLowerCase() + (c.tipo === 'Ventanas' ? ' chica' : c.id % 3 ? ' grande' : ' mediana') : '', costo, rest: r() < .45 ? red(c.precio * (.04 + r() * .08)) : 0, entrada,
      lugar: r() < (grande ? .8 : .3) ? 'Bodega' : 'Galería', st: 'disponible',
      pub: CANALES.filter((_, i) => r() < [.45, .35][i]), hist: [[entrada, 'Entró al inventario']]};
    return p;
  });
  const q = k => piezas.find(p => p.sku === k);
  for (const k of ['BAT-00550', 'VE-00515-B', 'MU-00511']) { const p = q(k); p.st = 'restauracion'; p.lugar = 'Restauración'; p.pub = []; p.hist.unshift([hace(9), 'Se mandó a restauración']); }
  const ap = (k, cliente, ant, d, v) => { const p = q(k); p.st = 'apartada'; p.ap = {cliente, ant, vence: hace(-v)}; p.hist.unshift([hace(d), `Apartada con ${$m(ant)}`]); };
  ap('ME-00522', 'Cliente de ejemplo 1', 9000, 4, 11); ap('BA-00557', 'Cliente de ejemplo 2', 2500, 8, 3);
  const ve = (k, d, pf, canal, pub) => { const p = q(k); p.st = 'vendida'; p.pub = pub; if (dias(p.entrada) < d + 30) { p.entrada = hace(d + 95); p.hist = [[p.entrada, 'Entró al inventario']]; } p.ve = {f: hace(d), precio: pf, canal}; p.hist.unshift([p.ve.f, `Vendida en ${$m(pf)} · ${canal}`]); };
  ve('PU-00539', 1, 12000, 'Galería', ['1stDibs']);
  ve('PU-00537-B', 12, 26500, '1stDibs', []); ve('PB-00505', 21, 7800, 'WhatsApp', []); ve('P-00504-B', 40, 4000, 'Galería', []);
  for (const [k, d, pf, c] of [['BAT-00565', 5, 3900, 'WhatsApp'], ['DG-00510', 9, 5900, 'Galería'], ['PU-00532-B', 18, 13500, '1stDibs'], ['VV-00520', 27, 1150, 'Galería'], ['BA-00556', 35, 6200, 'Galería'], ['PU-00530', 52, 12000, '1stDibs'], ['BANQ-00507', 60, 2800, 'WhatsApp'], ['VE-00513', 75, 4500, 'Galería'], ['BAT-00544', 83, 3000, 'Bazar o expo'], ['S-00521', 98, 5500, 'Galería'], ['PU-00529', 110, 11500, '1stDibs'], ['VM-00515', 125, 8700, 'Bazar o expo'], ['BA-00551', 133, 7200, 'WhatsApp'], ['DG-00506', 148, 3200, 'Galería']]) ve(k, d, pf, c, []);
  // materia prima inventada: solo la ve el dueño
  [['Tablón de mezquite', 'Banca', 210, 42, 6], ['Tablón de sabino', 'Cubierta', 240, 65, 7], ['Tablón de pino', 'Banca', 180, 35, 5], ['Viga de mezquite', 'Banca', 260, 22, 20], ['Hoja de puerta incompleta', 'Cubierta', 190, 80, 5], ['Patas torneadas, juego de 4', 'Silla', 45, 8, 8]].forEach(([t, uso, largo, ancho, alto], i) => piezas.push({id: 50 + i, sku: 'MP-0050' + (i + 1), tipo: 'Materia prima', t: t + ' (ejemplo)', uso, precio: 0, costo: 400 + i * 150, rest: 0, origen: '', material: '', fecha: '', estado: '', alto: '' + alto, largo: '' + largo, ancho: '' + ancho, fotos: [], ver: false, lugar: 'Bodega', st: 'disponible', pub: [], entrada: hace(60 + i * 9), hist: [[hace(60 + i * 9), 'Entró al inventario']]}));
  return {piezas};
}

let DB; try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!DB?.piezas) DB = semilla();
const CFG = () => DB.cfg ||= {precios: true}, COT = () => DB.cot ||= {cliente: '', ids: [], pr: {}, total: true};
const guarda = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { aviso('La memoria del navegador está llena'); } };
const UI = {v: 'inicio', q: '', tipo: '', st: '', lugar: '', costos: true, ficha: null, foto: 0, modal: null, nueva: null, s: null, x: null, lista: false, n: 60, tam: '', uso: ''};
const pz = id => DB.piezas.find(p => p.id === id);
const inv = p => p.costo + p.rest;
const esMP = p => p.tipo === 'Materia prima';
const enCasa = () => DB.piezas.filter(p => p.st !== 'vendida' && !esMP(p));
const enCatalogo = p => p.ver && !esMP(p) && p.st === 'disponible' && p.fotos.length > 0; // lo que ve el cliente
const mayor = p => Math.max(0, ...(p.med ? (p.med.match(/\d+(\.\d+)?/g) || []) : [p.alto, p.largo, p.ancho]).map(Number).filter(n => n > 0));
const TAMS = ['Grande', 'Mediana', 'Chica'];
const tam = p => { const e = TAMS.find(t => new RegExp('\\b' + t.slice(0, -1), 'i').test(p.tags || '')), n = mayor(p); return e || (n ? n >= 150 ? 'Grande' : n >= 70 ? 'Mediana' : 'Chica' : ''); };
const $p = p => p.ve ? $m(p.ve.precio) : p.precio ? $m(p.precio) : esMP(p) ? esc(p.uso || '') : 'Sin precio';
const suma = (a, f) => a.reduce((t, x) => t + f(x), 0);
const plural = (n, a, b) => n.toLocaleString('es-MX') + ' ' + (n === 1 ? a : b);
const tag = p => esMP(p) ? '<span class="tag mp">Materia prima</span>' : `<span class="tag ${p.st}">${ESTADOS[p.st]}</span>`;
const marca = p => p.st !== 'disponible' || esMP(p) ? tag(p) : p.ver ? '' : '<span class="tag mp">Oculta</span>';
const SINFOTO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#F7F7F2"/><g fill="none" stroke="#A9A9A0" stroke-width="4" stroke-linejoin="round"><path d="M62 80h18l8-12h24l8 12h18v52H62z"/><circle cx="100" cy="105" r="15"/></g></svg>');
const foto = (p, i = 0) => esc(p.fotos[i] || p.fotos[0] || SINFOTO);
const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const coincide = (p, q) => { const t = norm([p.sku, p.t, p.tipo, p.origen, p.material, p.fecha, p.lugar, p.tags, p.uso, tam(p), p.ap?.cliente].join(' ')); return norm(q).split(/\s+/).filter(Boolean).every(w => t.includes(w.length > 3 ? w.replace(/s$/, '') : w)); };

/* ---------- pantallas ---------- */
const boton = ([k, t]) => `<button data-a="ir" data-v="${k}" class="${UI.v === k ? 'on' : ''}">${ic(k)}${t}</button>`;
const nav = () => [['inicio', 'Inicio'], ['piezas', 'Piezas'], ['cotizar', 'Cotizar'], ['ventas', 'Ventas'], ['catalogo', 'Catálogo'], ['excel', 'Excel']].map(boton).join('');
const navMovil = () => [['inicio', 'Inicio'], ['piezas', 'Piezas']].map(boton).join('') + `<button class="v" data-a="vender">${ic('vender')}Vender</button>` + boton(['cotizar', 'Cotizar']) + `<button data-a="m" data-v="menu" class="${['ventas', 'catalogo', 'excel'].includes(UI.v) ? 'on' : ''}">${ic('menu')}Más</button>`;
const cabeza = (t, s) => `<div class="top"><div><h1>${t}</h1><p>${s}</p></div><div class="tools">
  <button class="btn li ojo" data-a="costos" aria-label="${UI.costos ? 'Ocultar costos' : 'Mostrar costos'}">${ic(UI.costos ? 'noojo' : 'ojo')}<span>${UI.costos ? 'Ocultar costos' : 'Mostrar costos'}</span></button>
  <button class="btn li" data-a="nueva" aria-label="Nueva pieza">${ic('mas')}<span>Nueva pieza</span></button>
  <button class="btn gr" data-a="vender">${ic('vender')}Vender</button></div></div>`;
const buscador = () => `<div class="bg"><label class="campo-b">${ic('busca')}<input id="bg" type="search" autocomplete="off" placeholder="Busca una pieza: mezquite, Oaxaca, PU-00524…" aria-label="Buscar una pieza"></label><div id="bgr"></div></div>`;
const resultados = (q, accion, l) => { const x = l.filter(p => coincide(p, q)).sort((a, b) => (a.st === 'vendida') - (b.st === 'vendida')); return x.length ? x.slice(0, 5).map(p => `<button class="fila" data-a="${accion}" data-id="${p.id}"><img src="${foto(p)}" alt=""><span><span class="tt">${esc(p.t)}</span><small>${esc(p.sku)} · ${esMP(p) ? 'Materia prima' : p.st === 'disponible' ? esc(p.lugar) : ESTADOS[p.st]}</small></span><span class="r n">${$p(p)}</span></button>`).join('') : '<p class="nada">No encontré ninguna pieza así.</p>'; };
const fila = (p, der, sub) => `<button class="fila" data-a="abre" data-id="${p.id}"><img src="${foto(p)}" alt="" loading="lazy"><span><span class="tt">${esc(p.t)}</span><small>${sub}</small></span><span class="r n">${der}</span></button>`;

function inicio() {
  const c = enCasa(), d = c.filter(p => p.st === 'disponible'), ap = c.filter(p => p.st === 'apartada');
  const mal = DB.piezas.filter(p => p.st === 'vendida' && p.pub.length);
  const mp = DB.piezas.filter(esMP).length, viejas = [...d].sort((a, b) => new Date(a.entrada) - new Date(b.entrada)).slice(0, 4);
  const val = suma(c, p => p.precio);
  return cabeza(plural(d.length, 'pieza disponible', 'piezas disponibles'), `${plural(ap.length, 'apartada', 'apartadas')}, ${c.filter(p => p.st === 'restauracion').length} en restauración${mp ? ` y ${plural(mp, 'pieza', 'piezas')} de materia prima` : ''}`) + buscador() +
  mal.map(p => `<section class="aviso"><div class="ph"><img src="${foto(p)}" alt=""></div><div><h2>${esc(p.sku)} ya se vendió y sigue publicada en ${p.pub.join(' y ')}</h2><p>Quítala de ahí para que nadie más la compre.</p></div><button class="btn w" data-a="quitar" data-id="${p.id}">Ya la quité</button></section>`).join('') +
  `${estadisticas(c, val)}
  <h2>¿Dónde están tus piezas?</h2>
  <section class="lugares">${LUGARES.map(l => { const x = c.filter(p => p.lugar === l); return `<button class="lugar" data-a="lugar" data-v="${l}"><span class="h"><b>${l}</b><span class="n mut">${plural(x.length, 'pieza', 'piezas')}</span></span><span class="tira">${[...x].sort((a, b) => !!b.fotos.length - !!a.fotos.length).slice(0, 4).map(p => `<img src="${foto(p)}" alt="">`).join('')}</span></button>`; }).join('')}</section>
  <div class="dos"><section><h2>Apartadas</h2>${ap.length ? ap.map(p => { const v = Math.ceil((new Date(p.ap.vence) - Date.now()) / DIA); return fila(p, `${$m(p.precio - p.ap.ant)}<small>por cobrar</small>`, `${esc(p.ap.cliente)} · ${v > 0 ? 'vence en ' + plural(v, 'día', 'días') : 'ya venció'}`); }).join('') : '<p class="mut" style="margin-top:10px">No hay piezas apartadas.</p>'}</section>
  <section><h2>Las que llevan más tiempo contigo</h2>${viejas.map(p => fila(p, $m(p.precio), `${esc(p.sku)} · ${dias(p.entrada)} días`)).join('')}</section></div>`;
}

function estadisticas(c, val) {
  const V = DB.piezas.filter(p => p.ve), g = p => p.ve.precio - inv(p), $v = p => p.ve.precio;
  const m = V.filter(p => dias(p.ve.f) < 30), a = V.filter(p => dias(p.ve.f) >= 30 && dias(p.ve.f) < 60), dif = suma(m, $v) - suma(a, $v);
  const h = new Date(), meses = [5, 4, 3, 2, 1, 0].map(k => { const d = new Date(h.getFullYear(), h.getMonth() - k, 1), x = V.filter(p => { const f = new Date(p.ve.f); return f.getMonth() === d.getMonth() && f.getFullYear() === d.getFullYear(); }); return {t: d.toLocaleDateString('es-MX', {month: 'short'}).replace('.', ''), n: x.length, v: suma(x, $v)}; });
  const mx = Math.max(1, ...meses.map(x => x.v));
  const grupo = (k, f) => { const o = {}; V.forEach(p => { o[k(p)] = (o[k(p)] || 0) + f(p); }); return Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, 5); };
  const barras = (l, f) => { const t = Math.max(1, ...l.map(x => x[1])); return l.map(([k, n]) => `<div class="hb"><span>${esc(k)}</span><b class="n">${f(n)}</b><i style="width:${n / t * 100}%"></i></div>`).join(''); };
  return `<section class="cifras">
    <div class="cifra dk"><span>Vendido en 30 días</span><b class="n">${$m(suma(m, $v))}</b><small>${plural(m.length, 'pieza', 'piezas')}. ${dif >= 0 ? $m(dif) + ' más' : $m(-dif) + ' menos'} que los 30 días anteriores</small></div>
    ${UI.costos ? `<div class="cifra"><span>Ganancia en 30 días</span><b class="n">${$m(suma(m, g))}</b><small>Ya sin compra ni restauración</small></div>` : ''}
    <div class="cifra"><span>Tu inventario</span><b class="n">${$m(val)}</b><small>${c.length} piezas a precio de venta</small></div></section>
  <section class="graf"><div class="cifra"><h2>Ventas por mes</h2><div class="mes" role="list">${meses.map(x => `<div role="listitem" tabindex="0" title="${x.t}: ${$m(x.v)}, ${plural(x.n, 'pieza', 'piezas')}"><b class="n">${x.v >= 1000 ? '$' + (x.v / 1000).toLocaleString('es-MX', {maximumFractionDigits: 1}) + ' mil' : $m(x.v)}</b><i style="height:${Math.max(1, x.v / mx * 100)}%"></i><span>${x.t}</span></div>`).join('')}</div></div>
    <div class="cifra"><h2>Lo que más se vende</h2>${barras(grupo(p => p.tipo, () => 1), n => plural(n, 'pieza', 'piezas'))}</div>
    <div class="cifra"><h2>Dónde se vende</h2>${barras(grupo(p => p.ve.canal, $v), $m)}</div></section>`;
}

const EXTRA = {ocultas: ['Ocultas al cliente', p => !p.ver && !esMP(p) && p.st !== 'vendida'], sinfoto: ['Sin foto', p => !p.fotos.length && p.st !== 'vendida'], sinprecio: ['Sin precio', p => !p.precio && !esMP(p) && p.st !== 'vendida']};
function filtradas() {
  return DB.piezas.filter(p => (!UI.tipo || p.tipo === UI.tipo) && (UI.st ? (EXTRA[UI.st]?.[1] || (p => p.st === UI.st && !esMP(p)))(p) : true) && (!UI.tam || tam(p) === UI.tam) && (!UI.uso || p.uso === UI.uso) && (!UI.lugar || (p.lugar === UI.lugar && p.st !== 'vendida')) && coincide(p, UI.q)).sort((a, b) => (a.st === 'vendida') - (b.st === 'vendida'));
}
const vista = l => UI.lista ? `<table class="tabla lis"><thead><tr><th>Pieza</th><th class="oc">Medidas</th><th class="oc">Lugar</th><th class="d">Precio</th><th></th></tr></thead><tbody>${l.map(p => `<tr><td><button class="p" data-a="abre" data-id="${p.id}"><img src="${foto(p)}" alt="" loading="lazy"><span><b>${esc(p.sku)}</b> ${marca(p)}<br><span class="mut">${esc(p.t)}</span></span></button></td><td class="oc">${esc(medCorta(p))}</td><td class="oc">${p.st === 'vendida' ? '' : esc(p.lugar)}</td><td class="d n">${$p(p)}</td><td class="d"><span class="ac">${mas(p)}${p.st === 'vendida' || esMP(p) ? '' : `<button class="btn li ch" data-a="vender" data-id="${p.id}">Vender</button>`}</span></td></tr>`).join('')}</tbody></table>`
  : `<div class="grid">${l.map(p => `<div class="cj">${mas(p)}<button class="pz ${p.st === 'vendida' ? 'vend' : ''}" data-a="abre" data-id="${p.id}"><span class="ph" style="display:block"><img src="${foto(p)}" alt="" loading="lazy">${marca(p)}</span><span class="l"><span>${esc(p.sku)}</span><span class="n">${$p(p)}</span></span><span class="tt">${esc(p.t)}</span></button></div>`).join('')}</div>`;
const cotizable = p => p.st !== 'vendida' && !esMP(p);
const mas = p => { if (!cotizable(p)) return ''; const on = COT().ids.includes(p.id); return `<button class="mas ${on ? 'on' : ''}" data-a="cot" data-id="${p.id}" aria-pressed="${on}" aria-label="${on ? 'Quitar de la cotización' : 'Agregar a la cotización'}" title="${on ? 'Quitar de la cotización' : 'Agregar a la cotización'}">${ic(on ? 'si' : 'mas')}</button>`; };
const barraCot = () => { const n = COT().ids.length; return n && UI.v === 'piezas' ? `<span><b>${plural(n, 'pieza', 'piezas')}</b> para cotizar</span><button class="btn gr" data-a="ir" data-v="cotizar">Cotizar</button>` : ''; };
const rejilla = () => { const l = filtradas(); return l.length ? `<p class="cuantas">${plural(l.length, 'pieza', 'piezas')}</p>${vista(l.slice(0, UI.n))}${l.length > UI.n ? `<button class="btn li todo" id="mas" data-a="mas">Mostrar más</button>` : ''}` : '<p class="nada">No encontré piezas con esa búsqueda.</p>'; };
function usos() { const o = {}; DB.piezas.filter(esMP).forEach(p => { if (p.uso) o[p.uso] = (o[p.uso] || 0) + 1; }); return `<p class="mut" style="margin-bottom:8px">Solo tú la ves. ¿Para qué la buscas?</p><div class="pills"><button data-a="uso" data-v="" class="${UI.uso ? '' : 'on'}">Todo uso</button>${Object.entries(o).map(([k, n]) => `<button data-a="uso" data-v="${esc(k)}" class="${UI.uso === k ? 'on' : ''}">${esc(k)}<small>${n}</small></button>`).join('')}</div>`; }
function piezas() {
  const tipos = [...new Set(DB.piezas.map(p => p.tipo))].sort((a, b) => a.localeCompare(b));
  const op = (v, t, s) => `<option value="${v}" ${s === v ? 'selected' : ''}>${t}</option>`;
  return cabeza('Piezas', `${DB.piezas.length.toLocaleString('es-MX')} en total, cada una con su clave. Toca + para cotizar`) +
  `<div class="busca"><label class="campo-b">${ic('busca')}<input id="q" type="search" placeholder="Busca: mezquite, Oaxaca, PU-00530…" value="${esc(UI.q)}" aria-label="Buscar piezas"></label>
  <select data-f="st" aria-label="Estado">${op('', 'Todo estado', UI.st)}${[...Object.entries(ESTADOS), ...Object.entries(EXTRA).map(([k, x]) => [k, x[0]])].map(([k, t]) => op(k, t, UI.st)).join('')}</select>
  <select data-f="tam" aria-label="Tamaño">${op('', 'Todo tamaño', UI.tam)}${TAMS.map(t => op(t, t, UI.tam)).join('')}</select>
  <select data-f="lugar" aria-label="Lugar">${op('', 'Todo lugar', UI.lugar)}${LUGARES.map(l => op(l, l, UI.lugar)).join('')}</select><div class="modo"><button data-a="modo" data-v="" class="${UI.lista ? '' : 'on'}">Fotos</button><button data-a="modo" data-v="1" class="${UI.lista ? 'on' : ''}">Lista</button></div></div>
  <div class="pills"><button data-a="tipo" data-v="" class="${UI.tipo ? '' : 'on'}">Todas</button>${tipos.map(t => `<button data-a="tipo" data-v="${esc(t)}" class="${UI.tipo === t ? 'on' : ''}">${esc(t)}<small>${DB.piezas.filter(p => p.tipo === t).length}</small></button>`).join('')}</div>${UI.tipo === 'Materia prima' ? usos() : ''}<div id="rej">${rejilla()}</div>`;
}

function ventas() {
  const v = DB.piezas.filter(p => p.ve).sort((a, b) => new Date(b.ve.f) - new Date(a.ve.f));
  const m = v.filter(p => dias(p.ve.f) < 30), g = p => p.ve.precio - inv(p);
  return cabeza('Ventas', 'Lo que vendiste, dónde y cuánto te dejó') + buscador() +
  `<section class="cifras"><div class="cifra dk"><span>Vendido en los últimos 30 días</span><b class="n">${$m(suma(m, p => p.ve.precio))}</b><small>${plural(m.length, 'pieza', 'piezas')}</small></div>
  ${UI.costos ? `<div class="cifra"><span>Ganancia</span><b class="n">${$m(suma(m, g))}</b><small>Ya sin compra ni restauración</small></div>` : ''}
  <div class="cifra"><span>Tardan en venderse</span><b class="n">${v.length ? Math.round(suma(v, p => (new Date(p.ve.f) - new Date(p.entrada)) / DIA) / v.length) : 0} días</b><small>En promedio</small></div></section>
  <table class="tabla"><thead><tr><th>Pieza</th><th class="oc">Fecha</th><th class="oc">Dónde</th><th class="d">Venta</th>${UI.costos ? '<th class="d">Ganancia</th>' : ''}</tr></thead><tbody>${v.map(p => `<tr><td><button class="p" data-a="abre" data-id="${p.id}"><img src="${foto(p)}" alt=""><span><b>${esc(p.sku)}</b><br><span class="mut">${esc(p.t.length > 58 ? p.t.slice(0, 56) + '…' : p.t)}</span></span></button></td><td class="oc">${fecha(p.ve.f)}</td><td class="oc">${esc(p.ve.canal)}</td><td class="d n">${$m(p.ve.precio)}</td>${UI.costos ? `<td class="d n">${$m(g(p))}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}

/* ---------- Excel: todo se lee en el navegador, el archivo no se sube ---------- */
const COLS = [['ver', 'Publicar', /public|catalogo|mostrar/], ['uso', 'Uso', /^uso|destino|materia prima/], ['tags', 'Etiquetas', /etiquet|hashtag|^tags?\b/], ['med', 'Medidas', /medida|dimension/], ['sku', 'Clave', /^(clave|codigo|sku|folio|id|no\.?|num(ero)?)\b/], ['costo', 'Compra', /cost|compra|inver/], ['rest', 'Restauración', /restaur|repara/], ['precio', 'Precio', /precio|venta|pvp|importe/], ['t', 'Nombre', /nombre|descrip|pieza|articulo|producto|concepto|titulo/], ['tipo', 'Tipo', /tipo|categ|familia/], ['lugar', 'Lugar', /lugar|ubica|bodega|donde/], ['origen', 'Origen', /origen|proced/], ['material', 'Material', /material|madera/], ['fecha', 'Época', /epoca|siglo|antig/], ['alto', 'Alto', /^alt/], ['largo', 'Largo', /larg|long/], ['ancho', 'Ancho', /anch|fondo/], ['st', 'Estado', /estado|estatus|status|situac/]];
let libX; const conXLSX = () => libX ||= new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'xlsx.full.min.js'; e.onload = ok; e.onerror = () => { libX = null; no(new Error('sin lector')); }; document.head.append(e); });
const numero = v => typeof v === 'number' ? Math.max(0, v) : Math.max(0, parseFloat(String(v ?? '').replace(/[^\d.]/g, '')) || 0);
const pega = f => COLS.filter(([, , re]) => f.some(c => re.test(norm(c)))).length;
function preparaExcel(hojas, nombre) { // hojas: [[nombre, filas]]; se juntan todas las que tengan columnas reconocibles
  const cab = [], donde = {}, filas = [], usadas = [];
  for (const [hoja, crudo] of hojas) {
    const f = crudo.map(x => Array.from(x, c => c ?? '')).filter(x => x.some(c => String(c).trim() !== '')); if (!f.length) continue;
    let h = 0; f.slice(0, 15).forEach((x, i) => { if (pega(x) > pega(f[h])) h = i; });
    if (pega(f[h]) < 2) continue;
    const vistos = {}, idx = f[h].map((c, i) => { const t = String(c).trim() || 'Columna ' + (i + 1); let k = norm(t); vistos[k] = (vistos[k] || 0) + 1; if (vistos[k] > 1) k += ' ' + vistos[k]; if (!(k in donde)) { donde[k] = cab.length; cab.push(t); } return donde[k]; });
    for (const x of f.slice(h + 1)) { const o = []; x.forEach((c, i) => { if (i in idx) o[idx[i]] = c; }); o.hoja = hoja; o.trae = idx; filas.push(o); }
    usadas.push(hoja);
  }
  if (!filas.length) return aviso('No reconocí las columnas de ese archivo');
  const mapa = {}, uso = new Set();
  for (const [k, , re] of COLS) { const i = cab.findIndex((c, i) => !uso.has(i) && re.test(norm(c))); mapa[k] = i; if (i >= 0) uso.add(i); }
  UI.x = {nombre, cab, mapa, filas: filas.slice(0, 5000), hojas: usadas, n: 25}; pinta(); scrollTo(0, 0);
}
async function leeExcel(a) {
  try { await conXLSX(); const w = XLSX.read(await a.arrayBuffer()); preparaExcel(w.SheetNames.map(n => [n, XLSX.utils.sheet_to_json(w.Sheets[n], {header: 1, blankrows: false})]), a.name); }
  catch (e) { aviso('No pude abrir ese archivo'); }
}
function ejemplo() { // 1,500 renglones inventados, todos dicen "ejemplo"
  let k = 5; const r = n => (k = (k * 16807) % 2147483647) % n, de = l => l[r(l.length)];
  const Q = [['Puerta', ['mezquite', 'pino', 'sabino'], 7000, 20000], ['Ventana', ['mezquite', 'pino'], 3000, 7000], ['Baúl', ['cedro', 'pino', 'sabino'], 5000, 9000], ['Mesa', ['cedro', 'mezquite', 'sabino'], 4000, 18000], ['Banco', ['pino', 'mezquite'], 2500, 6000], ['Batea', ['mezquite', 'sabino'], 2000, 5000], ['Barro', ['barro'], 1500, 8000], ['Vidrio', ['vidrio soplado'], 1200, 6000], ['Mortero', ['mezquite'], 6000, 11000], ['Cantera', ['cantera'], 3500, 9000], ['Materia prima', ['mezquite', 'pino', 'sabino'], 0, 1]], G = [[150, 260], [70, 150], [40, 90], [70, 200], [40, 180], [30, 90], [30, 110], [25, 60], [50, 110], [30, 95], [60, 270]];
  const N = {Barro: 'Cántaro', Vidrio: 'Damajuana', Cantera: 'Pila', 'Materia prima': 'Tablón'}, O = ['Jalisco', 'Zacatecas', 'Michoacán', 'Oaxaca', 'Yucatán', 'Puebla', 'Hidalgo', 'San Luis Potosí'], E = ['Mediados del siglo XIX', 'Finales del siglo XIX', 'Principios del siglo XX', 'Mediados del siglo XX'];
  return [['Código', 'Descripción', 'Tipo', 'Material', 'Origen', 'Época', 'Costo', 'Restauración', 'Precio venta', 'Ubicación', 'Alto', 'Largo', 'Ancho', 'Etiquetas', 'Uso', 'Publicar', 'Peso volumétrico'], ...Array.from({length: 1500}, (_, i) => { const [t, m, a, b] = Q[i % Q.length], mat = de(m), o = de(O), p = b > 1 ? Math.round((a + r(b - a)) / 100) * 100 : 0, j = i % Q.length, x = G[j][0] + r(G[j][1] - G[j][0]), y = Math.round(x * (.3 + r(20) / 100)), z = 4 + r(40), mp = j === 10; return ['EJ-' + String(i + 1).padStart(5, '0'), `${N[t] || t} de ${mat}, ${o} (ejemplo)`, t, mat, o, de(E), mp ? 200 + r(20) * 50 : Math.round(p * (.35 + r(18) / 100) / 50) * 50, mp || r(3) ? 0 : 300 + r(8) * 50, p || '', mp || r(3) ? 'Bodega' : 'Galería', x, y, z, mp ? 'tabla' : `${t.toLowerCase()} ${x >= 150 ? 'grande' : x >= 70 ? 'mediana' : 'chica'}`, mp ? de(['Banca', 'Cubierta', 'Silla', 'Repisa']) : '', mp || !r(8) ? 0 : 1, Math.round(x * y * z / 500) / 10]; })];
}
const sing = t => norm(t).replace(/(?<=l)es$|s$/, '');
const TIPO1 = {}; Object.keys(CLAVES).forEach(k => TIPO1[sing(k)] = k);
const CAMPOS = ['t', 'precio', 'costo', 'rest', 'origen', 'material', 'fecha', 'alto', 'largo', 'ancho', 'med', 'tags', 'uso'];
function deExcel() { // nuevas, y las que ya estaban pero cambiaron en el Excel
  const {mapa: m, filas, cab, hojas} = UI.x, d = (f, k) => m[k] >= 0 ? f[m[k]] : '', txt = (f, k) => String(d(f, k) ?? '').trim();
  const ya = new Map(DB.piezas.map(p => [norm(p.sku), p])), vistas = new Set(), nuevas = [], cambian = []; let iguales = 0, repetidas = 0;
  const usadas = new Set(Object.values(m).filter(i => i >= 0)), otras = cab.map((c, i) => [c, i]).filter(([, i]) => !usadas.has(i));
  for (const f of filas) {
    const t = txt(f, 't'), sku = txt(f, 'sku'); if (!t && !sku) continue;
    if (sku) { if (vistas.has(norm(sku))) { repetidas++; continue; } vistas.add(norm(sku)); }
    const dice = txt(f, 'tipo'), pre = sku.split('-')[0].toUpperCase(), todo = norm([dice, txt(f, 'st'), txt(f, 'tags'), f.hoja].join(' ')), prim = norm(t).split(/\s+/)[0] || '-';
    const tipo = /materia prima/.test(todo) || (m.uso >= 0 && txt(f, 'uso') && /materia/.test(norm(cab[m.uso]))) ? 'Materia prima' : dice ? TIPO1[sing(dice)] || dice[0].toUpperCase() + dice.slice(1) : TIPO1[sing(prim)] || (hojas.length > 1 ? TIPO1[sing(f.hoja)] || f.hoja : Object.keys(CLAVES).find(k => CLAVES[k] === pre) || 'Piezas únicas');
    const lu = norm(txt(f, 'lugar')), e = norm(txt(f, 'st')), lugar = LUGARES.find(l => lu.startsWith(norm(l).slice(0, 5))) || 'Bodega';
    const otros = otras.map(([c, i]) => [c, String(f[i] ?? '').trim()]).filter(x => x[1]);
    const p = {sku, tipo, t: t || sku, precio: numero(d(f, 'precio')), costo: numero(d(f, 'costo')), rest: numero(d(f, 'rest')), origen: txt(f, 'origen'), material: txt(f, 'material'), fecha: txt(f, 'fecha'), estado: '', alto: txt(f, 'alto'), largo: txt(f, 'largo'), ancho: txt(f, 'ancho'), med: txt(f, 'med'), tags: txt(f, 'tags'), uso: txt(f, 'uso'), otros, lugar, ver: tipo !== 'Materia prima' && (m.ver >= 0 && f.trae.includes(m.ver) ? /^(1|si|s|x|true|verdadero|publicad)/.test(norm(d(f, 'ver'))) : true), st: /vendid/.test(e) ? 'vendida' : lugar === 'Restauración' || /restaur/.test(e) ? 'restauracion' : 'disponible'};
    const v = sku && ya.get(norm(sku)); if (!v) { nuevas.push(p); continue; }
    const c = {}; if (v.st !== 'vendida') { for (const k of CAMPOS) if (m[k] >= 0 && txt(f, k) !== '' && String(p[k]) !== String(v[k] ?? '')) c[k] = p[k]; if (m.ver >= 0 && !esMP(v) && txt(f, 'ver') !== '' && p.ver !== v.ver) c.ver = p.ver; }
    Object.keys(c).length ? cambian.push([v.id, c]) : iguales++;
  }
  return {nuevas, cambian, iguales, repetidas};
}
function excel() {
  const x = UI.x, c = cabeza('Excel', 'Trae tu lista como la tienes hoy, o llévatela cuando quieras');
  if (!x) return c + `<section class="xl"><div class="sube ancha"><span>Suelta aquí tu Excel<small>o toca para buscarlo. No sale de este dispositivo.</small></span><input id="x-f" type="file" accept=".xlsx,.xls,.csv" aria-label="Tu archivo de Excel"></div>
    <div class="xd"><div><h2>¿No lo tienes a la mano?</h2><p class="mut">Prueba con una lista inventada de 1,500 piezas.</p><button class="btn li" data-a="x-ej">Usar el ejemplo</button></div><div><h2>Trae tus fotos</h2><p class="mut">Escoge varias. Cada una se acomoda en su pieza si el archivo lleva la clave: PU-00524.jpg.</p><label class="btn li arch">Escoger fotos<input id="x-fotos" type="file" accept="image/*" multiple></label></div><div><h2>Llévate tu información</h2><p class="mut">Un Excel con tu inventario y tus ventas.</p><button class="btn" data-a="x-baja">Descargar en Excel</button></div></div></section>`;
  const {nuevas, cambian, iguales, repetidas} = deExcel(), n = nuevas.length, k = cambian.length, op = (i, s) => `<option value="${i}" ${i === s ? 'selected' : ''}>${i < 0 ? 'No viene' : esc(x.cab[i])}</option>`;
  const mp = nuevas.filter(esMP).length, sp = nuevas.filter(p => !p.precio && !esMP(p)).length, oc = nuevas.filter(p => !p.ver && !esMP(p)).length;
  const ver = n ? nuevas : cambian.map(([id, c]) => ({...pz(id), ...c})), cols = [['tipo', 'Tipo'], ['m', 'Medidas'], ['tags', 'Etiquetas'], ['uso', 'Uso'], ['material', 'Material'], ['origen', 'Origen'], ['fecha', 'Época'], ['lugar', 'Lugar']].map(([k, t]) => [k === 'm' ? medCorta : p => p[k] || '', t]).filter(([f]) => ver.some(p => f(p)));
  const dinero = [['precio', 'Precio'], ['costo', 'Compra'], ['rest', 'Restauración']].filter(([k]) => (UI.costos || k === 'precio') && ver.some(p => p[k]));
  const cifra = (v, t) => v ? `<li><b class="n">${v.toLocaleString('es-MX')}</b> ${t}</li>` : '';
  return c + `<h2 class="xt">${n ? plural(n, 'pieza nueva', 'piezas nuevas') : 'No hay piezas nuevas'}${k ? ` y ${k.toLocaleString('es-MX')} con cambios` : ''}</h2><p class="mut">De ${esc(x.nombre)}${x.hojas.length > 1 ? `, juntando ${x.hojas.length} hojas: ${esc(x.hojas.join(', '))}` : ''}</p>
  <ul class="xc">${cifra(n - mp - oc, 'para el catálogo')}${cifra(oc, 'ocultas al cliente')}${cifra(mp, 'de materia prima')}${cifra(sp, 'sin precio')}${cifra(iguales, 'ya estaban igual')}${cifra(repetidas, 'con clave repetida, se omiten')}</ul>
  <div class="pies xp"><button class="btn gr" data-a="x-si" ${n || k ? '' : 'disabled'}>${n ? `Traer ${plural(n, 'pieza', 'piezas')}` : `Actualizar ${plural(k, 'pieza', 'piezas')}`}</button><button class="btn li" data-a="x-no">Cancelar</button></div>
  <details class="xm" ${x.abre ? 'open' : ''}><summary>Cambiar de qué columna sale cada dato</summary><div class="mapa">${COLS.filter(([k]) => x.mapa[k] >= 0 || ['sku', 't', 'precio', 'costo', 'lugar', 'ver'].includes(k)).map(([k, t]) => `<div class="campo"><label for="x-${k}">${t}</label><select id="x-${k}" data-x="${k}">${[-1, ...x.cab.keys()].map(i => op(i, x.mapa[k])).join('')}</select></div>`).join('')}</div></details>
  ${ver.length ? `<div class="hojax" tabindex="0" role="region" aria-label="Vista previa de tu Excel"><table><thead><tr><th>Clave</th><th>Nombre</th>${dinero.map(([, t]) => `<th class="d">${t}</th>`).join('')}${cols.map(([, t]) => `<th>${t}</th>`).join('')}</tr></thead><tbody>${ver.slice(0, x.n).map(p => `<tr><td><b>${esc(p.sku) || 'Automática'}</b></td><td class="nom">${esc(p.t)}</td>${dinero.map(([k]) => `<td class="d n">${p[k] ? $m(p[k]) : k === 'precio' && !esMP(p) ? '<span class="falt">Falta</span>' : ''}</td>`).join('')}${cols.map(([f]) => `<td>${esc(f(p))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${ver.length > x.n ? `<button class="btn li todo" data-a="x-mas">Ver más (${(ver.length - x.n).toLocaleString('es-MX')})</button>` : ''}` : ''}`;
}

/* ---------- ficha ---------- */
const medCorta = p => p.med || (p.alto || p.largo || p.ancho ? [p.alto, p.largo, p.ancho].filter(Boolean).join(' × ') + ' cm' : '');
const medidas = p => p.med || [['alto', p.alto], ['largo', p.largo], ['ancho', p.ancho]].filter(x => x[1]).map(x => `${x[1]} cm ${x[0]}`).join(' · ');
const internos = p => { const v = p.alto * p.largo * p.ancho / 5000; return [['Etiquetas', p.tags], ['Uso', p.uso], ...(p.otros || []), ...(v > 0 && !(p.otros || []).some(o => /volum/i.test(o[0])) ? [['Peso volum.', v.toLocaleString('es-MX', {maximumFractionDigits: 1}) + ' kg (÷ 5,000)']] : [])].filter(x => x[1]); };
const datos = (p, vacios) => [['Origen', p.origen], ['Época', p.fecha], ['Material', p.material], ['Conservación', p.estado], ['Medidas', medidas(p)], ...(vacios ? internos(p) : [])].filter(x => x[1] || vacios).map(([a, b]) => `<dt>${esc(a)}</dt><dd class="${b ? '' : 'vacio'}">${esc(b) || 'Sin capturar'}</dd>`).join('');
function ficha(p) {
  const v = p.st === 'vendida';
  return `<div class="velo" data-a="cerrar-f"><article class="ficha" role="dialog" aria-label="${esc(p.sku)}">
  <div class="izq">${p.fotos.length ? `<img src="${foto(p, UI.foto)}" alt="${esc(p.t)}">` : `<div class="sube"><span>Agregar foto</span><input id="f-f" type="file" accept="image/*" aria-label="Foto de la pieza"></div>`}${p.fotos.length > 1 ? `<div class="minis">${p.fotos.map((f, i) => `<button data-a="foto" data-v="${i}" class="${i === UI.foto ? 'on' : ''}" aria-label="Foto ${i + 1}"><img src="${esc(f)}" alt=""></button>`).join('')}</div>` : ''}</div>
  <div class="der"><div class="cab"><span class="c">${esc(p.sku)} ${tag(p)}</span><button class="cerrar x" data-a="cerrar-f" aria-label="Cerrar">${ic('x')}</button></div>
  <h2>${esc(p.t)}</h2><div class="precio n">${esMP(p) ? (p.uso ? 'Para ' + esc(p.uso.toLowerCase()) : 'Sin uso todavía') : $p(p)}</div>
  ${p.ap ? `<div class="res"><span>${esc(p.ap.cliente)} dejó ${$m(p.ap.ant)}</span><strong class="n">Faltan ${$m(p.precio - p.ap.ant)}</strong></div>` : ''}
  <div class="acc">${v ? (p.antes ? '<button class="btn li" data-a="deshacer" style="grid-column:1/-1">Deshacer venta</button>' : '') : esMP(p) ? '<button class="btn gr" data-a="m" data-v="lista">Ya está terminada</button>' : `<button class="btn gr" data-a="vender" data-id="${p.id}">Vender</button>${p.st === 'apartada' ? '<button class="btn li" data-a="liberar">Quitar apartado</button>' : '<button class="btn" data-a="m" data-v="apartar">Apartar</button>'}`}
  ${cotizable(p) ? `<button class="btn li" data-a="cot" data-id="${p.id}">${COT().ids.includes(p.id) ? 'Quitar de cotización' : 'Agregar a cotización'}</button>` : ''}${esMP(p) ? '' : '<button class="btn li" data-a="m" data-v="cliente">Ficha para cliente</button>'}<button class="btn li" data-a="m" data-v="editar">Editar datos</button><button class="btn li" data-a="m" data-v="etiqueta">Etiqueta con QR</button></div>
  ${UI.costos ? `<div class="costos n"><div><span>Compra</span><b>${$m(p.costo)}</b></div><div><span>Restauración</span><b>${$m(p.rest)}</b></div><div class="g"><span>Ganancia</span><b>${p.ve || p.precio ? $m((p.ve?.precio ?? p.precio) - inv(p)) : '–'}</b></div></div>` : ''}
  <dl class="dat">${datos(p, true)}</dl>
  ${v ? '' : esMP(p) ? '<h3>¿La ven tus clientes?</h3><p class="mut">No. La materia prima solo la ves tú. Cuando esté terminada pasa al catálogo.</p>' : `<h3>¿La ven tus clientes?</h3><div class="pub"><button data-a="ver" data-v="1" class="${p.ver ? 'on' : ''}">Sí, en el catálogo</button><button data-a="ver" data-v="" class="${p.ver ? '' : 'on'}">No, solo yo</button></div>${p.ver && !enCatalogo(p) ? `<p class="mut" style="margin-top:8px">${p.fotos.length ? 'Sale en el catálogo cuando esté disponible.' : 'Sale en el catálogo cuando tenga foto.'}</p>` : ''}`}
  ${v ? '' : `<h3>¿Dónde está?</h3><div class="pub">${LUGARES.map(l => `<button data-a="mover" data-v="${l}" class="${p.lugar === l ? 'on' : ''}">${l}</button>`).join('')}</div>`}
  ${esMP(p) ? '' : `<h3>${v && p.pub.length ? 'Sigue publicada aquí, falta quitarla' : 'Publicada en'}</h3><div class="pub ${v ? 'mal' : ''}">${CANALES.map(l => `<button data-a="pub" data-v="${l}" class="${p.pub.includes(l) ? 'on' : ''}">${l}</button>`).join('')}</div>`}
  <h3>Historia de la pieza</h3><ul class="hist">${p.hist.map(([f, t]) => `<li><span>${fecha(f)}</span>${esc(t)}</li>`).join('')}</ul></div></article></div>`;
}

/* ---------- ventanas ---------- */
function qr(p) {
  const url = /^http/.test(location.protocol) ? location.origin + location.pathname + '?pieza=' + encodeURIComponent(p.sku) : p.sku;
  const q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({scalable: true, margin: 0});
}
const etiqueta = p => `<div class="etq">${qr(p)}<div><img class="logo" src="logo.png" alt="Casa Granada"><b>${esc(p.sku)}</b><div class="mut">${esc(p.tipo)}${p.fecha ? '<br>' + esc(p.fecha) : ''}</div></div></div>`;
const hoja = p => `<div class="hoja"><div class="hh"><img src="logo.png" alt="Casa Granada"><b>${esc(p.sku)}</b></div><div class="cu"><img src="${foto(p)}" alt=""><div><h2>${esc(p.t)}</h2><div class="precio n">${$m(p.precio)}</div><dl class="dat">${datos(p)}</dl></div></div></div>`;
const cierra = `<button class="cerrar" data-a="cerrar-m" aria-label="Cerrar">${ic('x')}</button>`;
const inp = (id, l, x = '') => `<div class="campo"><label for="${id}">${l}</label><input id="${id}" ${x}></div>`;
const num = 'type="number" inputmode="decimal" min="0"';
const pil = (k, l, on) => `<div class="pub">${l.map(x => `<button data-a="s" data-k="${k}" data-v="${x}" class="${x === on ? 'on' : ''}">${x}</button>`).join('')}</div>`;
const porVender = () => enCasa().sort((a, b) => (b.st === 'apartada') - (a.st === 'apartada'));
function ventana() {
  const s = UI.s, p = s.id != null && pz(s.id);
  if (!p) return `<div class="cab"><h2>¿Qué se vendió?</h2>${cierra}</div><label class="campo-b">${ic('busca')}<input id="vq" type="search" autocomplete="off" placeholder="Nombre o clave" aria-label="Buscar la pieza que se vendió"></label><div id="vqr">${resultados('', 'elige', porVender())}</div>`;
  const cual = `<div class="cual"><img src="${foto(p)}" alt=""><div><b>${esc(p.sku)}</b><span class="mut">${esc(p.t)}</span></div>`;
  if (s.ok) return `<div class="cab"><h2>Venta guardada</h2>${cierra}</div>${cual}</div><div class="res"><span>${$m(p.ve.precio)} · ${esc(p.ve.canal)}</span>${UI.costos ? `<b class="n">+${$m(p.ve.precio - inv(p))}</b>` : ''}</div>
    ${p.pub.length ? `<div class="falta"><span>Falta quitarla de ${p.pub.join(' y ')}</span><button class="btn w" data-a="quitar" data-id="${p.id}">Ya la quité</button></div>` : ''}
    <div class="pies"><button class="btn li" data-a="nota">Nota por WhatsApp</button><button class="btn gr" data-a="vender">Vender otra</button></div><button class="lig" data-a="deshacer">Me equivoqué, deshacer venta</button>`;
  const falta = p.ap ? s.precio - p.ap.ant : 0;
  return `<div class="cab"><h2>Vender</h2>${cierra}</div>${cual}<button class="lig" data-a="cambia">Cambiar</button></div>
    ${p.ap ? `<p class="sub">Apartada por ${esc(p.ap.cliente)}, con anticipo de ${$m(p.ap.ant)}.</p>` : ''}
    <div class="campo"><label for="v-p">Precio final</label><input id="v-p" class="grande n" ${num} value="${s.precio}"></div>
    <div class="pub ds">${[[0, 'Precio de lista'], [5, '−5%'], [10, '−10%']].map(([d, t]) => `<button data-a="desc" data-v="${d}" class="${s.precio === Math.round(p.precio * (1 - d / 100)) ? 'on' : ''}">${t}</button>`).join('')}</div>
    <h3>¿Dónde se vendió?</h3>${pil('canal', DONDE, s.canal)}<h3>¿Cómo pagó?</h3>${pil('pago', PAGOS, s.pago)}
    <button class="btn gr todo" data-a="ok-vender">Confirmar venta</button>
    <p class="sub cen" id="v-g">${textoVenta(p, s.precio)}</p>`;
}
const textoVenta = (p, pr) => [p.ap && `Falta cobrar ${$m(Math.max(0, pr - p.ap.ant))}`, UI.costos && `Te deja ${$m(pr - inv(p))}`].filter(Boolean).join(' · ');
const EDIT = [[['t', 'Nombre']], [['precio', 'Precio', 1], ['costo', 'Compra', 1], ['rest', 'Restauración', 1]], [['alto', 'Alto (cm)', 1], ['largo', 'Largo (cm)', 1], ['ancho', 'Ancho (cm)', 1]], [['origen', 'Origen'], ['material', 'Material']], [['fecha', 'Época'], ['estado', 'Conservación']], [['tags', 'Etiquetas'], ['uso', 'Uso']]];
const LUSOS = () => `<datalist id="usos">${[...new Set(DB.piezas.map(p => p.uso).filter(Boolean))].map(u => `<option value="${esc(u)}">`).join('')}</datalist>`;
function modal() {
  const p = pz(UI.ficha), M = {
    vender: () => ventana(),
    apartar: () => `<div class="cab"><h2>Apartar ${esc(p.sku)}</h2>${cierra}</div>${inp('a-c', 'Cliente', 'placeholder="Nombre"')}<div class="g2">${inp('a-a', 'Anticipo', num + ` value="${Math.round(p.precio * .3 / 50) * 50}"`)}${inp('a-d', 'Días para liquidar', num + ' value="15"')}</div><div class="pies"><button class="btn gr" data-a="ok-apartar">Apartar pieza</button></div>`,
    etiqueta: () => `<div class="cab"><h2>Etiqueta</h2>${cierra}</div><p class="sub">Se pega en la pieza. Al escanearla con el celular se abre su ficha, sin costos.</p>${etiqueta(p)}<div class="pies"><button class="btn gr" data-a="imprime" data-v="etiqueta">Imprimir</button></div>`,
    cliente: () => `<div class="cab"><h2>Ficha para cliente</h2>${cierra}</div><p class="sub">Sin costos ni datos internos.</p>${hoja(p)}<div class="pies"><button class="btn li" data-a="wa">Mandar por WhatsApp</button><button class="btn gr" data-a="imprime" data-v="cliente">Guardar en PDF</button></div>`,
    menu: () => `<div class="cab"><h2>Más</h2>${cierra}</div><div class="menu">${[['ventas', 'Ventas'], ['catalogo', 'Catálogo para clientes'], ['excel', 'Excel y fotos']].map(([k, t]) => `<button data-a="ir" data-v="${k}">${ic(k)}${t}</button>`).join('')}</div>`,
    editar: () => `<div class="cab"><h2>Editar ${esc(p.sku)}</h2>${cierra}</div>${EDIT.map(g => `<div class="g${g.length}">${g.map(([k, l, n]) => inp('e-' + k, l, `value="${esc(p[k] || '')}" ${n ? num : k === 'uso' ? 'list="usos"' : ''}`)).join('')}</div>`).join('')}${LUSOS()}<div class="pies"><button class="btn gr" data-a="ok-editar">Guardar cambios</button></div>`,
    lista: () => `<div class="cab"><h2>Ya está terminada</h2>${cierra}</div><p class="sub">Pasa al inventario y al catálogo con la misma clave.</p>${inp('l-t', 'Nombre', `value="${esc(p.t)}"`)}<div class="g2"><div class="campo"><label for="l-k">Tipo</label><select id="l-k">${Object.keys(CLAVES).filter(k => k !== 'Materia prima').map(k => `<option ${norm(k).startsWith(norm(p.uso || '-').slice(0, 4)) ? 'selected' : ''}>${k}</option>`).join('')}</select></div>${inp('l-p', 'Precio', num)}</div><div class="pies"><button class="btn gr" data-a="ok-lista">Guardar</button></div>`,
    nueva: () => { const t = Object.keys(CLAVES); return `<div class="cab"><h2>Nueva pieza</h2>${cierra}</div><div class="nueva"><div><div class="sube" id="sube"><span>Tomar o subir foto</span><input id="n-f" type="file" accept="image/*" aria-label="Foto de la pieza"></div><div class="clave"><span>Clave</span><b id="n-k">${clave(t[0])}</b></div></div>
      <div><div class="g2"><div class="campo"><label for="n-t">Tipo</label><select id="n-t">${t.map(x => `<option>${x}</option>`).join('')}</select></div><div class="campo"><label for="n-l">Lugar</label><select id="n-l">${LUGARES.map(x => `<option>${x}</option>`).join('')}</select></div></div>
      ${inp('n-n', 'Nombre', 'placeholder="Puerta de mezquite, siglo XIX"')}<div class="g2">${inp('n-o', 'Origen', 'placeholder="Ojuelos, Jalisco"')}${inp('n-m', 'Material', 'placeholder="Madera de mezquite"')}</div>
      <div class="g3">${inp('n-1', 'Alto (cm)', num)}${inp('n-2', 'Largo (cm)', num)}${inp('n-3', 'Ancho (cm)', num)}</div><div class="g3">${inp('n-c', 'Compra', num)}${inp('n-r', 'Restauración', num)}${inp('n-p', 'Precio', num)}</div>
      <div class="g2" id="n-mp" hidden>${inp('n-u', '¿Para qué la vas a usar?', 'placeholder="Banca" list="usos"')}${LUSOS()}</div>
      <p class="mut" style="margin-bottom:10px">Con la foto basta para registrarla. Lo demás lo completas después.</p><div class="pies"><button class="btn li" data-a="ok-nueva" data-v="otra">Guardar y agregar otra</button><button class="btn gr" data-a="ok-nueva">Guardar pieza</button></div></div></div>`; }
  };
  return `<div class="velo c" data-a="cerrar-m"><div class="modal ${['nueva', 'cliente', 'editar'].includes(UI.modal) ? 'an' : ''}" role="dialog" aria-modal="true">${M[UI.modal]()}</div></div>`;
}
function clave(tipo) {
  const c = CLAVES[tipo] || norm(tipo).replace(/[^a-z]/g, '').slice(0, 3).toUpperCase() || 'OK', n = Math.max(500, ...DB.piezas.filter(p => p.sku.split('-')[0] === c).map(p => +p.sku.split('-')[1] || 0));
  return `${c}-${String(n + 1).padStart(5, '0')}`;
}

/* ---------- pintar y acciones ---------- */
function pinta() {
  if (vencio()) return fin();
  if (CLI) return pintaCat();
  $('#root').innerHTML = `<div class="app"><nav class="side" aria-label="Menú"><img src="mono.png" alt="Casa Granada">${nav()}<span class="sp"></span></nav><main>${{inicio, piezas, cotizar, ventas, catalogo, excel}[UI.v]()}
  <footer class="pie"><span>Demo hecho por Vonoa, disponible hasta el 6 de enero de 2027. Claves, fotos y precios de tu catálogo de 2024. Materia prima, etiquetas, costos, lugares, clientes y ventas son de ejemplo.</span><button data-a="reinicia">Reiniciar demo</button></footer></main></div>
  <div class="bcot" id="bcot">${barraCot()}</div><nav class="bnav" aria-label="Menú">${navMovil()}</nav>`;
  capa(); vigila();
}
function capa(mantener) {
  const y = mantener ? $('.ficha')?.scrollTop : 0;
  $('#capa').className = mantener ? 'quieto' : '';
  $('#capa').innerHTML = (UI.ficha != null ? ficha(pz(UI.ficha)) : '') + (UI.modal ? modal() : '');
  if (y) $('.ficha').scrollTop = y;
  document.body.style.overflow = UI.ficha != null || UI.modal ? 'hidden' : '';
}
let ojo; function vigila() { ojo?.disconnect(); const b = $('#mas'); if (b) { ojo = new IntersectionObserver(x => { if (x[0].isIntersecting) A.mas(); }, {rootMargin: '400px'}); ojo.observe(b); } }
let tt; function aviso(t) { document.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.append(d); clearTimeout(tt); tt = setTimeout(() => d.remove(), 2800); }
const log = (p, t) => p.hist.unshift([new Date().toISOString(), t]);
const val = id => $('#' + id).value.trim(), nval = id => Math.max(0, parseFloat($('#' + id).value) || 0);
const sigue = () => { guarda(); const m = UI.modal; pinta(); UI.modal = m; capa(true); };
const listo = t => { guarda(); UI.modal = null; const y = scrollY, f = $('.ficha')?.scrollTop; pinta(); scrollTo(0, y); capa(true); if (f && $('.ficha')) $('.ficha').scrollTop = f; if (t) aviso(t); };

const A = {
  ir(v) { Object.assign(UI, {v, n: 60, q: '', tipo: '', st: '', lugar: '', tam: '', uso: '', ficha: null, modal: null}); pinta(); scrollTo(0, 0); },
  todas() { const q = $('#bg').value; Object.assign(UI, {v: 'piezas', n: 60, q, tipo: '', st: '', lugar: '', tam: '', uso: ''}); pinta(); scrollTo(0, 0); },
  costos() { UI.costos = !UI.costos; pinta(); },
  modo(v) { UI.lista = !!v; UI.n = 60; pinta(); },
  mas() { UI.n += 60; $('#rej').innerHTML = rejilla(); vigila(); },
  tipo(v) { UI.tipo = v; UI.uso = ''; UI.n = 60; pinta(); },
  uso(v) { UI.uso = v; UI.n = 60; pinta(); },
  lugar(v) { Object.assign(UI, {v: 'piezas', n: 60, lugar: v, tipo: '', st: '', q: '', tam: '', uso: ''}); pinta(); scrollTo(0, 0); },
  abre(v, id) { UI.ficha = id; UI.foto = 0; capa(); },
  foto(v) { UI.foto = +v; capa(true); },
  'cerrar-f'() { UI.ficha = null; if (location.hash) history.replaceState(null, '', location.pathname + location.search); capa(); },
  'cerrar-m'() { UI.modal = null; UI.nueva = null; UI.s = null; capa(true); },
  m(v) { UI.modal = v; capa(true); },
  nueva() { UI.modal = 'nueva'; UI.nueva = null; capa(); },
  quitar(v, id) { const p = pz(id); log(p, 'Se quitó de ' + p.pub.join(' y ')); p.pub = []; if (UI.modal === 'vender') return sigue(); listo('Listo, ya no aparece como pendiente'); },
  mover(v) { const p = pz(UI.ficha); if (p.lugar === v) return; p.lugar = v; if (v === 'Restauración' && p.st === 'disponible') p.st = 'restauracion'; else if (v !== 'Restauración' && p.st === 'restauracion') p.st = 'disponible'; log(p, 'Se movió a ' + v); listo(`${p.sku} ahora está en ${v}`); },
  pub(v) { const p = pz(UI.ficha); if (p.pub.includes(v)) { p.pub = p.pub.filter(x => x !== v); log(p, 'Se quitó de ' + v); } else if (p.st === 'vendida') return aviso('Esta pieza ya se vendió'); else { p.pub.push(v); log(p, 'Se publicó en ' + v); } listo(); },
  ver(v) { const p = pz(UI.ficha); if (p.ver === !!v) return; p.ver = !!v; log(p, v ? 'Se puso en el catálogo' : 'Se ocultó del catálogo'); listo(v ? 'Tus clientes ya la pueden ver' : 'Ya solo la ves tú'); },
  cot(v, id) { const c = COT(), on = c.ids.includes(id); c.ids = on ? c.ids.filter(x => x !== id) : [...c.ids, id]; delete c.pr[id]; guarda(); if (UI.ficha != null) { capa(true); aviso(on ? 'Se quitó de la cotización' : 'Agregada a la cotización'); } if (UI.v === 'piezas') { $('#rej').innerHTML = rejilla(); vigila(); $('#bcot').innerHTML = barraCot(); } else if (UI.v === 'cotizar') pinta(); },
  'ok-editar'() { const p = pz(UI.ficha); if (!val('e-t')) return aviso('Falta el nombre'); EDIT.flat().forEach(([k, , n]) => { p[k] = ['precio', 'costo', 'rest'].includes(k) ? nval('e-' + k) : val('e-' + k); }); if (p.alto || p.largo || p.ancho) delete p.med; log(p, 'Se editaron sus datos'); listo('Cambios guardados'); },
  'ok-lista'() { const p = pz(UI.ficha), pr = nval('l-p'); if (!pr) return aviso('Falta el precio'); p.t = val('l-t') || p.t; p.tipo = val('l-k'); p.precio = pr; p.ver = true; log(p, 'Se terminó y pasó al inventario'); listo(`${p.sku} ya es una pieza del inventario`); },
  'x-mas'() { UI.x.n += 100; const y = scrollY, z = $('.hojax').scrollTop; pinta(); scrollTo(0, y); $('.hojax').scrollTop = z; },
  liberar() { const p = pz(UI.ficha); delete p.ap; p.st = p.lugar === 'Restauración' ? 'restauracion' : 'disponible'; log(p, 'Se quitó el apartado'); listo('La pieza volvió a estar disponible'); },
  vender(v, id) { const p = id != null && pz(id); UI.s = {id: p ? id : null, precio: p ? p.precio : 0, canal: 'Galería', pago: 'Efectivo'}; UI.modal = 'vender'; capa(true); if (!p) $('#vq').focus(); },
  elige(v, id) { A.vender('', id); },
  cambia() { A.vender(); },
  s(v, id, b) { UI.s[b.dataset.k] = v; capa(true); },
  desc(v) { UI.s.precio = Math.round(pz(UI.s.id).precio * (1 - v / 100)); capa(true); },
  'ok-vender'() {
    const s = UI.s, p = pz(s.id); if (!s.precio) return aviso('Escribe el precio final');
    p.antes = {st: p.st, ap: p.ap, pub: [...p.pub]};
    p.ve = {f: new Date().toISOString(), precio: s.precio, canal: s.canal, pago: s.pago, cliente: p.ap?.cliente}; p.pub = p.pub.filter(x => x !== s.canal); p.st = 'vendida'; delete p.ap;
    log(p, `Vendida en ${$m(s.precio)} · ${s.canal}`); s.ok = true; sigue();
  },
  deshacer() { const p = pz(UI.modal ? UI.s.id : UI.ficha), a = p.antes; if (!a) return; Object.assign(p, {st: a.st, pub: a.pub}); if (a.ap) p.ap = a.ap; delete p.ve; delete p.antes; log(p, 'Se deshizo la venta'); listo('Venta deshecha, la pieza regresó al inventario'); },
  nota() { const p = pz(UI.s.id), v = p.ve; open('https://wa.me/?text=' + encodeURIComponent(['*Casa Granada*', 'Nota de venta', p.t, `Clave ${p.sku}`, `Total: ${$m(v.precio)}`, `Pago: ${v.pago}`, fecha(v.f), 'Gracias por tu compra.'].join('\n')), '_blank', 'noopener'); },
  'ok-apartar'() { const p = pz(UI.ficha), c = val('a-c'), a = nval('a-a'); if (!c) return aviso('Escribe el nombre del cliente'); if (a > p.precio) return aviso('El anticipo es mayor que el precio'); p.ap = {cliente: c, ant: a, vence: hace(-nval('a-d'))}; p.st = 'apartada'; log(p, `Apartada con ${$m(a)}`); listo(`${p.sku} apartada para ${c}`); },
  'ok-nueva'(v) {
    if (!UI.nueva) return aviso('Falta la foto'); const tipo = val('n-t'), t = val('n-n') || `${tipo}, por completar`, precio = nval('n-p');
    const lugar = val('n-l'), f = new Date().toISOString();
    const p = {id: Math.max(...DB.piezas.map(x => x.id)) + 1, sku: clave(tipo), tipo, t, precio, origen: val('n-o'), fecha: '', material: val('n-m'), estado: '', uso: tipo === 'Materia prima' ? val('n-u') : '', ver: tipo !== 'Materia prima' && precio > 0, alto: val('n-1'), largo: val('n-2'), ancho: val('n-3'), fotos: [UI.nueva], costo: nval('n-c'), rest: nval('n-r'), entrada: f, lugar, st: lugar === 'Restauración' ? 'restauracion' : 'disponible', pub: [], hist: [[f, 'Entró al inventario']]};
    DB.piezas.unshift(p); UI.nueva = null;
    if (v === 'otra') { listo(`${p.sku} guardada`); UI.modal = 'nueva'; capa(true); $('#n-t').value = tipo; $('#n-l').value = lugar; $('#n-k').textContent = clave(tipo); $('#n-mp').hidden = tipo !== 'Materia prima'; $('#n-u').value = p.uso; return; }
    UI.ficha = p.id; UI.foto = 0; UI.v = 'piezas'; listo(`${p.sku} guardada`);
  },
  imprime(v) { const p = pz(UI.ficha); $('#imprimir').innerHTML = v === 'cot' ? hojaCot() : v === 'etiqueta' ? etiqueta(p) : hoja(p); const o = document.title; document.title = v === 'cot' ? `Cotización Casa Granada ${COT().cliente}`.trim() : `Casa Granada ${p.sku}`; const im = [...document.querySelectorAll('#imprimir img')]; Promise.all(im.map(i => i.decode().catch(() => {}))).then(() => { print(); document.title = o; }); },
  wa() { const p = pz(UI.ficha); open('https://wa.me/?text=' + encodeURIComponent([`*${p.t}*`, `Clave ${p.sku}`, p.origen && 'Origen: ' + p.origen, p.material && 'Material: ' + p.material, medidas(p) && 'Medidas: ' + medidas(p), 'Precio: ' + $m(p.precio)].filter(Boolean).join('\n')), '_blank', 'noopener'); },
  'x-ej'() { preparaExcel([['Lista', ejemplo()]], 'la lista de ejemplo'); },
  'x-no'() { UI.x = null; pinta(); },
  'x-si'() {
    const {nuevas, cambian} = deExcel(), f = new Date().toISOString(); let id = Math.max(...DB.piezas.map(p => p.id));
    const sig = {}; // la clave que sigue por tipo, sin recorrer todo cada vez
    const con = nuevas.map(p => { let k = p.sku; if (!k) { const [c, n] = (sig[p.tipo] || clave(p.tipo)).split('-'); k = `${c}-${n}`; sig[p.tipo] = `${c}-${String(+n + 1).padStart(5, '0')}`; } return {...p, id: ++id, sku: k, fotos: [], pub: [], entrada: f, hist: [[f, 'Llegó desde Excel']]}; });
    for (const [k, c] of cambian) { const p = pz(k); Object.assign(p, c); log(p, 'Se actualizó desde Excel'); }
    DB.piezas = [...con, ...DB.piezas];
    Object.assign(UI, {x: null, lista: true, n: 60, v: 'piezas', q: '', tipo: '', st: '', lugar: '', tam: '', uso: ''}); listo(nuevas.length ? `${plural(nuevas.length, 'pieza', 'piezas')} de tu Excel ya ${nuevas.length === 1 ? 'está' : 'están'} aquí` : `${plural(cambian.length, 'pieza actualizada', 'piezas actualizadas')}`); scrollTo(0, 0);
  },
  async 'x-baja'() {
    try { await conXLSX(); } catch (e) { return aviso('No pude preparar el Excel'); }
    const w = XLSX.utils.book_new(), hoja = (n, l, a) => { const h = XLSX.utils.json_to_sheet(l); h['!cols'] = a.map(wch => ({wch})); XLSX.utils.book_append_sheet(w, h, n); };
    hoja('Inventario', DB.piezas.filter(p => p.st !== 'vendida').map(p => ({Clave: p.sku, Nombre: p.t, Tipo: p.tipo, Estado: ESTADOS[p.st], Lugar: p.lugar, Compra: p.costo, 'Restauración': p.rest, Precio: p.precio, Origen: p.origen, 'Época': p.fecha, Material: p.material, Alto: +p.alto || p.alto, Largo: +p.largo || p.largo, Ancho: +p.ancho || p.ancho, ...(p.med ? {Medidas: p.med} : {}), Etiquetas: p.tags || '', Uso: p.uso || '', Publicar: p.ver ? 1 : 0, ...Object.fromEntries(p.otros || [])})), [13, 60, 14, 16, 14, 10, 12, 10, 34, 24, 30, 7, 7, 7]);
    hoja('Ventas', DB.piezas.filter(p => p.ve).sort((a, b) => new Date(b.ve.f) - new Date(a.ve.f)).map(p => ({Fecha: new Date(p.ve.f).toLocaleDateString('es-MX'), Clave: p.sku, Nombre: p.t, 'Dónde': p.ve.canal, Pago: p.ve.pago || '', Venta: p.ve.precio, Ganancia: p.ve.precio - inv(p)})), [12, 13, 60, 14, 14, 10, 10]);
    XLSX.writeFile(w, 'Casa Granada inventario.xlsx'); aviso('Excel descargado');
  },
  reinicia() { localStorage.removeItem(KEY); DB = semilla(); Object.assign(UI, {v: 'inicio', costos: true, ficha: null, modal: null, x: null, s: null, lista: false, n: 60, q: '', tipo: '', st: '', lugar: '', tam: '', uso: ''}); pinta(); scrollTo(0, 0); aviso('Demo reiniciado'); }
};
document.addEventListener('click', e => {
  if (!e.target.closest('.bg') && $('#bgr')) $('#bgr').innerHTML = '';
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.classList.contains('velo') && e.target !== b) return;
  A[b.dataset.a](b.dataset.v, b.dataset.id != null ? +b.dataset.id : null, b);
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { UI.q = e.target.value; UI.n = 60; $('#rej').innerHTML = rejilla(); vigila(); }
  if (e.target.id === 'bg') $('#bgr').innerHTML = e.target.value.trim() ? resultados(e.target.value, 'abre', DB.piezas) + `<button class="lig" data-a="todas">Ver todas en Piezas</button>` : '';
  if (e.target.id === 'vq') $('#vqr').innerHTML = resultados(e.target.value, 'elige', porVender());
  if (e.target.id === 'c-cl') { COT().cliente = e.target.value; guarda(); vistaCot(); }
  if (e.target.dataset.cp) { COT().pr[e.target.dataset.cp] = Math.max(0, +e.target.value || 0); guarda(); vistaCot(); }
  if (e.target.id === 'cq') { UI.c.q = e.target.value; UI.c.n = 60; $('#crej').innerHTML = rejCat(); }
  if (e.target.id === 'v-p') { UI.s.precio = nval('v-p'); $('#v-g').textContent = textoVenta(pz(UI.s.id), UI.s.precio); document.querySelectorAll('.ds .on').forEach(b => b.classList.remove('on')); }
});
document.addEventListener('change', e => {
  if (e.target.dataset.f) { UI[e.target.dataset.f] = e.target.value; pinta(); }
  if (e.target.id === 'n-t') { $('#n-k').textContent = clave(e.target.value); $('#n-mp').hidden = e.target.value !== 'Materia prima'; }
  if (e.target.id === 'x-fotos' && e.target.files.length) traeFotos([...e.target.files]);
  if (e.target.id === 'x-f' && e.target.files[0]) leeExcel(e.target.files[0]);
  if (e.target.dataset.x) { UI.x.abre = true; UI.x.mapa[e.target.dataset.x] = +e.target.value; pinta(); }
  if (['n-f', 'f-f'].includes(e.target.id) && e.target.files[0]) {
    const nueva = e.target.id === 'n-f', im = new Image(), u = URL.createObjectURL(e.target.files[0]);
    im.onload = () => {
      const k = Math.min(1, 800 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      const d = c.toDataURL('image/jpeg', .8);
      if (!nueva) { const p = pz(UI.ficha); if (p) { p.fotos = [d]; listo('Foto guardada'); } return; }
      UI.nueva = d; const s = $('#sube'); if (s) { s.classList.add('si'); s.querySelector('span,img').outerHTML = `<img src="${d}" alt="Foto de la pieza">`; }
    };
    im.onerror = () => aviso('No pude abrir esa foto'); im.src = u;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'bg' && e.target.value.trim()) return A.todas(); if (e.key === 'Enter' && e.target.id === 'vq') return $('#vqr .fila')?.click(); if (e.key === 'Escape') UI.modal ? A['cerrar-m']() : UI.ficha != null && A['cerrar-f'](); });
const porHash = () => { if (CLI) return; const p = DB.piezas.find(x => x.sku === decodeURIComponent(location.hash.slice(1))); if (p) { UI.modal = null; A.abre('', p.id); } };
addEventListener('hashchange', porHash);
