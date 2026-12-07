// Superficies paramétricas para las portadas de matemáticas.
(() => {
  const covers = document.querySelectorAll('.exam-tile');
  const feature = document.querySelector('.hero-lead');
  const title = feature.querySelector('h1');
  const topic = feature.querySelector('.cover-topic');
  const link = feature.querySelector('.cover-link');
  const counter = feature.querySelector('output');
  const previous = feature.querySelector('[data-step="-1"]');
  const next = feature.querySelector('[data-step="1"]');
  const slides = [
    {name: 'Cálculo Integral', exam: 'Parcial 3', href: link.href},
    ...Array.from(covers, a => ({name: a.querySelector('h3').textContent, exam: a.querySelector('p').textContent, href: a.dataset.view}))
  ];
  const palettes = [[135,210],[25,342],[244,185],[311,32]];
  const tau = Math.PI * 2;
  const {sin, cos} = Math;

  const model = feature.querySelector('canvas');
  const thickness = document.querySelector('#figure-width');
  const value = document.querySelector('#figure-value');
  let yaw = 0, pitch = 0, frame = 0;
  function refresh() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; draw(model); });
  }
  function point(type, u, v, width) {
    if (type === 0) {
      // Trefoil: two revolutions around the torus, three around its tube.
      const r = .92 + .42*cos(3*u);
      const tube = .19*width;
      return [(r+tube*cos(v))*cos(2*u), (r+tube*cos(v))*sin(2*u), .55*sin(3*u)+tube*sin(v)];
    }
    if (type === 2) {
      const w = .64 * width * (v / Math.PI - 1);
      return [(1.15 + w*cos(u/2))*cos(u), (1.15 + w*cos(u/2))*sin(u), w*sin(u/2)];
    }
    const lobes = [3, 2, 0, 5][type];
    const radius = 1 + .24*cos(lobes*u);
    const tube = (.28 + .045*sin(3*u))*width;
    return [(radius+tube*cos(v))*cos(u), (radius+tube*cos(v))*sin(u), .43*sin(lobes*u)+tube*sin(v)];
  }

  function draw(canvas) {
    const {width, height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const type = Number(canvas.dataset.shape);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(ratio, ratio);
    const scale = Math.min(width*.30, height*.38);
    const active = canvas === model;
    const widthFactor = active ? Number(thickness.value)/100 : 1;
    const a = .58 + type*.14 + (active ? pitch : 0), b = -.56 + type*.18;
    const angle = active ? yaw : 0;
    const ca = cos(angle), sa = sin(angle);
    const project = ([px,py,z]) => {
      const x = px*ca-py*sa, y = px*sa+py*ca;
      const vertical = y*cos(a) - z*sin(a);
      const depth = y*sin(a) + z*cos(a);
      return [width/2 + scale*(x*cos(b)-vertical*sin(b)),height/2 + scale*(x*sin(b)+vertical*cos(b)),depth];
    };
    const faces = [], nu = 88, nv = type===2 ? 14 : 20;
    const mesh = Array.from({length:nu+1}, (_,i) => Array.from({length:nv+1}, (_,j) => project(point(type,tau*i/nu,tau*j/nv,widthFactor))));
    for(let i=0;i<nu;i++) for(let j=0;j<nv;j++) {
      const corners = [mesh[i][j], mesh[i+1][j], mesh[i+1][j+1], mesh[i][j+1]];
      faces.push({corners, depth:corners.reduce((sum,p)=>sum+p[2],0)/4, i,j});
    }
    const [hue, edge] = palettes[type];
    faces.sort((a,b)=>a.depth-b.depth);
    for(const {corners,depth,i,j} of faces) {
      const light = 31 + 17*depth + 15*cos(j*tau/nv-.9) + 10*cos(i*tau/nu);
      const shade = hue + (edge-hue)*(.5+.5*sin(i*tau/nu));
      ctx.beginPath();
      corners.forEach(([x,y], k)=>k ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle = 'hsl('+shade+' 69% '+light+'%)';
      ctx.fill();
      ctx.lineWidth = .58;
      ctx.strokeStyle = 'hsl('+shade+' 87% '+Math.min(92, light+23)+'%)';
      ctx.stroke();
    }
  }
  const observer = new ResizeObserver(entries=>entries.forEach(entry=>draw(entry.target)));
  document.querySelectorAll('.math-cover').forEach(canvas=>observer.observe(canvas));
  function updateWidth() {
    value.textContent = thickness.value+' %';
    thickness.setAttribute('aria-valuetext', value.textContent);
    refresh();
  }
  thickness.addEventListener('input', updateWidth);
  function resetModel() {
    yaw = pitch = 0;
    thickness.value = 100;
    updateWidth();
  }
  feature.querySelector('.figure-reset').addEventListener('click', resetModel);
  let drag = null;
  model.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    model.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY};
  });
  model.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    yaw += (event.clientX-drag.x)*.014;
    pitch += (event.clientY-drag.y)*.014;
    drag.x = event.clientX;
    drag.y = event.clientY;
    refresh();
  });
  model.addEventListener('lostpointercapture', () => { drag = null; });
  model.addEventListener('keydown', event => {
    const turns = {ArrowLeft:[-.16,0], ArrowRight:[.16,0], ArrowUp:[0,-.16], ArrowDown:[0,.16]};
    const turn = turns[event.key];
    if (!turn) return;
    event.preventDefault();
    event.stopPropagation();
    yaw += turn[0]; pitch += turn[1];
    refresh();
  });
  let current = 0;
  function show(index) {
    current = (index + slides.length) % slides.length;
    const slide = slides[current];
    const exam = document.createElement('em');
    exam.textContent = '– '+slide.exam;
    title.replaceChildren(slide.name+' ', exam);
    link.href = slide.href;
    counter.textContent = (current+1)+' / '+slides.length;
    feature.dataset.tone = current;
    const canvas = feature.querySelector('canvas');
    canvas.dataset.shape = current;
    resetModel();
    draw(canvas);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.animate([{opacity:.25,transform:'translateX(12px) rotate(3deg)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'});
    }
  }
  previous.addEventListener('click',()=>show(current-1));
  next.addEventListener('click',()=>show(current+1));
  feature.addEventListener('keydown',event=>{
    if (event.target === thickness || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(current+(event.key==='ArrowRight'?1:-1));
  });
})();
