import { prepararBuscador } from './buscador.js';

const raiz = document.documentElement;
const cabecera = document.querySelector('.cabecera');
const progreso = cabecera.querySelector('.progreso-lectura');
const herramientas = document.querySelector('.herramientas');
const botonMenu = document.getElementById('abrir-menu');
const navegacion = document.getElementById('navegacion');
const cabeceraCompacta = matchMedia('(max-width: 68em)');

function mostrarMenu(abierto) {
  navegacion.classList.toggle('menu-abierto', abierto);
  botonMenu.setAttribute('aria-expanded', String(abierto));
  botonMenu.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
}

botonMenu.addEventListener('click', () => mostrarMenu(botonMenu.getAttribute('aria-expanded') === 'false'));
navegacion.addEventListener('click', (evento) => {
  const enlace = evento.target.closest('a');
  if (!enlace || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;

  const destino = document.getElementById(enlace.hash.slice(1));
  if (!destino) return;

  evento.preventDefault();
  mostrarMenu(false);
  ajustarAnclas();
  irAlContenido(destino);
});
cabeceraCompacta.addEventListener('change', () => mostrarMenu(false));

function ajustarAnclas() {
  raiz.style.setProperty('--ancla', `${cabecera.offsetHeight + 16}px`);
}

let activarPanelRegistro = () => {};

function prepararDestinoVisible(destino) {
  const panel = destino.closest('[data-panel]');
  if (panel) activarPanelRegistro(panel.dataset.panel);

  let padre = destino.parentElement;
  while (padre) {
    if (padre instanceof HTMLDetailsElement) padre.open = true;
    padre = padre.parentElement;
  }
  if (destino instanceof HTMLDetailsElement) destino.open = true;
}

function irAlContenido(destino) {
  const ancla = `#${destino.id}`;
  prepararDestinoVisible(destino);
  if (location.hash !== ancla) history.pushState(null, '', ancla);

  const foco = destino.querySelector('h2, h3, h4, summary, dt') ?? destino;
  if (foco.tabIndex < 0) foco.tabIndex = -1;
  foco.focus({ preventScroll: true });
  destino.scrollIntoView({ block: 'start' });
}

const enlaces = Array.from(navegacion.querySelectorAll('a'));
const capitulos = enlaces.map((enlace) => document.getElementById(enlace.hash.slice(1)));
let cuadroPendiente = false;

function marcarCapitulo() {
  const limite = cabecera.offsetHeight + 68;
  const recorrido = Math.max(1, raiz.scrollHeight - raiz.clientHeight);
  const proporcion = Math.max(0, Math.min(1, window.scrollY / recorrido));
  let activo = -1;

  capitulos.forEach((capitulo, indice) => {
    if (capitulo.getBoundingClientRect().top <= limite) activo = indice;
  });

  enlaces.forEach((enlace, indice) => {
    if (indice === activo) enlace.setAttribute('aria-current', 'location');
    else enlace.removeAttribute('aria-current');
  });
  progreso.style.setProperty('--progreso', proporcion);
  cuadroPendiente = false;
}

function actualizarNavegacion() {
  if (cuadroPendiente) return;

  cuadroPendiente = true;
  requestAnimationFrame(marcarCapitulo);
}

window.addEventListener('scroll', actualizarNavegacion, { passive: true });
window.addEventListener('resize', actualizarNavegacion);
const observarAltura = new ResizeObserver(() => {
  ajustarAnclas();
  actualizarNavegacion();
});
observarAltura.observe(cabecera);
observarAltura.observe(document.getElementById('contenido'));

const reducirMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reducirMovimiento.matches) {
  const observarEntrada = new IntersectionObserver((entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;

      if (!reducirMovimiento.matches) target.classList.add('entrada-editorial');
      observarEntrada.unobserve(target);
    }
  }, { threshold: .15 });

  for (const elemento of document.querySelectorAll('.figura, .ley, .cronologia li, .canal, .nota-glosario, .tarjeta-entorno, .proceso')) {
    observarEntrada.observe(elemento);
  }
}

