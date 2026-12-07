// Superficies paramétricas para las portadas de matemáticas.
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
  let current = 0;
  function show(index) {
    current = (index + slides.length) % slides.length;
    const slide = slides[current];
    const exam = document.createElement('em');
    exam.textContent = slide.exam;
    title.replaceChildren(slide.name + ' ', exam);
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
