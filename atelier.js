// Cada portada relaciona una materia con una lectura de la gráfica.
(() => {
  const covers = document.querySelectorAll('.exam-tile');
  const feature = document.querySelector('.hero-lead');
  const title = feature.querySelector('h1');
  const link = feature.querySelector('.cover-link');
  const counter = feature.querySelector('output');
  const previous = feature.querySelector('[data-step="-1"]');
  const next = feature.querySelector('[data-step="1"]');
  const slides = [
    {name: 'Cálculo Integral', exam: 'Parcial 3', href: link.href},
    ...Array.from(covers, a => ({name: a.querySelector('h3').textContent, exam: a.querySelector('p').textContent, href: a.dataset.view}))
  ];
  const illustrations = [
    ['integral','Ocho rectángulos aproximan el área bajo la curva de velocidad v(t) = t².','v(t) = t² · De 0 a 2 s, el desplazamiento es 8/3 m.'],
    ['movimiento','Las posiciones a intervalos iguales de tiempo están cada vez más separadas.','x(t) = t² · En intervalos iguales recorre distancias cada vez mayores.'],
    ['pendiente','Una recta tangente toca la curva de posición en el punto (1, 1).','x(t) = t² · La pendiente en t = 1 s da una velocidad de 2 m/s.']
  ];
  let current = 0;
  function show(index) {
    current = (index + slides.length) % slides.length;
    const slide = slides[current];
    const exam = document.createElement('em');
    exam.textContent = slide.exam;
    title.replaceChildren(slide.name + ' ', exam);
    const [graphic, alt, caption] = illustrations[[0,1,2,1][current]];
    const image = feature.querySelector('figure img');
    image.src = 'assets/diagrama-' + graphic + '.webp';
    image.alt = alt;
    feature.querySelector('figcaption').textContent = caption;
    link.href = slide.href;
    counter.textContent = (current + 1) + ' / ' + slides.length;
  }
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  feature.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
})();
