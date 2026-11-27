# Herdr App DWM

Dos layouts de Herdr App inspirados en dwm: master/stack para los terminales de la pestaña activa, con controles compactos y navegación por teclado.

![Herdr App DWM](preview.png)

## What you see

**dwm**: barra de controles de 42 px, barra de pestañas nativa de 32 px y área de terminales debajo. Master a la izquierda (55% inicialmente); stack de alturas iguales a la derecha, con 4 px entre terminales. El foco usa el color accent del tema.

**dwm-modern**: dos filas superiores de 34 px para spaces y agentes, con scroll horizontal y controles clickeables; la primera deja espacio para los botones de ventana de macOS. Sin sidebar. Debajo, pestañas nativas de 42 px cuando hay más de una, terminales con 8 px de separación y esquinas de 10 px, y un pie de 28 px. `[]=` y `[M]` quedan abajo a la izquierda; el resto del pie muestra estado.

## How it behaves

En ambos layouts, todos los terminales de la pestaña activa se muestran en tiled: master a la izquierda y stack a la derecha. Monocle muestra solo el terminal seleccionado. El foco usa un borde accent. Cada terminal nuevo se promueve al master; cerrar elimina solo el terminal seleccionado. Orden, modo y proporción se conservan por pestaña. La proporción del master cambia en pasos de 5 puntos, limitada a 20–80%.

El mod acepta `props.exit_monocle_on_navigation` (booleano; por defecto `false`). Si es `true`, navegar al terminal anterior o siguiente desde monocle vuelve a tiled; cada layout puede configurarlo en el bloque del mod `dwm`.

En Modern, seleccionar un space cambia el contexto y seleccionar un agente le da foco. Los puntos de color siguen el estado del agente (`working`, `blocked`, `done`, `idle`) y el estado agregado del space. El orden de agentes conserva el orden ya publicado por otros mods, elimina los que ya no existen y añade los nuevos al final. `Ctrl+1…9` selecciona por ese orden.

La barra de pestañas se oculta cuando el space tiene una sola pestaña. El minimalista muestra todos los controles en la barra; Modern solo deja visibles tiled y monocle. Los otros controles se operan con los atajos del README.

## Built from

`layouts/dwm.json` compone `dwm-bar`, `dwm-tabs` y `dwm-work`. `layouts/dwm-modern.json` compone el mod propio `dwm-nav`, la barra de pestañas y estado, y la zona de trabajo.

`mods/dwm/main.js` es el controlador compartido: lee `panes()`, `focused()`, `spaces()` y `shared()`, escucha atajos con `nextCommand()`, persiste por pestaña con `setShared()` y actualiza el árbol de bloques mediante `layout.set`. `mods/dwm/model.js` reconcilia el orden de terminales y genera árboles `row`, `column` y `stack`.

`mods/dwm-nav/main.js` presenta spaces y agentes en Modern; usa `spaces()`, `agents()`, `focused()`, `theme()`, `setAgentOrder()` y `run()` para selección. Modern usa `pelado-tabs` y `pelado-status` cuando existen; el instalador cambia esos dos bloques por `tabs` y `workspace-status` si no están instalados. El tema `pelado-nerd` también es opcional.

OpenCode y Claude se lanzan como programas configurados por las rutas `~/.opencode/bin/opencode` y `~/.local/bin/claude`, mediante `pane.split` con `argv`. Los mods no usan `exec`, `hc`, red, HTML, CSS ni acceso a archivos.

## Watch out

Los terminales de composición son bloques visuales, no panes nativos. Los controles DWM operan sobre los panes originales usando IDs explícitos. Una pestaña con panes de mods vuelve a la vista nativa para no ocultarlos. Al cambiar a otro layout se ven los splits nativos originales; DWM no los reescribe.

El layout muestra los terminales de la pestaña activa, no todos los tabs simultáneamente. El estado persistido no implementa tags de dwm. No hay ventanas flotantes, múltiples masters, presets ni favoritos. Arrastrar un divisor no cambia la proporción guardada; usa los atajos DWM.

Los atajos son macOS y reemplazan acciones globales de panes solo mientras uno de los dos layouts está activo. `Cmd+Shift+C` reemplaza `tab.new` solo en esos layouts. En otra instalación, revisa conflictos con bindings de `terminal` o `mod:*`. OpenCode y Claude requieren estar en las rutas indicadas o ajustar argv en `mods/dwm/main.js`.

## Done when

`npm test`, `herdr-app check mods/dwm` y `herdr-app check mods/dwm-nav` pasan. En un espacio temporal, crear tres terminales muestra master/stack; monocle muestra uno; navegar cambia el foco; promover cambia el master; ajustar el ancho cambia su proporción; cerrar elimina solo el seleccionado. En Modern, spaces y agentes se pueden seleccionar desde las filas superiores. `herdr-app status` no informa errores.
