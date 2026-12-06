(() => {
  const $ = id => document.getElementById(id);
  const form = $('calculadora-notas');
  const filas = $('nota-filas');
  const meta = $('nota-meta');
  const escala = 500;
  const cienPorCiento = 10000;
  const formatoNota = new Intl.NumberFormat('es-CO', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const formatoPeso = new Intl.NumberFormat('es-CO', {maximumFractionDigits: 2});
  const comoNota = centesimas => formatoNota.format(centesimas / 100);
  const comoPeso = centesimas => `${formatoPeso.format(centesimas / 100)} %`;
  const campo = (fila, nombre) => fila.querySelector(`[data-campo="${nombre}"]`);

  // Las notas y los porcentajes se convierten a enteros de dos decimales.
  function leerCentésimas(texto) {
    const limpio = texto.trim();
    if (!limpio) return null;
    if (!/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(limpio)) return NaN;
    return Math.round(Number(limpio.replace(',', '.')) * 100);
  }

  function indicarError(entrada, invalido) {
    if (invalido) entrada.setAttribute('aria-invalid', 'true');
    else entrada.removeAttribute('aria-invalid');
  }

  function calcular() {
    let pesoIngresado = 0;
    let pesoCalificado = 0;
    let puntos = 0;
    let error = '';
    const pendientes = [];
    const objetivo = leerCentésimas(meta.value);
    const metaInvalida = !Number.isFinite(objetivo) || objetivo < 0 || objetivo > escala;
    indicarError(meta, metaInvalida);
    if (metaInvalida) error = 'Escribe una meta entre 0 y 5, con hasta dos decimales.';

    Array.from(filas.children).forEach((fila, indice) => {
      const entradaPeso = campo(fila, 'peso');
      const entradaNota = campo(fila, 'nota');
      const peso = leerCentésimas(entradaPeso.value);
      const nota = leerCentésimas(entradaNota.value);
      const pesoInvalido = peso === null ? nota !== null : !Number.isFinite(peso) || peso <= 0 || peso > cienPorCiento;
      const notaInvalida = nota !== null && (!Number.isFinite(nota) || nota < 0 || nota > escala);
      indicarError(entradaPeso, pesoInvalido);
      indicarError(entradaNota, notaInvalida);
      if (pesoInvalido) error ||= `Revisa el peso de la evaluación ${indice + 1}. Debe ser mayor que 0 y hasta 100 %.`;
      if (notaInvalida) error ||= `La nota de la evaluación ${indice + 1} debe estar entre 0 y 5, con hasta dos decimales.`;
      if (peso === null || pesoInvalido || notaInvalida) return;
      pesoIngresado += peso;
      if (nota === null) {
        pendientes.push(campo(fila, 'nombre').value.trim() || `Evaluación ${indice + 1}`);
        return;
      }
      pesoCalificado += peso;
      puntos += nota * peso;
    });

    if (pesoIngresado > cienPorCiento) {
      error ||= `Los porcentajes suman ${comoPeso(pesoIngresado)}. Ajusta el total a 100 % o menos.`;
    }

    $('nota-error').textContent = error;
    $('nota-error').hidden = !error;
    $('nota-resultados').hidden = Boolean(error);
    if (error) return;

    const faltante = cienPorCiento - pesoCalificado;
    const acumulado = puntos / cienPorCiento;
    const maximo = (puntos + escala * faltante) / cienPorCiento;
    const puntosNecesarios = objetivo * cienPorCiento - puntos;
    const titulo = $('nota-titulo');
    const notaNecesaria = $('nota-necesaria');
    const estado = $('nota-estado');

    $('nota-acumulada').textContent = comoNota(acumulado);
    $('nota-peso').textContent = comoPeso(pesoCalificado);
    $('nota-maxima').textContent = comoNota(maximo);

    if (faltante === 0) {
      titulo.textContent = 'Nota final';
      notaNecesaria.textContent = comoNota(acumulado);
      estado.textContent = puntosNecesarios <= 0 ? 'Alcanzaste tu meta.' : `Tu meta era ${comoNota(objetivo)}.`;
      return;
    }

    const unaEvaluacion = pesoIngresado === cienPorCiento && pendientes.length === 1;
    titulo.textContent = unaEvaluacion ? `Nota necesaria en ${pendientes[0]}` : 'Promedio necesario en lo que falta';
    const promedio = Math.max(0, Math.ceil(puntosNecesarios / faltante));

    if (promedio > escala) {
      notaNecesaria.textContent = 'Fuera de alcance';
      estado.textContent = `Necesitarías ${comoNota(promedio)} en el ${comoPeso(faltante)} restante. La máxima nota final posible es ${comoNota(maximo)}.`;
    } else {
      notaNecesaria.textContent = comoNota(promedio);
      estado.textContent = puntosNecesarios <= 0
        ? `Tu nota acumulada ya alcanza ${comoNota(objetivo)}.`
        : `Para llegar a ${comoNota(objetivo)}, falta calificar el ${comoPeso(faltante)}.`;
    }
    if (pesoIngresado < cienPorCiento) {
      estado.textContent += ` Queda un ${comoPeso(cienPorCiento - pesoIngresado)} sin asignar y se cuenta como pendiente.`;
    }
  }

  function numerarFilas() {
    Array.from(filas.children).forEach((fila, indice) => {
      const numero = indice + 1;
      campo(fila, 'nombre').placeholder = `Evaluación ${numero}`;
      campo(fila, 'nombre').setAttribute('aria-label', `Nombre de la evaluación ${numero}`);
      campo(fila, 'peso').setAttribute('aria-label', `Porcentaje de la evaluación ${numero}`);
      campo(fila, 'nota').setAttribute('aria-label', `Nota de la evaluación ${numero}`);
      const quitar = fila.querySelector('[data-quitar]');
      quitar.setAttribute('aria-label', `Quitar evaluación ${numero}`);
      quitar.disabled = filas.children.length === 1;
    });
  }

  function agregarFila(peso = '') {
    const modelo = $('nota-plantilla').content.cloneNode(true);
    const fila = modelo.firstElementChild;
    campo(fila, 'peso').value = peso;
    filas.append(modelo);
    return fila;
  }

  ['30', '30', '40'].forEach(agregarFila);
  numerarFilas();
  calcular();

  form.addEventListener('input', calcular);
  form.addEventListener('submit', event => event.preventDefault());
  $('nota-agregar').addEventListener('click', () => {
    const fila = agregarFila();
    numerarFilas();
    campo(fila, 'nombre').focus();
  });
  filas.addEventListener('click', event => {
    const boton = event.target.closest('[data-quitar]');
    if (!boton || filas.children.length === 1) return;
    const fila = boton.closest('.grade-row');
    const vecina = fila.nextElementSibling || fila.previousElementSibling;
    fila.remove();
    numerarFilas();
    calcular();
    campo(vecina, 'nombre').focus();
  });
})();
