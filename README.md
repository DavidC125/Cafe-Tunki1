# Café Tunki — Proyecto Final (Desarrollo Web I · Proyecto 1)

Sitio web multipágina actualizado según la rúbrica oficial del **Proyecto 1: Café Tunki** («Del cafetal a tu taza»).

- **Autor del proyecto base:** David Corzo Landin
- **Framework CSS:** Bootstrap 5.3.3 (CDN) + `styles.css`
- **Tipografías:** Playfair Display (títulos) e Inter (texto)
- **Paleta WCAG AA (>= 4,5:1):** `#4A2C1A` (marrón tostado), `#2F6B4F` (verde hoja), `#E0A030` (dorado decorativo, nunca texto sobre fondo claro), `#FBF6EF` (crema), `#2A1E17` (café oscuro) y `#5E4B3E` (texto secundario).

## Estructura del proyecto

- `index.html` — Hero, categorías, cafés destacados, calculadora «¿Cuánto café necesito?» y llamada a suscribirse.
- `nosotros.html` — Historia familiar (2016), mapa descriptivo de Chanchamayo / Villa Rica / Pichanaki, tostado en 4 pasos y tabla comparativa para cafeterías.
- `catalogo.html` — 12 productos cargados desde `productos.json` con filtros combinados por categoría y tipo de molienda.
- `galeria.html` — Mosaico de 8 escenas con lightbox modal accesible (`←`, `→`, `Esc`).
- `testimonios.html` — Carrusel con 4 testimonios de ejemplo rotulados como ficticios.
- `faq.html` — Acordeón con las 6 preguntas frecuentes sugeridas.
- `contacto.html` — Formulario con validaciones nativas y JavaScript (correo, celular de 9 dígitos que empieza con 9, kilos 1–200 solo cafeterías), dirección, horario y WhatsApp.
- `productos.json` — Datos de los 12 ítems del catálogo.
- `calculator.js` — Función pura `calcularConsumoCafe` (12 g por taza).
- `calculator.test.js` — Pruebas unitarias ejecutables con Node.js.
- `script.js` — Interactividad de calculadora, catálogo, galería y formulario.
- `assets/` — Logotipos e imágenes originales conservados sin modificaciones.

## Cómo ejecutarlo en Visual Studio Code

1. Abre la carpeta **`Cafe-Tunki`** en VS Code.
2. Instala o usa la extensión **Live Server** y haz clic en **Go Live** sobre `index.html` (es necesario usar un servidor local para que `fetch('productos.json')` funcione sin bloqueo CORS).
3. Para ejecutar las pruebas de la calculadora, abre la terminal en VS Code y corre:
   ```bash
   node calculator.test.js
   ```

## Notas antes de entregar

- **Imágenes de `galeria.html`:** 4 escenas usan tus fotografías reales (`cafe-tunki-pack.png`, `filtro-v60.png`, `prensa-francesa.png`, `espresso-cup-4k.png`); las otras 4 (`Cafetal en Chanchamayo`, `Cosecha manual`, `Secado del grano` y `Local de Miraflores`) usan SVG provisionales de `assets/` que puedes reemplazar por fotos propias cuando las tengas.
- **Optimización móvil:** las 4 imágenes PNG originales pesan ~8 MB en conjunto. Se recomienda convertirlas a `.webp` (calidad 80, máx. 1200 px de ancho) para acelerar la carga en celulares.
- **Datos referenciales:** la dirección en Miraflores y el número de WhatsApp (`+51 999 000 111`) son ficticios de ejemplo.
