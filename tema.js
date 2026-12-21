(() => {
  const root = document.documentElement;
  const storageKey = 'altablero-tema';
  let theme = 'dark';

  try {
    if (localStorage.getItem(storageKey) === 'light') theme = 'light';
  } catch {
    // El botón sigue funcionando si el navegador bloquea localStorage.
  }

  root.dataset.theme = theme;

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle');
    const label = button.querySelector('.theme-label');
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function renderTheme() {
      const light = theme === 'light';
      root.dataset.theme = theme;
      label.textContent = light ? 'Modo oscuro' : 'Modo claro';
      button.setAttribute('aria-label', light ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
      themeColor.content = light ? '#ffffff' : '#111520';
    }

    button.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      renderTheme();
      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // La preferencia se aplica a esta página aunque no pueda guardarse.
      }
    });

    renderTheme();
    button.hidden = false;
  });
})();