const busqueda = document.getElementById('busqueda');
const ajustes = document.getElementById('ajustes');
const visor = document.getElementById('visor');
const botonBusqueda = document.getElementById('abrir-busqueda');
const botonAjustes = document.getElementById('abrir-ajustes');

function abrirDialogo(dialogo, iniciador) {
  mostrarMenu(false);
  if (dialogo.open) return;

  iniciador.focus({ preventScroll: true });
  dialogo.showModal();
}

for (const dialogo of [busqueda, ajustes, visor]) {
  dialogo.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || evento.isComposing) return;

    evento.preventDefault();
    dialogo.close();
  });
  dialogo.addEventListener('click', (evento) => {
    if (evento.target !== dialogo) return;

    const area = dialogo.getBoundingClientRect();
    if (evento.clientX < area.left || evento.clientX > area.right ||
        evento.clientY < area.top || evento.clientY > area.bottom) dialogo.close();
  });
}

prepararBuscador(busqueda, irAlContenido);
botonBusqueda.addEventListener('click', () => abrirDialogo(busqueda, botonBusqueda));
botonAjustes.addEventListener('click', () => abrirDialogo(ajustes, botonAjustes));
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape' && botonMenu.getAttribute('aria-expanded') === 'true') {
    mostrarMenu(false);
    botonMenu.focus();
  }

  if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
    evento.preventDefault();
    abrirDialogo(busqueda, botonBusqueda);
  }
});

const indicador = document.getElementById('tamano-actual');
const botonesTamano = Array.from(ajustes.querySelectorAll('[data-tamano]'));
let tamano = parseInt(raiz.style.fontSize, 10) || 100;
ajustes.querySelector(`input[value="${raiz.dataset.theme}"]`).checked = true;

function guardarPreferencia(clave, valor) {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    // Algunos navegadores limitan el almacenamiento local.
  }
}

function mostrarTamano() {
  indicador.value = `${tamano}%`;
  for (const boton of botonesTamano) {
    const paso = Number(boton.dataset.tamano);
    const deshabilitado = (paso < 0 && tamano === 90) || (paso > 0 && tamano === 150);
    if (deshabilitado && boton === document.activeElement) {
      botonesTamano.find((control) => control.dataset.tamano === '0').focus();
    }
    boton.disabled = deshabilitado;
  }
}

ajustes.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-tamano]');
  if (!boton) return;

  const paso = Number(boton.dataset.tamano);
  tamano = paso === 0 ? 100 : Math.max(90, Math.min(150, tamano + paso));
  raiz.style.fontSize = `${tamano}%`;
  guardarPreferencia('perfiles-tamano', tamano);
  mostrarTamano();
});

ajustes.addEventListener('change', (evento) => {
  if (evento.target.name !== 'tema') return;

  raiz.dataset.theme = evento.target.value;
  guardarPreferencia('perfiles-tema', evento.target.value);
});

const foto = new Image();
const pieFoto = visor.querySelector('figcaption');

for (const enlace of document.querySelectorAll('[data-foto]')) {
  enlace.addEventListener('click', (evento) => {
    if (evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;

    evento.preventDefault();
    foto.alt = enlace.querySelector('img').alt;
    foto.src = enlace.href;
    if (!foto.isConnected) pieFoto.before(foto);
    pieFoto.textContent = enlace.closest('figure').querySelector('figcaption').textContent;
    abrirDialogo(visor, enlace);
  });
}

const barraTrayectoria = document.querySelector('[data-filtro-trayectoria]');
if (barraTrayectoria) {
  const botonesEtapa = Array.from(barraTrayectoria.querySelectorAll('[data-etapa]'));
  const hitos = Array.from(document.querySelectorAll('.cronologia li[data-etapa]'));
  const estadoEtapa = document.getElementById('estado-trayectoria');

  barraTrayectoria.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-etapa]');
    if (!boton) return;

    const etapa = boton.dataset.etapa;
    let visibles = 0;
    for (const hito of hitos) {
      const mostrar = etapa === 'todas' || hito.dataset.etapa === etapa;
      hito.hidden = !mostrar;
      if (mostrar) visibles += 1;
    }
    for (const control of botonesEtapa) {
      control.setAttribute('aria-pressed', String(control === boton));
    }
    if (estadoEtapa) {
      estadoEtapa.textContent = etapa === 'todas'
        ? `Mostrando los ${visibles} hitos registrados.`
        : `Mostrando ${visibles} hitos en esta etapa.`;
    }
  });
}

