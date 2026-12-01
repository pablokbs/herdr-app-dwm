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

## Cuotas de suscripciones en el pie (opcional)

Muestra **Claude, Codex y Grok** uno al lado del otro en el pie de Modern:

```sh
python3 scripts/install-usagebar.py
python3 scripts/install.py --usage
herdr-app do layout.switch '{"name":"dwm-modern"}'
```

Requiere Git, Go, Python 3 y `herdr-app` en PATH. Para las lecturas actuales
de Codex/Grok, instala sus CLIs en PATH e inicia sesión con `codex login` /
`grok login`. El script compila `~/.local/bin/usagebar` desde
[herdr-agent-usage](https://github.com/senna-lang/herdr-agent-usage), fijado al
commit `001ae75634a03fb654bd249c1b90131abbb781cf`. Go puede descargar el
toolchain requerido. Si usagebar ya existe, no lo reemplaza.

Se muestran porcentajes **consumidos**: ventanas de 5h y 7d para Claude/Codex;
para Grok, el período que informa su CLI o `plan` si no lo especifica.
Las minibarras pasan a amarillo al 80% y rojo al 95%. Lecturas ausentes,
vencidas o fallidas muestran `—`, nunca un cero inventado. Hover: fuente,
estado, fecha de lectura y reinicio. Clic: actualizar. Se consulta cada 60
segundos con la ventana visible, sin superponer consultas.

| Proveedor | Fuente | Diagnóstico |
|---|---|---|
| Claude | usagebar lee las cachés locales de Claude | Pueden atrasarse respecto a `/usage`; upstream ofrece integración statusLine opcional, no instalada aquí |
| Codex | `codex app-server --stdio`, `account/rateLimits/read` | Necesita una CLI autenticada que soporte ese método; no crea conversaciones ni envía prompts |
| Grok | `grok usage --json` | Necesita login; puede iniciar su servicio local; el plan mostrado lo informa la CLI |

Son cuotas de **esta computadora**, aunque estés viendo un space remoto.
`collect.py` ejecuta usagebar y reemplaza las lecturas predeterminadas de
Codex/Grok por consultas actuales a sus CLIs. Las configuraciones explícitas
de perfiles o múltiples cuentas conservan el recolector upstream para no
atribuir las cuotas del login predeterminado a otra cuenta.

El recolector lee archivos de agentes fuera del mod y consulta proveedores
con los logins existentes. Se desactivan cookies del navegador, el antiguo
fallback RPC de Grok y las notificaciones. No copia credenciales al repo.
Configuración: `~/.config/agent-usage-dwm/config.toml`, creada desde
`config/agent-usage.toml` sin sobrescribir ajustes existentes.

`--usage` instala el mod opcional `dwm-usage` y cambia el bloque `status` de
Modern. Guarda el layout anterior en
`layouts/dwm-modern.before-usage.json.bak`. Para quitar solo esta barra,
restaura la referencia del bloque a `pelado-status` o `workspace-status` y
elimina `mods/dwm-usage`. No restaures todo el backup si hiciste cambios
posteriores al layout. El layout minimalista no cambia.

### Llevarlo a otra Mac

Clona/copia el repo y ejecuta allí los comandos de instalación. Compila usagebar
en esa Mac; no copies un binario de otra arquitectura. Inicia sesión localmente
en cada CLI. El repo no incluye estado de cuotas, sesiones, credenciales ni
mods personales `pelado-*`.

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
herdr-app check mods/dwm-usage
herdr-app status
```

El modelo de distribución está en `mods/dwm/model.js`; el controlador y sus
atajos están en `mods/dwm/main.js` y `keys.json`. `layouts/` define la
estructura visual. Para publicar esta guía también como GitHub Pages, configura
Pages para publicar desde la rama principal y la carpeta raíz: `index.md`
incluye este README como página de inicio.

La vista de cuotas está en `mods/dwm-usage/main.js`, la normalización en
`model.js` y la consulta a las CLIs en `collect.py`. `test/usage.test.js`
verifica lecturas ausentes/vencidas, porcentajes consumidos y ventanas.

## Desinstalar

Cambia primero a otro layout. Luego elimina `mods/dwm`, `mods/dwm-nav`,
`layouts/dwm.json`, `layouts/dwm-modern.json` y sus previews SVG, y quita las
secciones `layout:dwm` y `layout:dwm-modern` de `keys.json`. No restaures una
copia completa de teclas si hubo cambios posteriores.
Si activaste las cuotas, elimina también `mods/dwm-usage`. El binario opcional
y `~/.config/agent-usage-dwm` se instalan aparte; consérvalos si siguen en uso.
