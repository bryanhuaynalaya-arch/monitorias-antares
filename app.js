const materiasBase = [
  {nombre:'Matemáticas Básicas', tono:'algebra', imagen:'editorial/matematicas-basicas.webp', temas:['Álgebra','Funciones','Ecuaciones','Trigonometría']},
  {nombre:'Geometría Vectorial', tono:'geometria', imagen:'editorial/geometria-vectorial.webp', temas:['Vectores','Rectas','Planos']},
  {nombre:'Cálculo Diferencial', tono:'diferencial', imagen:'editorial/calculo-diferencial.webp', temas:['Límites','Derivadas','Aplicaciones']},
  {nombre:'Álgebra Lineal', tono:'lineal', imagen:'editorial/algebra-lineal.webp', temas:['Matrices','Sistemas','Espacios vectoriales']},
  {nombre:'Cálculo Integral', tono:'integral', imagen:'editorial/calculo-integral.webp', temas:['Integrales','Técnicas','Aplicaciones']},
  {nombre:'Física Mecánica', tono:'fisica', imagen:'editorial/fisica-mecanica.webp', temas:['Movimiento','Fuerzas','Energía']}
];
const normalizar = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es').trim();
const identificador = texto => normalizar(texto).replace(/[^a-z0-9]+/g, '-');
const enlaceMateria = curso => `#materias/${identificador(curso.nombre)}`;
const tipos = [['Todos','todos'],['Videos','video'],['Documentos','documento'],['Parciales','parcial']];
const datos = window.CONTENIDO || {recursos:[],horarios:[],formulario:''};
const archivoItm = window.ARCHIVO_ITM || {materias: [], recursos: []};
const portadasArchivo = new Set([
  'calculo-de-varias-variables',
  'circuitos-dc',
  'ecuaciones-diferenciales',
  'estadistica-basica',
  'estadistica-inferencial',
  'fisica-de-campos',
  'habilitaciones',
  'matematicas-para-la-informatica'
]);
const materiasArchivo = archivoItm.materias.map(curso => {
  const slug = identificador(curso.nombre);
  return portadasArchivo.has(slug) ? {...curso, imagen:`editorial/${slug}.webp`} : curso;
});
const materias = [...materiasBase, ...materiasArchivo];
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const https = value => {try {const u = new URL(value); return u.protocol === 'https:' ? u.href : null;} catch {return null;}};
const youtubeId = value => {try {const u = new URL(value); if (['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)) {const id = u.pathname === '/watch' ? u.searchParams.get('v') : u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{11})/)?.[1]; return /^[\w-]{11}$/.test(id||'') ? id : null;} if (u.hostname === 'youtu.be') {const id=u.pathname.slice(1); return /^[\w-]{11}$/.test(id) ? id:null;}} catch {} return null;};
const lessonData = [
  ['area-integral','El área bajo una recta','Cálculo Integral','Integral definida'],
  ['recta-tangente','La tangente a una parábola','Cálculo Diferencial','Derivadas']
].map(([local,titulo,materia,tema]) => ({local,titulo,materia,tema,tipo:'video',duracion:'0:18',url:'assets/'+local+'.mp4'}));
const recursos = [...lessonData, ...(Array.isArray(datos.recursos) ? datos.recursos : []), ...archivoItm.recursos];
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
const tarjetas = materias.map(curso => `
  <a class="subject-card ${curso.tono}" href="${enlaceMateria(curso)}">
    ${curso.imagen
      ? `<img src="assets/${curso.imagen}" width="900" height="400" alt="" loading="lazy" decoding="async">`
      : `<span class="subject-illustration" aria-hidden="true">${esc(curso.simbolo)}</span>`}
    <span class="subject-info">
      <strong>${esc(curso.nombre)}</strong>
      <span>${curso.temas.slice(0, 3).map(esc).join(' · ')}</span>
    </span>
    <span class="subject-arrow" aria-hidden="true"><span class="icon-arrow"></span></span>
  </a>
`).join('');
$('materia-portada').innerHTML = tarjetas;
$('materia-tarjetas').innerHTML = tarjetas;

const opcionesMateria = ['Todas', ...materias.map(curso => curso.nombre)]
  .map(nombre => `<option>${esc(nombre)}</option>`).join('');
$('materia-filtro').innerHTML = opcionesMateria;
$('video-materia').innerHTML = opcionesMateria;
$('tipos').innerHTML = tipos.map(([label, value]) =>
  `<button type="button" data-tipo="${value}" aria-pressed="false">${label}</button>`
).join('');

function recursoDisponible(recurso) {
  return recurso.tipo === 'video' ? videoKey(recurso) : https(recurso.url);
}

function tarjetaRecurso(r, mostrarMateria = true) {
  const video = r.tipo === 'video';
  const parcial = r.tipo === 'parcial';
  const carpeta = r.url.includes('/folders/');
  const curso = materias.find(m => m.nombre === r.materia);
  const extension = r.extension?.toUpperCase();
  const formato = video ? 'Video' : carpeta ? 'Carpeta' : extension || (parcial ? 'Parcial' : 'Documento');
  const simbolo = video ? 'VID' : carpeta ? 'DIR' : extension || (parcial ? 'PDF' : 'DOC');
  const titulo = String(r.titulo).replace(/_+/g, ' ');
  const texto = video ? 'Ver video' : parcial ? 'Abrir parcial' : carpeta ? 'Abrir carpeta' : 'Abrir material';
  const nombreAccion = esc(`${texto}: ${titulo}`);
  const contenidoAccion = `${texto} <span class="icon-arrow" aria-hidden="true"></span>`;
  const accion = video
    ? `<button class="resource-action" type="button" aria-label="${nombreAccion}" data-video="${videoKey(r)}">${contenidoAccion}</button>`
    : `<a class="resource-action" aria-label="${nombreAccion}" href="${esc(https(r.url))}" target="_blank" rel="noopener noreferrer">${contenidoAccion}</a>`;

  const archivo = !video && !carpeta && (extension || parcial) && https(r.url).match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/);
  const etiquetaDescarga = extension && extension !== 'PDF' ? 'Descargar archivo' : 'Descargar PDF';
  const descarga = archivo ? `<a class="resource-action download-action" aria-label="${etiquetaDescarga}: ${esc(titulo)}" href="https://drive.google.com/uc?export=download&amp;id=${archivo[1]}">${etiquetaDescarga} <span class="icon-arrow icon-down" aria-hidden="true"></span></a>` : '';

  return `<article class="resource-row">
    <span class="resource-symbol ${curso?.tono || 'algebra'}" aria-hidden="true">${simbolo}</span>
    <div class="resource-info">
      <h3>${esc(titulo)}</h3>
      <p>${[mostrarMateria && r.materia, r.tema, formato].filter(Boolean).map(esc).join(' · ')}</p>
    </div>
    <div class="resource-actions">${accion}${descarga}</div>
  </article>`;
}

function pintar(){
  $('tipos').querySelectorAll('[data-tipo]').forEach(button => {
    const seleccionado = button.dataset.tipo === tipo;
    button.setAttribute('aria-pressed', String(seleccionado));
  });
  const q = normalizar($('busqueda').value).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const parcial = q.match(/\bparcial \d+\b/)?.[0];
  const palabras = (parcial ? q.replace(parcial, '') : q).split(/\s+/).filter(Boolean);
  const hayFiltros = Boolean(q) || materia !== 'Todas' || tipo !== 'todos';
  $('limpiar-filtros').hidden = !hayFiltros;
  const items = recursos.filter(r =>
    (materia === 'Todas' || r.materia === materia) && (tipo === 'todos' || r.tipo === tipo) &&
    (!parcial || normalizar(r.tema).match(/^parcial \d+\b/)?.[0] === parcial) &&
    palabras.every(palabra => normalizar(`${r.materia} ${r.tema} ${r.titulo} ${r.descripcion || ''}`).includes(palabra)) &&
    recursoDisponible(r)
  );
  $('recursos').innerHTML = items.slice(0, visibles).map(r => tarjetaRecurso(r)).join('');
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

function pintarCurso(curso, filtro) {
  const grupos = new Map();
  const otrosTemas = 'Otros temas';
  const categorias = new Map([
    ['parcial final', 'Parcial final'], ['parcial institucional', 'Parcial institucional'],
    ['cronogramas', 'Cronogramas'], ['cronograma', 'Cronogramas'],
    ['habilitaciones', 'Habilitaciones'], ['quices', 'Quices'],
    ['talleres', 'Talleres'], ['libro', 'Lecturas']
  ]);
  const disponibles = recursos.filter(recurso => recurso.materia === curso.nombre && recursoDisponible(recurso));
  for (const recurso of disponibles) {
    const grupo = String(recurso.tema ?? '').match(/^parcial\s+([0-9]+)/i);
    const nombre = grupo ? `Parcial ${grupo[1]}` : (categorias.get(normalizar(recurso.tema)) || otrosTemas);
    if (!grupos.has(nombre)) grupos.set(nombre, []);
    grupos.get(nombre).push(recurso);
  }

  const ordenados = [...grupos.entries()]
    .sort(([a], [b]) => a === otrosTemas ? 1 : b === otrosTemas ? -1 : a.localeCompare(b, 'es', {numeric: true}));
  const elegido = ordenados.find(([nombre]) => identificador(nombre) === filtro);
  const pagina = enlaceMateria(curso);
  const enlaceFiltro = (nombre, hash, activo) =>
    `<a href="${hash}"${activo ? ' aria-current="page"' : ''}>${nombre}</a>`;

  $('curso-titulo').textContent = curso.nombre;
  $('curso-ruta').textContent = curso.nombre;
  $('curso-temas').textContent = curso.temas.join(' · ');
  $('curso-cabecera').className = `course-heading ${curso.tono}`;
  const ilustracion = $('curso-ilustracion');
  ilustracion.hidden = !curso.imagen;
  if (curso.imagen) ilustracion.src = `assets/${curso.imagen}`;
  $('curso-cabecera').classList.toggle('course-heading--text', !curso.imagen);
  $('grafica-integral').hidden = curso.tono !== 'integral' || Boolean(elegido && filtro !== 'parcial-3');
  $('curso-filtros').innerHTML = ordenados.length
    ? enlaceFiltro('Todos los recursos', pagina, !elegido) + ordenados.map(grupo => {
      const [nombre] = grupo;
      return enlaceFiltro(nombre, `${pagina}/${identificador(nombre)}`, grupo === elegido);
    }).join('')
    : '';

  $('curso-recursos').innerHTML = ordenados.length
    ? (elegido ? [elegido] : ordenados).map(([nombre, items]) => `
        <section class="course-group">
          <h2>${nombre}</h2>
          <div class="resource-list">${items.map(r => tarjetaRecurso(r, false)).join('')}</div>
        </section>
      `).join('')
    : '<p class="empty-state">Aún no hay recursos publicados para esta materia.</p>';
}

function mostrarPantalla(moverFoco = false) {
  const [pantalla, slug, filtro] = location.hash.slice(1).split('/');
  if (pantalla === 'notas') {
    location.replace($('enlace-calculadora').href);
    return;
  }

  const curso = pantalla === 'materias' && materias.find(m => identificador(m.nombre) === slug);
  const pagina = curso ? 'curso' : pantalla === 'curso' ? 'materias' : pantalla;
  const activa = pantallas.find(seccion => seccion.id === pagina) || pantallas[0];
  if (curso) pintarCurso(curso, filtro);

  pantallas.forEach(seccion => { seccion.hidden = seccion !== activa; });
  document.querySelectorAll('.site-nav a').forEach(enlace => {
    if (enlace.hash === `#${curso ? 'materias' : activa.id}`) enlace.setAttribute('aria-current', 'page');
    else enlace.removeAttribute('aria-current');
  });

  const titulo = activa.querySelector('h1');
  document.title = activa.id === 'inicio' ? 'Al Tablero | Biblioteca de estudio para el ITM' : `${titulo.textContent} | Al Tablero`;
  if (moverFoco) {
    titulo.focus({preventScroll: true});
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
          <img loading="lazy" alt="" src="${video.local ? 'assets/editorial/'+id+'.webp' : 'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'}">
          <span class="category-tag">${esc(video.materia)}</span>
          <span class="video-play"></span>
          ${duracion ? `<span class="video-time">${esc(duracion)}</span>` : ''}
        </span>
        <span class="video-card-title">${esc(video.titulo)}</span>
        <span class="video-card-meta">${[video.materia, video.tema].filter(Boolean).map(esc).join(' · ')}</span>
        <span class="video-seen"${vistos.has(id) ? '' : ' hidden'}>Visto</span>
      </button>
    </article>`;
}
$('home-videos').innerHTML = [...videos].slice(0,3).map(tarjetaVideo).join('');
$('home-videos').addEventListener('click', abrirVideo);

function actualizarBotonVisto() {
  const visto = vistos.has(videoActivo);
  $('video-completado').setAttribute('aria-pressed', String(visto));
  $('video-completado').textContent = visto ? 'Visto' : 'Marcar como visto';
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
$('curso-recursos').addEventListener('click', abrirVideo);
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

$('video-materia').addEventListener('change', pintarTutoriales);
$('video-material').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  aplicarFiltros({curso: $('video-materia').value});
  irABiblioteca();
});
if(Array.isArray(datos.horarios) && datos.horarios.length){$('horarios').innerHTML=datos.horarios.map(h=>`<div class="schedule-item"><strong>${esc(h.materia)}</strong><span>${esc(h.dia)} · ${esc(h.hora)} · ${esc(h.modalidad)}</span></div>`).join('');}else{$('horarios').innerHTML='<p class="schedule-empty">Horarios por anunciar</p>';}
if(https(datos.formulario)){const a=$('contacto');a.href=https(datos.formulario);a.target='_blank';a.rel='noopener noreferrer';a.hidden=false;}
pintar();
pintarTutoriales();
