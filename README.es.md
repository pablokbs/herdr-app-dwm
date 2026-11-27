# Herdr App DWM

[Read this guide in English](README.md).

Dos layouts para **Herdr App** inspirados en el flujo de trabajo de
[dwm](https://dwm.suckless.org/): mantener visibles los terminales de la pestaña
activa, cambiar el foco con el teclado y dedicar la interfaz a la tarea actual.

> Esto es un mod para **Herdr App**, no para Herdr TUI. Compone terminales que
> ya existen en Herdr; no modifica ni sustituye el árbol nativo de splits.

## Los dos layouts

### `dwm`: compacto y directo

La ventana tiene tres regiones: una barra de controles, la barra nativa de
pestañas y el área de terminales. El terminal master ocupa inicialmente el 55%
izquierdo; los demás se apilan a la derecha en partes iguales.

![Layout dwm: master a la izquierda y stack de terminales a la derecha](docs/dwm.png)

La barra superior contiene los controles de tiling y muestra el número de
terminales y el ancho del master. La barra de pestañas aparece cuando el space
tiene más de una pestaña.

### `dwm-modern`: navegación arriba, terminales al frente

Modern elimina la sidebar. Dos filas compactas en la parte superior muestran
los **spaces** y los **agentes** como pestañas seleccionables. Haz click en un
space para cambiar de contexto o en un agente para enfocarlo. Los indicadores
de color muestran el estado del agente.

![Layout dwm-modern: navegación superior y composición master/stack](docs/dwm-modern.png)

Debajo están las pestañas nativas y el área de terminales a ancho completo. En
el pie, `[]=` vuelve a tiled y `[M]` activa monocle; a la derecha permanece la
barra de estado. La barra nativa de pestañas se oculta si solo hay una.

Los nombres de spaces y agentes de estas capturas están difuminados para no
publicar información personal; la composición y los controles son capturas
reales de Herdr App.

## Cómo funciona el tiling

El controlador ordena los terminales de la pestaña activa y dibuja una
composición master/stack:

```text
┌──────────────────────────┬─────────────────────┐
│                          │       stack 1       │
│                          ├─────────────────────┤
│         master           │       stack 2       │
│        55% inicial       ├─────────────────────┤
│                          │       stack …       │
└──────────────────────────┴─────────────────────┘
```

- Un terminal nuevo se convierte en el master.
- Los terminales restantes comparten el stack verticalmente.
- Tiled, monocle, foco, orden y proporción se guardan por pestaña.
- Cada layout puede optar por volver a tiled al navegar entre terminales desde
  monocle mediante `exit_monocle_on_navigation: true` en los `props` del mod
  `dwm`; por defecto está desactivado.
- Los terminales siguen siendo los panes originales de Herdr. Cambiar a otro
  layout muestra su árbol de splits nativo; volver a DWM recompone la vista.
- Crear, cerrar y navegar debe hacerse con los controles DWM. Los comandos
  nativos de split/zoom no actúan sobre los bloques visuales de la composición.

## Atajos

Los atajos se aplican **solo mientras está activo `dwm` o `dwm-modern`**. En
macOS, `Cmd` es ⌘ y `Ctrl` es ⌃.

| Atajo | Acción |
|---|---|
| `Cmd+Shift+Enter`, `Cmd+D`, `Cmd+Shift+D` | Nuevo terminal |
| `Cmd+Shift+O` | Nuevo terminal con OpenCode |
| `Cmd+Shift+C` | Nuevo terminal con Claude |
| `Cmd+J` / `K` (también `L` / `H`) | Enfocar siguiente / anterior |
| `Cmd+Enter` | Intercambiar el terminal enfocado con el master |
| `Cmd+M` o `Cmd+Alt+Enter` | Alternar tiled / monocle |
| `Cmd+Shift+W` | Cerrar el terminal enfocado |
| `Ctrl+1`…`9` | Enfocar agente por su orden de navegación |
| `Cmd+Ctrl+Enter` | Crear terminal como master |
| `Cmd+Ctrl+J` / `K` | Siguiente / anterior |
| `Cmd+Ctrl+Space` | Intercambiar con master |
| `Cmd+Ctrl+H` / `L` | Reducir / ampliar el master |
| `Cmd+Ctrl+M` / `T` | Monocle / tiled |
| `Cmd+Ctrl+W` | Cerrar el terminal enfocado |

En Modern, los botones de la barra inferior ofrecen tiled y monocle; los demás
controles siguen disponibles mediante atajos. `Cmd+Shift+L` conserva el ciclo
de layouts de Herdr App.

### Configurar navegación en monocle

Por defecto, navegar con `Cmd+H/J/K/L` mantiene el modo tiled o monocle actual.
Para volver a la composición tiled completa al navegar desde monocle, añade esta
opción al bloque del mod `dwm` en tu layout:

```json
"content": {
  "mod": "dwm",
  "props": { "exit_monocle_on_navigation": true }
}
```

Omite la opción o ponla en `false` para que monocle siga activo al navegar.

OpenCode y Claude se inician desde `~/.opencode/bin/opencode` y
`~/.local/bin/claude`, respectivamente. Si están instalados en otra ruta,
ajusta los argv en `mods/dwm/main.js`.

## Instalar

1. Instala y abre Herdr App al menos una vez.
2. Clona o descarga este repositorio.
3. Desde la carpeta del proyecto:

   ```sh
   python3 scripts/install.py
   herdr-app do layout.switch '{"name":"dwm-modern"}'
   ```

El instalador instala el mod y ambos layouts, agrega los atajos con scope de
layout y se niega a sobrescribir layouts o mods preexistentes que no pertenezcan
a este proyecto. En Modern usa los mods `pelado-tabs` y `pelado-status` si están
instalados; de lo contrario, sustituye esos bloques por los mods estándar de
Herdr. También usa el tema `pelado-nerd` si está disponible. Las sesiones y los
terminales no se copian.

Requisitos: Herdr App con la API de mods descrita en su `~/.config/herdr-app/AGENTS.md`
y Python 3. Node.js solo hace falta para ejecutar los tests. Para otra carpeta
de configuración, define `HERDR_APP_HOME`.

Para volver a otro layout:

```sh
herdr-app do layout.switch '{"name":"main"}'
```

## Límites conocidos

- La composición muestra todos los terminales de la **pestaña activa**, no
  todas las pestañas o spaces simultáneamente.
- Una pestaña que contiene panes de mods vuelve a la vista nativa para no
  ocultar esos panes.
- Los bloques de composición no son panes nativos; los divisores arrastrables
  no cambian la proporción guardada. Usa los atajos DWM para ajustar el master.
- No incluye tags múltiples, ventanas flotantes, varios masters, presets ni
  favoritos.

## Desarrollo y publicación

```sh
npm test
herdr-app check mods/dwm
herdr-app check mods/dwm-nav
herdr-app status
```

El modelo de distribución está en `mods/dwm/model.js`; el controlador y sus
atajos están en `mods/dwm/main.js` y `keys.json`. `layouts/` define la
estructura visual. Para publicar esta guía también como GitHub Pages, configura
Pages para publicar desde la rama principal y la carpeta raíz: `index.md`
incluye este README como página de inicio.

## Desinstalar

Cambia primero a otro layout. Luego elimina `mods/dwm`, `mods/dwm-nav`,
`layouts/dwm.json`, `layouts/dwm-modern.json` y sus previews SVG, y quita las
secciones `layout:dwm` y `layout:dwm-modern` de `keys.json`. No restaures una
copia completa de teclas si hubo cambios posteriores.
