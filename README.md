# Perfiles de Colombia

**Vida, trayectoria e impacto social** es un proyecto académico de Comunicación y Derecho. Presenta la formación, el núcleo familiar público, los cargos públicos, la actividad legislativa, la comunicación digital, los reconocimientos y los registros públicos consultados sobre Honorio Miguel Henríquez Pinedo. El documento de trabajo orientó la investigación y el sitio enlaza las fuentes públicas usadas para verificarla y ampliarla, omitiendo identificadores personales.

## Ejecutar en local

Abre esta carpeta en Visual Studio Code. Con Live Server, abre `index.html` y selecciona **Open with Live Server**. Si tienes Python, puedes servir la carpeta con este comando y abrir [la página local](http://localhost:8000/).

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Usa HTTP local para probar el buscador y los controles, que cargan JavaScript como módulo. El contenido, los enlaces internos y los desplegables nativos están disponibles sin JavaScript.

## Arquitectura y archivos

El sitio tiene una página estática en HTML5 con capítulos enlazables por su identificador. Así se pueden compartir enlaces a secciones concretas, volver desde una fuente y buscar sobre el contenido real del HTML. CSS3 y JavaScript puro aportan presentación y controles. Las fuentes e imágenes se sirven desde la misma carpeta y la página se publica directamente desde la raíz.

| Ruta | Función |
| --- | --- |
| `index.html` | Portada, capítulos, notas, fuentes y cuadros de diálogo |
| `css/estilos.css` | Variables visuales, composiciones, temas, foco y diseño adaptable |
| `js/preferencias.js` | Aplica tema y tamaño guardados antes del primer renderizado |
| `js/interfaz.js` | Menú, capítulo activo, avance de lectura, filtros, pestañas, ajustes y visor de fotos |
| `js/buscador.js` | Busca por títulos, temas, instituciones y fechas en el HTML |
| `assets/imagenes/` | Fotografías WebP con créditos en el sitio |
| `assets/ilustraciones/` | Marca e ilustraciones SVG originales |
| `assets/fuentes/` | Inter y Playfair Display en WOFF2, con sus licencias OFL |

## Actualizar el perfil

1. Edita el contenido en `index.html`. Verifica en la fuente el enunciado, la fecha y, para una iniciativa, las personas, su papel y el estado del trámite.
2. Usa un identificador estable y una referencia cerca del dato. Agrega la referencia en **Fuentes y metodología** con título, entidad, fecha disponible y URL pública. Mantén la categoría de la fuente y actualiza la fecha de consulta cuando corresponda.
3. Para añadir un capítulo con contenido completo, usa una `section` con `id`, `aria-labelledby`, `data-capitulo` y un `.encabezado-seccion` con su `h2` y `.ceja`. Añade el enlace en la navegación. Los elementos con `id` y `data-buscar` dentro del capítulo aparecen de forma individual en el buscador. Cada uno debe tener un `h3`, `summary` o `dt` que describa el tema.
4. Guarda fotos licenciadas en `assets/imagenes/` e ilustraciones en `assets/ilustraciones/`. Usa nombres en minúsculas, dimensiones reales, texto alternativo y créditos. Si la foto debe ampliarse, copia el patrón `figure` con un enlace `data-foto`. Mantén la licencia de cada recurso y registra la conversión o el recorte cuando corresponda.
5. Comprueba enlaces, teclado, movilidad, ambos temas y textos ampliados. Prueba también con JavaScript deshabilitado y abre una URL que incluya el identificador del capítulo nuevo.

## Accesibilidad y privacidad

Se usan regiones semánticas, salto al contenido, foco visible, navegación por teclado, diálogos nativos, textos alternativos y estilos que respetan la preferencia de movimiento reducido. El botón **Aa** ofrece cambio de tema y ajustes de tamaño. La búsqueda admite términos con y sin tildes. Las preferencias se guardan en el navegador y la consulta de búsqueda se queda en la página.

El repositorio debe contener solamente material publicable. Mantén el ODT, las capturas de consultas individuales y los insumos de investigación fuera de esta carpeta. Verifica que imágenes y archivos carezcan de identificadores o datos personales sensibles, incluso en metadatos. Trata las publicaciones del senador y su partido como fuentes atribuidas. Una cifra usada para describir alcance requiere fuente y fecha de consulta.

## Publicar cuando esté autorizado

Sube los archivos publicables a un repositorio de GitHub. En **Settings → Pages**, elige **Deploy from a branch** y selecciona la rama correspondiente con la carpeta **`/ (root)`**. El archivo `.nojekyll` permite servir los recursos directamente. Comprueba la portada, una URL con ancla y los recursos bajo el subdirectorio del repositorio en la URL generada. [Guía de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
