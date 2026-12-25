# Cacharreo

**Fidget táctil moderno para móviles y tablets.** Una página ligera, sin dependencias ni instalación, llena de garabatos con física para entretener el dedo: toca, arrastra, lanza, rasguea y trastea.

![HTML](https://img.shields.io/badge/HTML-1-e34f26) ![CSS](https://img.shields.io/badge/CSS-1-1572b6) ![JS](https://img.shields.io/badge/JS-sin%20dependencias-f7df1e)

## Demo

- GitHub Pages: <https://josuantonsanz.github.io/cacharreo/>
- Dominio propio: <https://cacharreo.glosasdeguardia.es/>

## Qué tiene

Cada pestaña de la barra inferior es un juguete táctil independiente:

| Pestaña | Nombre | Qué se puede hacer |
| --- | --- | --- |
| 1 | **subir** | Scroll vertical de garabatos con topes elásticos. Arrastra hacia arriba o abajo; en los extremos rebota y avisa. Desliza un garabato en horizontal para moverlo, tócalo para hacerle cosquillas, mantenlo pulsado para marearlo. |
| 2 | **pasar** | Página central con garabato propio que se lanza en las cuatro direcciones: arrastra y suelta para cambiar de página infinita. Toca ojos, boca o patas; mantén pulsado para hincharlo hasta que explote. |
| 3 | **girar** | Rueda con inercia. Gírala con el dedo, mantén pulsado el centro para cargar un lanzamiento, o agarra y lanza uno de los 12 garabatos. Cuando se detiene, le toca a uno al azar. |
| 4 | **rasgar** | Siete cuerdas afinadas que se rasguean pasando el dedo, con pasajeros que salen volando al vibrar. |
| 5 | **clic** | Bolas con gravedad, colisiones y rebotes. Toca para crear, agarra y lanza, o deja que caigan. |
| 6 | **mandos** | Cuadro de mandos: interruptores de luz, boca, baile y gorro; dial de 10 posiciones; dos sliders de tamaño y velocidad; y un botón grande. Combina ajustes para descubrir efectos ocultos. |

Extras:

- **Sonido y vibración** opcionales (botón ♪) generados con Web Audio y `navigator.vibrate`.
- **Tema claro/oscuro** automático según `prefers-color-scheme`.
- **Pantalla completa táctil**: `touch-action: none`, `overscroll-behavior: none` y `safe-area-inset` para móviles con notch.
- **Portada** con el título y «toca para trastear».
- **Sin dependencias** salvo la fuente Gochi Hand de Google Fonts.

Pensado para usarse con el dedo en móviles y tablets, aunque funciona también con ratón en escritorio.

## Estructura

```
index.html            Punto de entrada
css/style.css         Estilos, tema claro/oscuro y layout
js/core.js            Núcleo: canvas, colores, sonido, doodles y animación
js/app.js             Registro de pestañas, eventos de puntero, portada y bucle
js/toys/scroll.js     Pestaña 1 · scroll elástico
js/toys/pages.js      Pestaña 2 · páginas en cuatro direcciones
js/toys/wheel.js      Pestaña 3 · rueda con inercia
js/toys/strings.js    Pestaña 4 · cuerdas con pasajeros
js/toys/balls.js      Pestaña 5 · bolas que rebotan
js/toys/panel.js      Pestaña 6 · cuadro de mandos
CNAME                 Dominio personalizado para GitHub Pages
```

Los scripts comparten un pequeño núcleo global (`W`, `H`, `g`, `ink`, `C`, `doodle`, `vida`, `tick`…). Cada juguete expone un objeto con `draw()` y, si procede, `down()` / `move()` / `up()`.

## Cómo añadir o cambiar cosas

1. Edita el juguete correspondiente en `js/toys/`.
2. Si añades una pestaña nueva, crea su objeto con `draw` (y opcionalmente `down`/`move`/`up`) y regístralo en la lista `M` de `js/app.js`, junto con su icono en `ICON`.
3. Los colores viven en las variables CSS `--a`, `--b`, `--c`, `--d` de `css/style.css`.

## Desarrollo local

No necesita compilación ni servidor especial. Basta con abrir `index.html` en el navegador, o servirlo con cualquier servidor estático:

```bash
npx serve .
# o
python -m http.server 8080
```

## Publicación (GitHub Pages + dominio propio)

El repositorio se publica con GitHub Pages desde la rama `main` y la carpeta raíz.

- El archivo `CNAME` contiene `cacharreo.glosasdeguardia.es`.
- En el panel DNS del dominio, `cacharreo.glosasdeguardia.es` debe apuntar a `josuantonsanz.github.io` mediante un registro `CNAME` (o a las IP de GitHub Pages con registros `A`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`).
- Activa **Enforce HTTPS** en *Settings → Pages* para forzar SSL.

## Licencia

Uso libre para trastear. Añade tu licencia preferida si quieres publicar el repositorio como proyecto abierto.