const contenedorRegistros = document.querySelector('[data-registros]');
if (contenedorRegistros) {
  const listaPestanas = contenedorRegistros.querySelector('[role="tablist"]');
  const pestanas = Array.from(contenedorRegistros.querySelectorAll('[role="tab"]'));
  const paneles = Array.from(contenedorRegistros.querySelectorAll('[data-panel]'));
  const tarjetasResumen = Array.from(contenedorRegistros.querySelectorAll('[data-ir-panel]'));

  activarPanelRegistro = (clave) => {
    const verTodo = clave === 'todos';
    for (const panel of paneles) {
      const mostrar = verTodo || panel.dataset.panel === clave;
      panel.hidden = !mostrar;
      panel.classList.toggle('panel-activo', !verTodo && mostrar);
    }
    for (const pestana of pestanas) {
      const activa = pestana.dataset.tab === clave;
      pestana.setAttribute('aria-selected', String(activa));
      pestana.tabIndex = activa ? 0 : -1;
    }
    for (const tarjeta of tarjetasResumen) {
      tarjeta.classList.toggle('activo', tarjeta.dataset.irPanel === clave);
    }
    ajustarAnclas();
  };

  for (const pestana of pestanas) {
    pestana.addEventListener('click', () => activarPanelRegistro(pestana.dataset.tab));
  }
  if (listaPestanas) {
    listaPestanas.addEventListener('keydown', (evento) => {
      if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return;
      const indice = pestanas.indexOf(document.activeElement);
      if (indice < 0) return;

      evento.preventDefault();
      const siguiente = evento.key === 'ArrowRight'
        ? (indice + 1) % pestanas.length
        : (indice - 1 + pestanas.length) % pestanas.length;
      pestanas[siguiente].focus();
      activarPanelRegistro(pestanas[siguiente].dataset.tab);
    });
  }
  for (const tarjeta of tarjetasResumen) {
    tarjeta.addEventListener('click', () => {
      activarPanelRegistro(tarjeta.dataset.irPanel);
      const destino = paneles.find((p) => p.dataset.panel === tarjeta.dataset.irPanel);
      if (destino) destino.scrollIntoView({ block: 'nearest' });
    });
  }

  const barraJudicial = contenedorRegistros.querySelector('[data-filtro-judicial]');
  if (barraJudicial) {
    const botonesRol = Array.from(barraJudicial.querySelectorAll('[data-rol]'));
    const procesos = Array.from(contenedorRegistros.querySelectorAll('.proceso[data-rol]'));
    const estadoJudicial = document.getElementById('estado-judicial');

    barraJudicial.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-rol]');
      if (!boton) return;

      const rol = boton.dataset.rol;
      let visibles = 0;
      for (const proceso of procesos) {
        const mostrar = rol === 'todos' || proceso.dataset.rol === rol;
        proceso.hidden = !mostrar;
        if (mostrar) visibles += 1;
      }
      for (const control of botonesRol) {
        control.setAttribute('aria-pressed', String(control === boton));
      }
      if (estadoJudicial) {
        estadoJudicial.textContent = rol === 'todos'
          ? `Mostrando los ${visibles} procesos visibles en la consulta de Rama Judicial.`
          : `Mostrando ${visibles} procesos en esta calidad procesal.`;
      }
    });
  }

  const objetivoInicial = location.hash ? document.getElementById(location.hash.slice(1)) : null;
  const panelInicial = objetivoInicial?.closest('[data-panel]')?.dataset.panel;
  activarPanelRegistro(panelInicial ?? 'salud');
  if (objetivoInicial) prepararDestinoVisible(objetivoInicial);

  window.addEventListener('hashchange', () => {
    const destino = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (destino) prepararDestinoVisible(destino);
  });
}

mostrarTamano();
raiz.classList.add('js');
for (const elemento of document.querySelectorAll('.con-js')) elemento.hidden = false;
ajustarAnclas();
actualizarNavegacion();
