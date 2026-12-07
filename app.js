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
const lessonData = [
  ['area-integral','El área bajo una recta','Cálculo Integral','Integral definida'],
  ['recta-tangente','La tangente a una parábola','Cálculo Diferencial','Derivadas']
].map(([local,titulo,materia,tema]) => ({local,titulo,materia,tema,tipo:'video',duracion:'0:18',url:'assets/'+local+'.mp4'}));
const recursos = [...lessonData, ...(Array.isArray(datos.recursos) ? datos.recursos : [])];
const videoKey = recurso => lessonData.includes(recurso) ? recurso.local : youtubeId(recurso.url);
const videos = new Map();
for (const recurso of recursos) {
  const id = recurso.tipo === 'video' && videoKey(recurso);
  if (id && !videos.has(id)) videos.set(id, recurso);
}

const claveProgreso = 'altablero-videos-vistos-v1';
let vistos = new Set();
try {
  const guardados = JSON.parse(localStorage.getItem(claveProgreso) || '[]');
  if (Array.isArray(guardados)) vistos = new Set(guardados.filter(id => videos.has(id)));
} catch {
  // El reproductor sigue funcionando aunque el navegador bloquee el almacenamiento.
}

let materia = 'Todas', tipo = 'todos', visibles = 12;
let videoActivo = null;
$('materia-tarjetas').innerHTML = materias.map(m => `
  <button class="subject-card ${m.tono}" type="button" data-materia="${esc(m.nombre)}">
    <span class="subject-symbol" aria-hidden="true">${esc(m.simbolo)}</span>
    <span class="subject-info">
      <strong>${esc(m.nombre)}</strong>
      <span>${m.temas.slice(0, 3).map(esc).join(' · ')}</span>
    </span>
    <span class="subject-arrow" aria-hidden="true">↗</span>
  </button>`
).join('');
const opcionesMateria = ['Todas', ...materias.map(m => m.nombre)].map(n => `<option>${esc(n)}</option>`).join('');
$('materia-filtro').innerHTML = opcionesMateria;
$('video-materia').innerHTML = opcionesMateria;
$('canal-lista').innerHTML = materias.map(m =>
  `<button type="button" data-canal="${esc(m.nombre)}" aria-pressed="false">
    <span aria-hidden="true">#</span>${esc(m.nombre)}
  </button>`
).join('');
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
  const items = recursos.filter(r =>
    (materia === 'Todas' || r.materia === materia) && (tipo === 'todos' || r.tipo === tipo) &&
    palabras.every(palabra => normalizar(`${r.materia} ${r.tema} ${r.titulo} ${r.descripcion || ''}`).includes(palabra)) &&
    (r.tipo === 'video' ? videoKey(r) : https(r.url))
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
      ? `<button class="resource-action" type="button" aria-label="${nombreAccion}" data-video="${videoKey(r)}">${contenidoAccion}</button>`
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

const pantallas = [...document.querySelectorAll('[data-pantalla]')];

function mostrarPantalla(moverFoco = false) {
  const fragmento = location.hash.slice(1);
  const activa = pantallas.find(pantalla => pantalla.id === fragmento) || pantallas[0];
  pantallas.forEach(pantalla => {pantalla.hidden = pantalla !== activa;});
  document.querySelectorAll('.site-nav a').forEach(enlace => {
    if (enlace.hash === `#${activa.id}`) enlace.setAttribute('aria-current', 'page');
    else enlace.removeAttribute('aria-current');
  });
  if (moverFoco) {
    activa.querySelector('h1, h2')?.focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: 'instant'});
  }
}

function irAPantalla(id) {
  if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
  mostrarPantalla(true);
}

function irABiblioteca() { irAPantalla('materiales'); }

window.addEventListener('hashchange', () => mostrarPantalla(true));
$('saltar-contenido').addEventListener('click', event => {
  event.preventDefault();
  $('contenido').focus();
});
mostrarPantalla();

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
function mostrarProgreso(lista) {
  const completados = lista.filter(([id]) => vistos.has(id)).length;
  $('video-progreso').hidden = lista.length === 0;
  $('video-progreso-texto').textContent = `${completados} de ${lista.length} tutoriales vistos`;
  $('video-progreso-barra').max = Math.max(lista.length, 1);
  $('video-progreso-barra').value = completados;
}

function videosDeMateria() {
  const curso = $('video-materia').value;
  return [...videos].filter(([, video]) => curso === 'Todas' || video.materia === curso);
}

function pintarTutoriales() {
  const lista = videosDeMateria();
  $('video-vacio').hidden = lista.length !== 0;
  $('video-vacio-titulo').textContent = videos.size ? 'Aún no hay tutoriales de esta materia' : 'Los primeros tutoriales se publicarán aquí';
  $('video-catalogo').innerHTML = lista.map(tarjetaVideo).join('');
  mostrarProgreso(lista);
}

