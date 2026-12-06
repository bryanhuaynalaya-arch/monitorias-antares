const materias = [
  {nombre:'Matemáticas Básicas', tono:'algebra', simbolo:'x²', temas:['Álgebra','Funciones','Ecuaciones','Trigonometría']},
  {nombre:'Geometría Vectorial', tono:'geometria', simbolo:'v⃗', temas:['Vectores','Rectas','Planos']},
  {nombre:'Cálculo Diferencial', tono:'diferencial', simbolo:'f′', temas:['Límites','Derivadas','Aplicaciones']},
  {nombre:'Álgebra Lineal', tono:'lineal', simbolo:'[A]', temas:['Matrices','Sistemas','Espacios vectoriales']},
  {nombre:'Cálculo Integral', tono:'integral', simbolo:'∫', temas:['Integrales','Técnicas','Aplicaciones']},
  {nombre:'Física Mecánica', tono:'fisica', simbolo:'F', temas:['Movimiento','Fuerzas','Energía']}
];
const normalizar = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es').trim();
const tipos = [['Todos','todos'],['Videos','video'],['Documentos','documento'],['Parciales','parcial']];
const datos = window.CONTENIDO || {recursos:[],horarios:[],formulario:''};
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const https = value => {try {const u = new URL(value); return u.protocol === 'https:' ? u.href : null;} catch {return null;}};
const youtubeId = value => {try {const u = new URL(value); if (['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)) {const id = u.pathname === '/watch' ? u.searchParams.get('v') : u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/)?.[1]; return /^[\w-]{11}$/.test(id||'') ? id : null;} if (u.hostname === 'youtu.be') {const id=u.pathname.slice(1); return /^[\w-]{11}$/.test(id) ? id:null;}} catch {} return null;};
let materia = 'Todas', tipo = 'todos', visibles = 12;
$('materia-tarjetas').innerHTML = materias.map(m => `
  <button class="subject-card ${m.tono}" type="button" data-materia="${esc(m.nombre)}">
    <span class="subject-symbol" aria-hidden="true">${m.simbolo}</span>
    <span class="subject-info">
      <strong>${esc(m.nombre)}</strong>
      <span>${m.temas.slice(0, 3).map(esc).join(' · ')}</span>
    </span>
    <span class="subject-arrow" aria-hidden="true">↗</span>
  </button>`
).join('');
$('materia-filtro').innerHTML = ['Todas',...materias.map(m=>m.nombre)].map(n=>`<option>${esc(n)}</option>`).join('');
$('tipos').innerHTML = tipos.map(([label, value]) =>
  `<button type="button" data-tipo="${value}" aria-pressed="false">${label}</button>`
).join('');

function pintar(){
  $('tipos').querySelectorAll('[data-tipo]').forEach(button => {
    const seleccionado = button.dataset.tipo === tipo;
    button.classList.toggle('active', seleccionado);
    button.setAttribute('aria-pressed', String(seleccionado));
  });
  const q = normalizar($('busqueda').value);
  const palabras = q ? q.split(/\s+/) : [];
  const hayFiltros = Boolean(q) || materia !== 'Todas' || tipo !== 'todos';
  $('limpiar-filtros').hidden = !hayFiltros;
  const items = (Array.isArray(datos.recursos) ? datos.recursos : []).filter(r =>
    (materia === 'Todas' || r.materia === materia) && (tipo === 'todos' || r.tipo === tipo) &&
    palabras.every(palabra => normalizar(`${r.materia} ${r.tema} ${r.titulo} ${r.descripcion || ''}`).includes(palabra)) &&
    (r.tipo === 'video' ? youtubeId(r.url) : https(r.url))
  );
  $('recursos').innerHTML = items.slice(0, visibles).map(r => {
    const video = r.tipo === 'video';
    const parcial = r.tipo === 'parcial';
    const carpeta = r.url.includes('/folders/');
    const curso = materias.find(m => m.nombre === r.materia);
    const formato = video ? 'Video' : parcial ? 'Parcial' : carpeta ? 'Carpeta' : 'Documento';
    const simbolo = video ? '▶' : parcial ? '✎' : carpeta ? '▦' : '▤';
    const texto = video ? 'Ver video' : carpeta ? 'Abrir carpeta' : 'Abrir material';
    const nombreAccion = esc(`${texto}: ${r.titulo}`);
    const contenidoAccion = `${texto} <span aria-hidden="true">↗</span>`;
    const accion = video
      ? `<button class="resource-action" type="button" aria-label="${nombreAccion}" data-video="${youtubeId(r.url)}" data-title="${esc(r.titulo)}">${contenidoAccion}</button>`
      : `<a class="resource-action" aria-label="${nombreAccion}" href="${esc(https(r.url))}" target="_blank" rel="noopener noreferrer">${contenidoAccion}</a>`;

    return `<article class="resource-row">
      <span class="resource-symbol ${curso?.tono || 'algebra'}" aria-hidden="true">${simbolo}</span>
      <div class="resource-info">
        <h3>${esc(r.titulo)}</h3>
        <p>${[r.materia, r.tema, formato].filter(Boolean).map(esc).join(' · ')}</p>
      </div>
      ${accion}
    </article>`;
  }).join('');
  $('contador-recursos').textContent = items.length ? `Mostrando ${Math.min(visibles,items.length)} de ${items.length} recursos` : '0 recursos';
  $('mostrar-mas').hidden = items.length <= visibles;
  $('sin-resultados').hidden = items.length > 0;
  $('empty-title').textContent = q || tipo !== 'todos' ? 'No encontramos resultados' : 'Todavía no hay material aquí';
  $('empty-copy').textContent = q || tipo !== 'todos' ? 'Prueba con otra palabra o cambia los filtros.' : 'Próximamente publicaremos los primeros recursos. Estos son los temas de cada curso:';
  const sugeridas = materias.filter(m => materia === 'Todas' || m.nombre === materia);
  $('topic-suggestions').innerHTML = q ? '' : sugeridas.map(m => `<div class="topic-group"><strong>${esc(m.nombre)}</strong><div>${m.temas.map(t => `<span>${esc(t)}</span>`).join('')}</div></div>`).join('');
}
function aplicarFiltros({curso = 'Todas', formato = 'todos', consulta = ''} = {}) {
  materia = curso;
  tipo = formato;
  visibles = 12;
  $('busqueda').value = consulta;
  $('materia-filtro').value = materia;
  pintar();
}

function irABiblioteca() {
  if (location.hash !== '#materiales') history.pushState(null, '', '#materiales');
  actualizarNavegacion();
  $('materiales-titulo').focus({preventScroll: true});
  $('materiales').scrollIntoView();
}

function actualizarNavegacion() {
  const seccion = location.hash || '#inicio';
  document.querySelectorAll('.site-nav a').forEach(enlace => {
    if (enlace.hash === seccion) enlace.setAttribute('aria-current', 'location');
    else enlace.removeAttribute('aria-current');
  });
}

window.addEventListener('hashchange', actualizarNavegacion);
actualizarNavegacion();

$('busqueda-portada').addEventListener('submit', event => {
  event.preventDefault();
  aplicarFiltros({consulta: $('consulta-portada').value});
  irABiblioteca();
});

$('accesos').addEventListener('click', event => {
  const enlace = event.target.closest('[data-recurso-tipo]');
  if (!enlace || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  aplicarFiltros({formato: enlace.dataset.recursoTipo});
  irABiblioteca();
});

$('materia-tarjetas').addEventListener('click', event => {
  const tarjeta = event.target.closest('[data-materia]');
  if (!tarjeta) return;
  aplicarFiltros({curso: tarjeta.dataset.materia});
  irABiblioteca();
});

$('limpiar-filtros').addEventListener('click', () => {
  aplicarFiltros();
  $('busqueda').focus();
});
$('materia-filtro').addEventListener('change',e=>{materia=e.target.value;visibles=12;pintar();});
$('busqueda').addEventListener('input',()=>{visibles=12;pintar();});
$('tipos').addEventListener('click',e=>{const b=e.target.closest('[data-tipo]');if(!b)return;tipo=b.dataset.tipo;visibles=12;pintar();});
$('mostrar-mas').addEventListener('click',()=>{visibles+=12;pintar();});
$('recursos').addEventListener('click',e=>{const b=e.target.closest('[data-video]');if(!b)return; const id=b.dataset.video; if(!/^[\w-]{11}$/.test(id))return; $('video-title').textContent=b.dataset.title; $('video-frame').innerHTML=`<iframe title="Video tutorial" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; $('video-dialog').showModal();});
$('video-close').addEventListener('click',()=>$('video-dialog').close());
$('video-dialog').addEventListener('click',e=>{if(e.target===$('video-dialog'))$('video-dialog').close();});
$('video-dialog').addEventListener('close',()=>$('video-frame').replaceChildren());
if(Array.isArray(datos.horarios) && datos.horarios.length){$('horarios').innerHTML=datos.horarios.map(h=>`<div class="schedule-item"><strong>${esc(h.materia)}</strong><span>${esc(h.dia)} · ${esc(h.hora)} · ${esc(h.modalidad)}</span></div>`).join('');}else{$('horarios').innerHTML='<p class="schedule-empty">Horarios por anunciar</p>';}
if(https(datos.formulario)){const a=$('contacto');a.href=https(datos.formulario);a.target='_blank';a.rel='noopener noreferrer';a.hidden=false;}
pintar();
