// Se ejecuta antes de pintar la página para aplicar las preferencias guardadas.
try {
  const temaGuardado = localStorage.getItem('perfiles-tema');
  const tamanoGuardado = Number(localStorage.getItem('perfiles-tamano'));

  if (['auto', 'light', 'dark'].includes(temaGuardado)) {
    document.documentElement.dataset.theme = temaGuardado;
  }

  if (tamanoGuardado >= 90 && tamanoGuardado <= 150 && tamanoGuardado % 10 === 0) {
    document.documentElement.style.fontSize = `${tamanoGuardado}%`;
  }
} catch {
  // Las preferencias funcionan durante la sesión si el navegador bloquea el almacenamiento.
}