function tarjetaVideo([id, video]) {
    const curso = materias.find(item => item.nombre === video.materia);
    const duracion = typeof video.duracion === 'string' ? video.duracion.trim() : '';
    return `<article class="video-card ${curso?.tono || 'algebra'}">
      <button type="button" data-video="${id}" aria-label="Ver tutorial: ${esc(video.titulo)}">
        <span class="video-art" aria-hidden="true">
          <img loading="lazy" alt="" src="${video.local ? 'assets/'+id+'.webp' : 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'}">
          <span class="category-tag">${esc(video.materia)}</span>
          <span class="video-play">▶</span>
          ${duracion ? `<span class="video-time">${esc(duracion)}</span>` : ''}
        </span>
        <span class="video-card-title">${esc(video.titulo)}</span>
        <span class="video-card-meta">${[video.materia, video.tema].filter(Boolean).map(esc).join(' · ')}</span>
        <span class="video-seen"${vistos.has(id) ? '' : ' hidden'}>✓ Visto</span>
      </button>
    </article>`;
}
$('home-videos').innerHTML = [...videos].slice(0,3).map(tarjetaVideo).join('');
$('home-videos').addEventListener('click', abrirVideo);

function actualizarBotonVisto() {
  const visto = vistos.has(videoActivo);
  $('video-completado').setAttribute('aria-pressed', String(visto));
  $('video-completado').textContent = visto ? '✓ Visto' : 'Marcar como visto';
}

function abrirVideo(event) {
  const boton = event.target.closest('[data-video]');
  const id = boton?.dataset.video;
  const video = videos.get(id);
  if (!video) return;

  videoActivo = id;
  $('video-title').textContent = video.titulo;
  $('video-externo').hidden = Boolean(video.local);
  if (video.local) {
    const player = document.createElement('video');
    player.controls = true;
    player.autoplay = true;
    player.playsInline = true;
    player.src = video.url;
    $('video-frame').replaceChildren(player);
  } else {
  $('video-externo').href = `https://www.youtube.com/watch?v=${id}`;
  $('video-frame').innerHTML = `<iframe title="${esc(video.titulo)}" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  }
  actualizarBotonVisto();
  $('video-dialog').showModal();
}

$('video-catalogo').addEventListener('click', abrirVideo);
$('recursos').addEventListener('click', abrirVideo);
$('video-close').addEventListener('click', () => $('video-dialog').close());
$('video-dialog').addEventListener('click', event => {
  if (event.target === $('video-dialog')) $('video-dialog').close();
});
$('video-dialog').addEventListener('close', () => {
  $('video-frame').replaceChildren();
  videoActivo = null;
});
$('video-completado').addEventListener('click', () => {
  if (!videoActivo) return;
  if (vistos.has(videoActivo)) vistos.delete(videoActivo);
  else vistos.add(videoActivo);
  try {
    localStorage.setItem(claveProgreso, JSON.stringify([...vistos]));
  } catch {
    // El progreso sigue disponible durante esta visita.
  }
  actualizarBotonVisto();
  mostrarProgreso(videosDeMateria());
  document.querySelectorAll('.video-card [data-video]').forEach(boton => {
    if (boton.dataset.video === videoActivo) boton.querySelector('.video-seen').hidden = !vistos.has(videoActivo);
  });
});

function actualizarCanal() {
  const materiaElegida = $('video-materia').value;
  $('canal-lista').querySelectorAll('[data-canal]').forEach(boton => {
    boton.setAttribute('aria-pressed', String(boton.dataset.canal === materiaElegida));
  });
  pintarTutoriales();
}

$('video-materia').addEventListener('change', actualizarCanal);
$('canal-lista').addEventListener('click', event => {
  const boton = event.target.closest('[data-canal]');
  if (!boton) return;
  $('video-materia').value = boton.dataset.canal;
  actualizarCanal();
  irAPantalla('tutoriales');
});
$('video-material').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  aplicarFiltros({curso: $('video-materia').value});
  irABiblioteca();
});
if(Array.isArray(datos.horarios) && datos.horarios.length){$('horarios').innerHTML=datos.horarios.map(h=>`<div class="schedule-item"><strong>${esc(h.materia)}</strong><span>${esc(h.dia)} · ${esc(h.hora)} · ${esc(h.modalidad)}</span></div>`).join('');}else{$('horarios').innerHTML='<p class="schedule-empty">Horarios por anunciar</p>';}
if(https(datos.formulario)){const a=$('contacto');a.href=https(datos.formulario);a.target='_blank';a.rel='noopener noreferrer';a.hidden=false;}
pintar();
actualizarCanal();


const menuCompacto = document.querySelector('.rail-toggle');
menuCompacto.addEventListener('click', () => {
  const compacto = document.body.classList.toggle('compact-menu');
  menuCompacto.setAttribute('aria-pressed', String(compacto));
});
