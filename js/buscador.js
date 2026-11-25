function normalizar(texto) {
  return texto.toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '');
}

function indexarContenido() {
  return Array.from(document.querySelectorAll('[data-capitulo]')).flatMap((capitulo) => {
    const titulo = capitulo.querySelector('h2').textContent;
    const categoria = capitulo.querySelector('.ceja').textContent;
    const introduccion = capitulo.querySelector('.encabezado-seccion').textContent;

    function entrada(elemento, nombre, texto) {
      return {
        id: elemento.id,
        nombre,
        categoria,
        titulo: normalizar(nombre),
        contenido: normalizar(`${nombre} ${categoria} ${texto}`).replace(/\s+/g, ' '),
      };
    }

    const temas = Array.from(capitulo.querySelectorAll('[data-buscar][id]'), (elemento) => {
      const nombre = elemento.querySelector('h3, summary, dt').textContent;
      return entrada(elemento, nombre, elemento.textContent);
    });

    return [entrada(capitulo, titulo, introduccion), ...temas];
  });
}

export function prepararBuscador(dialogo, irAlContenido) {
  const consulta = dialogo.querySelector('input[type="search"]');
  const estado = document.getElementById('estado-busqueda');
  const lista = document.getElementById('resultados');
  const indice = indexarContenido();
  const capitulos = indice.filter(({ id }) => document.getElementById(id).hasAttribute('data-capitulo'));
  const limite = 8;

  function mostrarResultados() {
    const palabras = normalizar(consulta.value).match(/[\p{L}\p{N}]+/gu) ?? [];
    const coincidencias = palabras.length ? indice
      .filter(({ contenido }) => palabras.every((palabra) => contenido.includes(palabra)))
      .map((entrada) => ({ ...entrada, puntos: palabras.filter((palabra) => entrada.titulo.includes(palabra)).length }))
      .sort((primera, segunda) => segunda.puntos - primera.puntos) : capitulos;

    if (!palabras.length) {
      estado.textContent = 'Explora las secciones del perfil.';
    } else if (!coincidencias.length) {
      estado.textContent = 'No se encontraron coincidencias. Prueba con otra palabra o fecha.';
    } else if (coincidencias.length > limite) {
      estado.textContent = `${limite} resultados de ${coincidencias.length} coincidencias. Puedes precisar la búsqueda.`;
    } else {
      estado.textContent = coincidencias.length === 1 ? '1 resultado.' : `${coincidencias.length} resultados.`;
    }

    const filas = coincidencias.slice(0, limite).map(({ id, nombre, categoria }) => {
      const fila = document.createElement('li');
      const enlace = document.createElement('a');
      const contexto = document.createElement('span');
      enlace.href = `#${id}`;
      enlace.textContent = nombre;
      contexto.textContent = categoria;
      enlace.append(contexto);
      fila.append(enlace);
      return fila;
    });

    lista.replaceChildren(...filas);
  }

  consulta.addEventListener('input', mostrarResultados);
  lista.addEventListener('click', (evento) => {
    const enlace = evento.target.closest('a');
    if (!enlace || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;

    const destino = document.getElementById(enlace.hash.slice(1));
    if (!destino) return;

    evento.preventDefault();
    dialogo.close();
    irAlContenido(destino);
  });

  mostrarResultados();
}
