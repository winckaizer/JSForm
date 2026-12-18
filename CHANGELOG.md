# Registro de Cambios (Changelog) - JSForm CLI

Todos los cambios notables en el framework **JSForm** se documentan en este archivo.
El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/) y este proyecto se adhiere a [Semantic Versioning (SemVer)](https://semver.org/lang/es/).

---

## [2.3.1] - 2026-12-18

### 📖 Documentación en `README.md`
* **Actualización de Guías de Componentes (v2.2 – v2.3):**
  * Se documentaron en `README.md` las nuevas capacidades de `MessageBox` (i18n, opciones `danger`/`labels`/`allowHtml`/`closeOnBackdrop`, XSS safe, ARIA y variables `--jsform-msgbox-*`), `DataGridView` (`openContextMenu` y Dark Mode) y `HttpClient` (`rejectOnError` y `globalErrorHandler` asíncrono con `context.retry()`).

---

## [2.3.0] - 2026-12-18

### 💬 Soporte i18n, Dark Mode, Seguridad XSS y Accesibilidad en `JSForm.MessageBox`
* **Internacionalización Nativa (`JSForm.i18n`):**
  * `MessageBox.show()` y `MessageBox.prompt()` ahora resuelven automáticamente las etiquetas de botones mediante `_t()` con claves `messagebox.ok`, `messagebox.cancel`, `messagebox.yes` y `messagebox.no`, manteniendo sus fallbacks actuales si no hay diccionario cargado.
  * Nuevo 5.º parámetro opcional `options = {}` en `MessageBox.show(title, message, buttons, icon, options)` con soporte para `labels` (override por llamada), `i18n` (claves personalizadas), `danger` (estilo destructivo `.jsform-btn-danger` en el botón principal), `allowHtml` (default `false`) y `closeOnBackdrop` (default `false`). También soportado en `MessageBox.prompt()`.
* **Variables CSS Light / Dark Mode (`JSForm.MessageBox.css`):**
  * Reemplazados todos los colores fijos por variables `--jsform-msgbox-*` (overlay, fondo, header/footer, bordes, texto, botones primario/secundario/peligro, input, radio y sombra) con defaults claros 100% retrocompatibles.
* **Seguridad XSS y Accesibilidad:**
  * Uso de `textContent` por defecto en `title` y `message` (solo `innerHTML` si `options.allowHtml === true`).
  * Atributos ARIA (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`), cierre con tecla `Escape` en `show()` y `prompt()` con limpieza de listeners, y `makeDraggable()` migrado a `addEventListener`/`removeEventListener` sin sobrescribir `document.onmousemove` ni `document.onmouseup`.

---

## [2.2.0] - 2026-12-18

### 🎨 Menú Contextual Flotante, Dark Mode en `DataGridView` e Interceptores Async en `HttpClient`
* **Menú Contextual Flotante en Portal (`DataGridView.openContextMenu` / `grid.openContextMenu`):**
  * Nueva API nativa para abrir menús de acciones por fila en un portal directo en `document.body` (`position: fixed`), evitando recortes por `overflow` del contenedor o del cuerpo desplazable de la tabla.
  * Incluye *flip* vertical automático cuando se aproxima al borde inferior del viewport, clamping horizontal y cierre automático ante clic externo, `Escape`, `scroll` o `resize` (con limpieza vía `AbortController` y cierre automático en `grid.destroy()`).
  * Cuando `height: 'auto'`, `.jsform-grid-container` aplica la clase `.jsform-grid-auto-height` (`overflow: visible` preservando los `border-radius` de toolbar/footer).
* **Compatibilidad Total con Dark Mode (`JSForm.DataGridView.css`):**
  * Reemplazado `#eaeef3` en `.jsform-grid-table th.sortable:hover` por `var(--jsform-grid-row-hover-bg, #eaeef3)`.
  * Reemplazado `#cbd5e1` en `.jsform-grid-page-btn:hover:not(:disabled)` por `var(--jsform-grid-border-hover-color, var(--jsform-grid-border-color, #cbd5e1))`.
  * Nuevas variables CSS para tematizar el menú contextual (`--jsform-grid-menu-bg`, `--jsform-grid-menu-shadow`, `--jsform-grid-danger`, `--jsform-grid-danger-hover-bg`) que heredan de las variables base del grid.
* **Soporte `rejectOnError` e Interceptores `async` en `JSForm.HttpClient.js`:**
  * Nueva opción opt-in `rejectOnError: true` (por petición, en `jsform.config.js` o vía `HttpClient.setRejectOnError(true)`), permitiendo capturar errores HTTP/red con `try/catch` en capas `async/await` sin romper la retrocompatibilidad (`false` por defecto retorna `null`).
  * `globalErrorHandler` ahora soporta funciones `async` y recibe `context.retry(overrideOptions)` y `context.retryCount`; retornar `{ handled: true, data }` resuelve transparentemente la petición original (ideal para refresco automático de JWT y reintento único ante HTTP 401).

---

## [2.1.1] - 2026-12-18

### 📖 Documentación en `README.md`
* **Visibilidad de `UserControl` y Arquitectura v2:**
  * Se actualizaron las secciones de *Características*, *Instalación* y *Estructura del Proyecto* en `README.md` para destacar `UserControl` (`app/controls/`), el modo `node_module` v2 y la configuración recomendada de `assets/css/main.css` preservando `custom-styles.css`.

---

## [2.1.0] - 2026-12-18

### 🧩 Controles Reutilizables `UserControl` (`app/controls/`)
* **Nueva Clase Base `JSForm.UserControl.js` (exportada en `jsform-cli` y `jsform-cli/usercontrol`):**
  * Permite crear componentes compuestos reutilizables (`.html` + `.designer.js` + `.control.js`) inspirados en `System.Windows.Forms.UserControl`, con soporte completo para **múltiples instancias simultáneas aisladas** en una misma pantalla.
  * **Aislamiento de DOM y Eventos:** `this.ref(name)`, `this.query(selector)` y `autoBindEvents()` operan estrictamente sobre el árbol raíz `this.root` de cada instancia (soportando `data-ref`, `id`, `cls_*` y fase de captura para `blur`/`focus`), con limpieza automática de listeners mediante `AbortController` al invocar `destroy()`.
  * **Props, Estado y Comunicación Hijo → Padre:** `this.props`, `this.state`, `setProps()`, `setState()`, ciclo de vida (`onMount`, `onUpdate`, `onDestroy`) y bus de eventos (`on`/`off`/`emit` con soporte automático para callbacks `props.on<Event>`).
  * **Caché de Plantillas + Inline:** Carga `${basePath}/app/controls/<Nombre>/<Nombre>.html` con caché en memoria (1 único `fetch` para N instancias) y soporta `static template` inline (ideal para Vite `?raw`).
  * **Montaje Declarativo Automático (`data-control`):** Registro con `UserControl.register(name, Clase)` o `Application.registerControl(name, Clase)` para montar `<div data-control="Nombre" data-props='{...}'></div>` automáticamente al cargar cualquier vista en `JSForm.Core.js`, con destrucción automática al navegar a otra vista.
* **Auto-Scaffolding en `compiler.js` (`jsform watch`):**
  * Ahora vigila también `app/controls/`, generando automáticamente `.html`, `.designer.js` (extiende `UserControl` con getters `this.ref(...)` y `Proxy` aislado) y `.control.js`.

---

## [2.0.1] - 2026-12-18

### 📝 Mejora en Guía y Prompt de Migración (`MIGRATION_V2.md`)
* **Preservación de Cascada CSS (`custom-styles.css`):**
  * Se actualizó `MIGRATION_V2.md` para importar `jsform-cli/styles/messagebox.css` y `jsform-cli/styles/datagridview.css` directamente desde `assets/css/main.css` antes de `@import './custom-styles.css';`, garantizando que los estilos personalizados de cada proyecto mantengan prioridad de cascada sobre los estilos base del framework.

---

## [2.0.0] - 2026-12-18

### 🚀 Arquitectura Dual `node_module` (ESM) + Verificación de Versión (`v2.0.0`)
* **Consumo Nativo como `node_module` (ESM):**
  * Nuevo punto de entrada `jsform-source/index.js` y mapa `"exports"` en `package.json`, permitiendo importar directamente desde `'jsform-cli'` (`Application`, `HttpClient`, `State`, `Control`, `MessageBox`, `DataGridView`, `i18n`, `Logger`, `setConfig`, `JSFORM_VERSION`) así como las hojas de estilo (`jsform-cli/styles/messagebox.css`, `jsform-cli/styles/datagridview.css`).
  * Desacoplamiento de `../jsform.config.js` mediante `JSForm.ConfigStore.js` (`setConfig`, `getConfig`, `Application.configure`, `Application.init({ config })`).
  * **100% Retrocompatible (Modo Dual):** Los proyectos legacy que mantienen `core/` copiado y llaman `Application.init()` sin argumentos cargan automáticamente `../jsform.config.js` por fallback dinámico.
  * Renombrado físico de `jsform-source/JSForm.state.js` a `jsform-source/JSForm.State.js` para consistencia estricta en sistemas Linux/Docker.
* **Verificación de Versión en Runtime y CLI:**
  * Nueva constante sincronizada automáticamente en `JSForm.Version.js` (`JSFORM_VERSION`), expuesta en `Application.version` y `window.__JSFORM_VERSION__`, con log en consola al iniciar (`🚀 JSForm Application Core vX.Y.Z initialized.`).
  * Nuevo comando **`jsform check`** (`jsform status`): detecta el modo del proyecto (`node_module` vs `core/` legacy), muestra la versión activa y consulta la última publicada en npm.
* **Compilador Centralizado en el CLI (`jsform watch`):**
  * Nuevo comando **`jsform watch`** para ejecutar el generador de `.designer.js` directamente desde `node_modules` sin requerir `core/compiler.js` en el proyecto (`chokidar` y `cheerio` incluidos como dependencias de `jsform-cli`).
* **Documentación de Migración:**
  * Nueva guía `MIGRATION_V2.md` con instrucciones paso a paso y prompt listo para migrar proyectos activos.

---

## [1.3.18] - 2026-12-17

### 🐧 Corrección de Imports Case-Sensitive para Linux / Docker (`JSForm.State.js`)
* **Compatibilidad con Sistemas de Archivos Case-Sensitive:**
  * Se corrigió la ruta de importación de `./JSForm.state.js` a `./JSForm.State.js` en `core/JSForm.i18n.js` y `core/JSForm.DataGridView.js`, coincidiendo exactamente con el nombre del archivo generado (`core/JSForm.State.js`).
  * Resuelve fallos de resolución de módulos en `vite build` / Rollup al compilar dentro de contenedores Linux (`node:22-alpine`, pipelines CI/CD).

---

## [1.3.17] - 2026-12-16

### 📦 Soporte Binario, Multipart y Progreso de Carga en `JSForm.HttpClient.js` (`CCR-JSFORM-001`)
* **Detección Automática de Cargas Binarias y `FormData`:**
  * Si `data` es una instancia de `FormData`, se asigna directamente al cuerpo sin `JSON.stringify` y se omite `Content-Type` para que el navegador genere automáticamente el `boundary` multipart.
  * Si `data` es `Blob` (incluyendo `File`), `ArrayBuffer` o `ArrayBufferView` (`Uint8Array`, etc.), se envían los bytes crudos conservando `customHeaders['Content-Type'] || data.type || 'application/octet-stream'`.
  * Soporte transparente para URLs prefirmadas absolutas (`http://` / `https://`) sin anteponer `apiConfig.baseUrl`.
* **Soporte de `options.responseType` (`'json' | 'blob' | 'text' | 'arrayBuffer'`):**
  * Con `responseType: 'blob'`, lee la respuesta binaria y retorna `{ blob, status, contentType, filename }` extrayendo `filename` desde `Content-Disposition` (incluyendo RFC 5987 `filename*`).
  * Ante errores HTTP (`!response.ok`) en cualquier `responseType`, intenta leer el cuerpo de error como texto y parsear JSON en `err.data` antes de invocar `globalErrorHandler` y el callback `error`.
* **Progreso de Subida (`options.onUploadProgress`) y Alias Semánticos:**
  * Cuando se provee `onUploadProgress(percent, loaded, total, event)`, utiliza `XMLHttpRequest` preservando `timeout`, `headers`, `credentials`, `beforeSend`, `success`, `error`, `complete` y `globalErrorHandler`.
  * Nuevos métodos de conveniencia: `HttpClient.upload(endpoint, data, options)` y `HttpClient.download(endpoint, options)`.

---

## [1.3.16] - 2026-12-07

### 🧩 Soporte `PascalCase` para Controladores y Diseñadores en `compiler.js` y `JSForm.Core.js`
* **Conversión `PascalCase` para Nombres Compuestos (`toPascalCase`):**
  * Los nombres de carpetas/vistas en `kebab-case` o `snake_case` (ej. `storefront-home`, `my_view`) ahora generan y resuelven clases `*Designer` y `*Controller` en `PascalCase` (`StorefrontHomeDesigner`, `StorefrontHomeController`), así como el `document.title` por defecto cuando la ruta no define `title`.
  * En `compiler.js`, los getters por ID y el panel raíz aceptan caracteres alfanuméricos en mayúscula (`/-([a-zA-Z0-9])/g`), con `rootPanelLookup` para resolver `${propName}Panel` y fallback a `${baseName}Panel`.
* **Resolución Unificada de Controladores (`JSForm.Core.js`):**
  * Se extrajeron los helpers privados `_extractControllerClass()` y `_resolveFromControllerLoader()` para unificar la carga desde `_routes`, `setControllerLoader` e imports dinámicos en `open()`, `init()` y `run()`, manteniendo retrocompatibilidad con el prefijo anterior y `export default`.

---

## [1.3.15] - 2026-11-02

### 🌐 Soporte para Subdirectorios Web (`basePath`) y Lazy-Loading Desacoplado (`setControllerLoader`) en `JSForm.Core.js`
* **Cargador Desacoplado Asíncrono (`Application.setControllerLoader`):**
  * Nueva API para registrar ganchos de carga asíncrona de controladores bajo demanda (`(viewName) => Promise<ControllerClass | Module | void>`).
  * Desacopla la resolución de controladores de la importación dinámica por template literals en disco, permitiendo compatibilidad total con empaquetadores como Vite, Rollup o Webpack mediante catálogos estáticos (ej. `forms.registry.js`).
  * Soporta retornos de clase directa, módulos ESM (`{ MiController }`, `{ default }`) o registro interno manual con `Application.register`.
  * Integrado de forma homogénea en `Application.open()`, en la restauración de rutas de `Application.init()` (Hot Reload en desarrollo) y en la resolución de layouts maestros en `Application.run()`.
* **Soporte de Despliegue en Subdirectorios Web (`AppConfig.router.basePath`):**
  * Normalización automática de `basePath` eliminando barras finales redundantes (`/\/+$/`) para evitar rutas con doble barra (`//`).
  * Anteposición dinámica de `basePath` en la carga de plantillas HTML (`_internalRun`), controladores dinámicos por convención (`open`, `init`), layouts maestros (`run`, `init`) y páginas de error personalizadas (`_showErrorPage`).
  * Resuelve fallos HTTP 404 al alojar aplicaciones en subcarpetas de servidores web como Apache o Nginx (ej. `http://localhost/mi-sistema/front/`).

---

## [1.3.14] - 2026-10-29

### ⚡ Soporte Nativo para Captura de Eventos `blur` y `focus` en `compiler.js`
* **Delegación de Eventos en Fase de Captura (`useCapture = true`):**
  * Conforme a la especificación W3C DOM, los eventos `blur` y `focus` no se propagan en la fase de burbujeo (`bubbles: false`). En versiones anteriores, la delegación automática en `rootElement.addEventListener(eventType, ...)` no interceptaba estos eventos en campos hijos.
  * Se actualizó la generación de código de `autoBindEvents()` tanto en la plantilla de directorios (`watcher.on('addDir')`) como en la compilación de vistas (`generateDesigner(htmlPath)`) para evaluar dinámicamente `const useCapture = (eventType === 'blur' || eventType === 'focus');` y pasarlo como 3er parámetro a `addEventListener`.
* **Soporte Completo para Métodos Auto-vinculados por ID y Clase:**
  * Métodos de controlador nombrados como `[id]_blur`, `[id]_focus`, `cls_[clase]_blur` y `cls_[clase]_focus` (ej. `txtEmail_blur`, `txtInput_focus`, `cls_custom_input_blur`) ahora se interceptan y enrutan de forma nativa sin requerir listeners manuales en `onReady`.
  * Los eventos con burbujeo estándar (`click`, `change`, `input`, `keydown`, etc.) continúan ejecutándose en la fase de burbujeo habitual (`useCapture: false`).

---

## [1.3.13] - 2026-10-26

### 📦 Desacoplamiento de Ámbitos y Protección Anti-Zombie en `JSForm.State.js`
* **Ámbitos de Almacenamiento Explícitos (`State.get(key, storageScope)`):**
  * Soporte para recuperar valores especificando el ámbito requerido (`'session'`, `'local'`, `'memory'`).
  * Al solicitar `'session'`, la consulta se restringe estrictamente a `sessionStorage`, impidiendo que al expirar o cerrar la pestaña se revivan credenciales caducadas ("Zombie State") desde `localStorage`.
  * Mantiene 100% retrocompatibilidad con la cascada clásica (`memory` -> `session` -> `local`) cuando `storageScope` no se especifica.
* **Limpieza Cruzada Anti-Colisión (`State.set`):**
  * Al persistir una clave con ámbito `'session'`, se purga automáticamente la clave residual en `localStorage` (y viceversa), evitando desfases de datos cuando una variable cambia su ciclo de vida.
  * Al guardar en `'memory'` (o `false`), limpia proactivamente de ambos depósitos en el navegador.
* **Tolerancia a Cadenas No-JSON (Safe Parsing):**
  * El parseo de datos se encapsula en `try/catch`, devolviendo el string original en lugar de arrojar un `SyntaxError` si una entrada en storage contiene texto plano no serializado como JSON.
* **Purga Segura con Prefijos en `State.clear()`:**
  * Al limpiar todo el estado (`State.clear()`), se eliminan exclusivamente las claves pertenecientes al framework (`jsform_*`), preservando variables de analítica, tokens de terceros o datos de otras aplicaciones en el mismo dominio.
* **Nuevos Métodos Auxiliares:**
  * `State.has(key, storageScope)`: Comprobación booleana de existencia de clave.
  * `State.remove(key, storageScope)`: Alias semántico para eliminación puntual.
  * Helper `_getStorage` con captura de excepciones para evitar caídas en navegación privada o iframes con políticas de seguridad restrictivas (`SecurityError`).

---

## [1.3.12] - 2026-10-23

### 🗺️ Sistema Declarativo de Rutas, Metadatos y Navigation Guards Asíncronos (`JSForm.Core.js`)
* **Catálogo Declarativo de Rutas (`Application.registerRoutes`):**
  * Permite registrar colecciones de rutas con `name`, `path`, `form`, `title` y objeto de metadatos `meta` (roles permitidos, módulos requeridos, autenticación, etc.).
  * Indexación y resolución unificada O(1) permitiendo navegar por nombre de vista (`'Facturacion'`), nombre de ruta, o path relativo (`'/facturacion'`).
  * Generación transparente de rutas virtuales para vistas ad-hoc por convención (`Application.open('MiVista')`), garantizando 100% retrocompatibilidad.
  * Extracción y soporte nativo para parámetros de consulta (query strings: `to.query`) y parámetros de controlador (`to.params`).
* **Pipeline de Navigation Guards Enriquecidos (`Application.addNavigationGuard` / `Application.setNavigationGuard`):**
  * Nueva firma enriquecida `(to, from, context)` con soporte síncrono y asíncrono (Promise).
  * Objeto de contexto con token de cancelación `abortSignal` (`AbortController`) y `timestamp`.
  * Detección automática y retrocompatibilidad total con la firma clásica `(toView, fromController)`.
  * Respuestas soportadas: booleano (`true`/`false`), string de redirección, u objeto detallado `{ allow: false, redirect?: string, reason?: string, state?: any }`.
  * Control y captura segura de excepciones no controladas en guards sin romper el ciclo de vida de la aplicación.
* **Hook Global de Denegación (`Application.onNavigationDenied`):**
  * Suscripción a eventos de navegación cancelada o denegada (`{ to, from, reason, state, timestamp }`), facilitando telemetría, auditoría de seguridad y retroalimentación visual al usuario (toasts/notificaciones).
* **Control de Concurrencia y Sincronización Blindada del Historial:**
  * Cancelación de navegaciones en curso mediante `AbortController` al generarse clics rápidos consecutivos, evitando condiciones de carrera en promesas de guards lentos.
  * Reversión silenciosa mediante `history.replaceState` cuando una navegación iniciada por botones *Atrás/Adelante* o edición de hash es denegada, impidiendo desincronización visual en la URL o bucles de historial.
  * Detección y mitigación automática de bucles infinitos de redirección hacia la misma ruta.
  * Soporte para actualización automática del título de la pestaña (`document.title`) a partir de `route.title`.
* **Nuevos Métodos y Propiedades de Acceso:**
  * `Application.currentRoute` / `Application.getCurrentRoute()`: Retorna el snapshot de la ruta activa.
  * `Application.navigateToForm(formName, params)`: Alias retrocompatible de `Application.open`.

---

## [1.3.11] - 2026-10-16

### 🛡️ Seguridad y Módulo Core `JSForm.Logger` (OWASP Top 10)
* **Nuevo Módulo `core/JSForm.Logger.js`:**
  * Implementación de la clase singleton `Logger` con intercepción transparente y no destructiva de `window.console` (`log`, `info`, `debug`, `warn`, `error`).
  * Conserva las funciones originales en `Logger._nativeConsole` y provee `Logger.restore()` para restablecer la consola si se requiere.
* **Sanitización Recursiva Profunda (`Logger.sanitize`):**
  * Enmascaramiento automático de claves sensibles (`password`, `token`, `secret`, `jwt`, `cvv`, `pin`, `creditcard`, `authorization`, etc.) reemplazándolas por `[PROTECTED]`.
  * Detección y enmascaramiento de cadenas con formato de tokens JWT (`ey...`) y cabeceras `Bearer ey...`.
  * Protección contra referencias circulares mediante `WeakSet`.
  * Tratamiento especial para instancias de `Error`: preserva propiedades nativas (`name`, `message`, `stack`) mientras sanitiza propiedades adicionales adjuntas (ej. `err.data`).
  * Omisión de nodos del DOM (`HTMLElement`) para evitar iteraciones masivas de propiedades en el navegador.
* **Control por Entorno (`environment`):**
  * En entorno de producción (`environment === 'production'`), silencia automáticamente logs informativos (`log`, `info`, `debug`) y permite únicamente advertencias y errores (`warn`, `error`), siempre sanitizados.
  * En desarrollo (`environment === 'development'`), permite todos los niveles de log aplicando sanitización continua.
* **Integración en el Núcleo:**
  * Conectado automáticamente como primerísima instrucción en `Application.init()` (`core/JSForm.Core.js`), blindando todas las aplicaciones por defecto sin requerir cambios en el código existente.
  * Configuración extensible en `jsform.config.js` bajo la sección `security` (`sanitizeLogs`, `sensitiveKeys`, `maskString`).
  * Incorporado en el empaquetado del CLI (`scripts/build-fw.js`) y en la distribución/actualización (`bin/index.js`).

---

## [1.3.10] - 2026-10-15

### ⚡ Motor de Reflexión y Auto-Delegación de Eventos (`compiler.js`)
* **Soporte para Herencia de Controladores (POO):**
  * `autoBindEvents()` ahora recorre la cadena completa de prototipos de la clase (`while (currentProto && currentProto !== Object.prototype)`), permitiendo que controladores que extiendan de clases base (ej. `BaseCRUDController`, `BaseModuleController`) conserven la vinculación automática de todos sus eventos heredados.
* **Resolución Flexible de Clases CSS:**
  * La delegación por convención `cls_xxx` ahora busca coincidentes contra `.` + targetName (`.cls_btn_accion`), además de `.kebab-case` (`.btn-accion`) y `.snake_case` (`.btn_accion`), evitando fallas cuando el elemento HTML lleva la clase literal con el prefijo `cls_`.
* **Resolución de Elementos Hijos e Inline:**
  * Garantiza que el segundo argumento `targetElement` recibido en los controladores (`this[method](e, targetElement)`) corresponda siempre al elemento anfitrión contenedor al pulsar sobre iconos internos, svgs o etiquetas `<span>`.

---

## [1.3.9] - 2026-10-11

### 💬 Diálogo Modal de Entrada (`MessageBox.prompt`)
* **Entrada de Datos Asíncrona y Estilizada:**
  * Se implementó el método estático `MessageBox.prompt(title, message, defaultValue, options)` en `core/JSForm.MessageBox.js` como alternativa moderna, no bloqueante y visualmente integrada a `window.prompt()`.
  * Retorna una `Promise<string|null>` que resuelve con el texto introducido al confirmar o `null` si el usuario cancela o cierra el diálogo.
* **Opciones y Validación:**
  * Soporta `inputType` (`text`, `password`, `email`, `number`), `placeholder`, `defaultValue`, `okText`, `cancelText`, `icon` y validación `required` con resaltado `.is-invalid` en tiempo real.
* **Ergonomía de Teclado y UX:**
  * Soporte nativo para confirmar con `Enter` y cancelar con `Escape`.
  * Enfoque automático y selección del texto inicial al abrir.
  * Ventana completamente arrastrable (`makeDraggable`).
* **Estilos y Clases de Botones (`JSForm.MessageBox.css`):**
  * Clases explícitas `.jsform-btn-primary` y `.jsform-btn-secondary` para desacoplar el orden de botones en el footer del selector `:first-child`.
  * Estilos adaptables para `.jsform-prompt-input`, estados de foco y validación.

---

## [1.3.8] - 2026-10-02

### 🌐 Soporte para Método HTTP PATCH (`HttpClient.patch`)
* **Peticiones Parciales REST:**
  * Se agregó el método estático `HttpClient.patch(endpoint, data, options)` para soportar actualizaciones parciales en APIs REST modernas (Spring Boot, NestJS, Laravel, etc.).
  * Hereda automáticamente toda la arquitectura de interceptores, timeout, cabeceras personalizadas y `globalErrorHandler`.

### 🧭 Navegación Desacoplada (`Application.open` / `Application.navigate`)
* **Navegación Dinámica por Convención:**
  * Se implementó `Application.open(viewName, parameters)` y su alias `Application.navigate(viewName, parameters)`.
  * Permite cambiar de pantalla pasando el nombre de la vista (ej. `Application.open('Dashboard')`) resolviendo dinámicamente el controlador desde el mapa de rutas o por convención (`/app/forms/[View]/[View].controller.js`), eliminando la necesidad de importar controladores manualmente en toda la aplicación.

### 🛡️ Guards de Navegación y Manejo Seguro de Historial (`popstate` / `bfcache`)
* **Protección de Rutas Previa al DOM (`Application.setNavigationGuard`):**
  * Se implementó el sistema de Navigation Guards (Middleware de Rutas) con `Application.setNavigationGuard(async (toView, fromController) => boolean | string)`.
  * La validación se ejecuta **antes** de evaluar layouts o inyectar cualquier HTML en el DOM, resolviendo definitivamente el problema de pantallas fantasma o fuga visual de datos en rutas protegidas.
* **Manejo Seguro del Botón "Atrás" (`popstate`):**
  * Al pulsar "Atrás" después de cerrar sesión, el guard intercepta la navegación, reescribe el historial con `window.history.replaceState` y redirige de inmediato a la vista pública (ej. `Login`), sin renderizar la vista protegida.
* **Protección contra Caché de Navegación (`bfcache` / `pageshow`):**
  * Se agregó soporte para detectar restauraciones de memoria congelada (`pageshow`, `event.persisted`), re-evaluando el guard y forzando la redirección limpia si la sesión ya no está activa.
* **Auto-Routing Seguro en Desarrollo:**
  * Al iniciar la aplicación o recargar una URL profunda, el guard valida el acceso antes de restaurar rutas protegidas desde el `pathname`.

---

## [1.3.7] - 2026-09-16

### 🛡️ Manejador Global de Errores e Interceptor de Respuestas en HttpClient
* **Control Centralizado de Sesión y Errores (401, Mantenimiento y Variables de Backend):**
  * `HttpClient` ahora ejecuta automáticamente el `globalErrorHandler` configurado en `jsform.config.js` (o a nivel de API específica en `api[apiKey].errorHandler`) para todas las peticiones sin importar si la petición individual tiene un callback `error` local.
  * Si el manejador global retorna `true`, el error se considera resuelto/consumido (ej. redirección automática a Login o refresco de token), evitando disparar mensajes o alertas locales redundantes.
* **Validador de Respuestas de Negocio (`validateResponse`):**
  * Permite interceptar respuestas que devuelven código HTTP 200 pero cuyo cuerpo JSON incluye indicadores de error (ej: `{ success: false, code: 401, message: "Sesión vencida" }`), enrutándolas automáticamente al flujo de error global.
* **Opciones Avanzadas por Petición:**
  * Opción `skipGlobalError: true` para ignorar el manejador global en peticiones específicas que requieran aislamiento silencioso.
  * Opción `forceLocalError: true` para obligar a que el callback `error` local se ejecute aun cuando el error haya sido manejado globalmente.
  * Soporte para `validateResponse` y `errorHandler` específicos por llamada individual.
* **Configuración en Caliente (Runtime):**
  * Métodos estáticos `HttpClient.setGlobalErrorHandler(fn)` y `HttpClient.setResponseValidator(fn)`.

---

## [1.3.6] - 2026-09-11

### 🧩 Mejoras en JSForm.Control (Creación desde Strings HTML)
* **Instanciación desde Cadenas HTML (`Control.fromHtml` / `Control.fromString`):**
  * Ahora es posible crear elementos y estructuras HTML complejas directamente desde una cadena de texto (ej. `"<table><tr><td>hola</td></tr></table>"`, cards, diálogos, etc.) utilizando el parser de `<template>` nativo del navegador.
  * El constructor `new Control(htmlOrTag, id, options)` detecta automáticamente si el primer argumento es un string HTML o un nombre de etiqueta tradicional.
* **Métodos de Búsqueda y Manipulación Encadenables:**
  * Métodos `find(selector)` y `findAll(selector)` para consultar elementos dentro del control recién creado.
  * Métodos encadenables `on(event, handler)`, `off(event, handler)`, `addClass(...)`, `removeClass(...)`, `toggleClass(...)` y `append(...)`.
  * `renderTo(parent)` ahora soporta inyectar en selectores por ID, elementos DOM o instancias de otro `Control`.

---

## [1.3.4] - 2026-09-10
## [1.3.5] - 2026-09-10

### ⏳ Spinner y Estado de Carga Nativo en DataGridView
* **Overlay y Animación de Carga (Vanilla CSS):**
  * Se implementó un overlay con desenfoque de fondo (`backdrop-filter`) y una tarjeta central con un spinner circular animado y mensaje descriptivo (`loadingMessage`).
* **Integración Automática con Modo Servidor (`serverSide: true`):**
  * La animación de carga se activa automáticamente al cambiar de página (`goToPage`), cambiar el tamaño de filas (`setPageSize`), ordenar columnas (`handleSort`), realizar búsquedas (`applySearch`) o recargar la tabla (`reload`), y se oculta de inmediato al recibir los datos vía `setRemoteData(...)`.
* **Control Programático para Modo Local y Asíncrono:**
  * Métodos `grid.showLoading([mensaje])`, `grid.hideLoading()` y `grid.isLoading()`.
  * `grid.setData(...)` y `grid.setRemoteData(...)` ocultan automáticamente el spinner al actualizar los registros.
* **Opción de Carga Inicial (`loading: true`):**
  * Permite que el grid se monte mostrando el spinner inmediatamente mientras se espera la primera respuesta del servidor.
* **Soporte de Internacionalización (i18n):**
  * Texto de carga traducible reactivamente mediante la clave `datagrid.loading` (por defecto: *"Cargando registros..."*).

### 🐛 Correcciones y Estabilidad
* **Corrección de Sintaxis en `handleSort` (`async`):**
  * Se corrigió la declaración del método `handleSort(field)` agregando la palabra clave `async`, solucionando el error `SyntaxError: await is a reserved identifier / Unexpected reserved word` que impedía la carga del módulo en el navegador al invocar callbacks asíncronos en modo `serverSide`.

---

## [1.3.3] - 2026-09-09

### 🌐 Internacionalización (i18n) en DataGridView
* **Soporte Reactivo de Idiomas en Tiempo Real:**
  * Integración nativa con `JSForm.i18n` y `JSForm.State`. La tabla se suscribe automáticamente a cambios en la clave `'jsform_lang'` y actualiza su interfaz al instante sin reiniciar la página actual, la búsqueda ni los datos.
* **Traducción de Encabezados de Columnas (`col.i18n`):**
  * Cada columna ahora puede definir una clave de traducción opcional (ej: `{ field: 'nombre', header: 'Nombre', i18n: 'users.columns.name' }`). Si la clave existe en el archivo de idioma cargado se traduce dinámicamente; si no, utiliza el `header` o `field` como respaldo seguro.
* **Textos de Controles y Paginación Localizados:**
  * Traducción dinámica del selector de filas ("Mostrar" / "filas"), placeholder del buscador, botón de limpieza de búsqueda ("Limpiar búsqueda"), mensaje de tabla vacía ("No hay registros disponibles"), indicador de paginación con interpolación de variables ("Mostrando {start} a {end} de {total} registros...") y tooltips accesibles en botones de navegación ("Primero", "Anterior", "Siguiente", "Último").
* **Mapeo de Claves Personalizable (`options.i18n`):**
  * Permite personalizar o mapear las claves del diccionario según la estructura JSON del proyecto.
* **Ciclo de Vida Limpio:**
  * Al llamar a `grid.destroy()`, la suscripción a cambios de idioma se cancela automáticamente para evitar fugas de memoria en aplicaciones SPA.

### 🎨 Mejoras de Interfaz y Usabilidad en DataGridView
* **Reubicación Ergonómica del Selector de Filas:**
  * El control de cantidad de filas por página (*"Mostrar X filas"*) se trasladó de la parte superior izquierda al pie de página inferior (`footer`), ubicándose directamente al lado del indicador de registros (*"Mostrando X a Y de Z registros..."*).
* **Barra Superior Limpia y Despejada:**
  * La cabecera superior ahora alberga exclusivamente el buscador universal alineado a la derecha. Si el buscador se deshabilita (`searching: false`), la barra superior no se renderiza, maximizando el área visual de datos.
* **Agrupación Coherente en el Pie de Página:**
  * Todos los controles de navegación, conteo y tamaño de página residen ahora en un único contenedor inferior responsivo (`.jsform-grid-footer`), optimizando la experiencia de usuario y reduciendo el ruido visual en la cabecera.

---

## [1.3.1] - 2026-09-08
## [1.3.2] - 2026-09-08

### 🚀 Novedades en DataGridView
* **Buscador Universal Multicolumna (Local y Backend):**
  * **Modo Local:** Filtra instantáneamente en tiempo real buscando coincidencias en todas las columnas de la tabla (tanto en valores crudos como en celdas renderizadas).
  * **Modo Backend / Remoto:** Envía el término de búsqueda a tu API a través de `onPageChange(page, pageSize, query)` o `onSearch(query, page, pageSize)`.
* **Opción `searchOnEnter: true` (Evita saturación del servidor):**
  * Permite configurar el buscador para que solo ejecute la consulta al presionar la tecla **Enter** (o limpiar la búsqueda), ideal para bases de datos pesadas o endpoints con millones de registros.
* **Control de Debounce Configurable (`searchDebounce`):**
  * En modo automático, espera el tiempo configurado (por defecto 300ms) a que el usuario termine de escribir antes de enviar la petición al servidor.
* **Métodos Programáticos y UI Mejorada:**
  * Métodos `grid.search('query')`, `grid.getSearchTerm()` y `grid.clearSearch()`.
  * Botón de borrado rápido (`✕`) integrado dentro del input de búsqueda.

---

## [1.3.0] - 2026-09-07

### 🚀 Novedades y Características Principales
* **Nuevo DataGridView 100% Nativo (Vanilla JS):**
  * Se eliminó por completo la dependencia externa de `jQuery` y `DataTables.js` desde CDN.
  * El componente ahora es ultra liviano, carga de forma instantánea y sigue la filosofía nativa de JSForm.
* **Hoja de Estilos Propia (`JSForm.DataGridView.css`):**
  * Diseño limpio, moderno y responsive con soporte para temas claros y oscuros.
  * Clases para filas intercaladas (`striped`), efecto `hover`, sticky headers (encabezados fijos con scroll vertical) y paginador estilizado.
* **Paginación Flexible (Local y Backend):**
  * **Modo Local:** Paginación, ordenación y búsqueda automática en memoria a partir de un array en `dataSource`.
  * **Modo Backend / Remoto (`serverSide: true`):** Integración sencilla con APIs mediante `grid.setRemoteData({ data, total, page, pageSize })` y el callback `onPageChange(page, pageSize)`.
* **Persistencia de Página y Recarga Inteligente:**
  * Métodos `reload()`, `getCurrentPage()`, `getPageSize()` y `getTotalPages()`.
  * `setData(newData)` ahora conserva la página actual por defecto tras guardar o editar registros sin reiniciar a la página 1.
* **Renderers Personalizados:** Soporte para renderizar HTML dinámico en celdas (botones de acción, badges de estado, formatos especiales) mediante la función `render: (value, row, index) => '...'`.
* **Buscador Rápido y Selector de Filas:** Búsqueda en tiempo real por texto (`searching: true`) y selector configurable de filas por página (`5, 10, 25, 50, 100`).

---

## [1.2.2] - 2026-09-07

### 🛠️ Mejoras y Depuración
* **Nueva Pantalla de Error `510.html` (Fallo de Controlador):**
  * Diseño moderno estilo *Dev Overlay* oscuro.
  * Inyección dinámica de variables de error (`{{ERROR_VIEW}}`, `{{ERROR_MESSAGE}}`, `{{ERROR_STACK}}`).
  * Muestra el **Stack Trace** completo y sugerencias de depuración en pantalla.
* **Fin a las Redirecciones Ciegas:** Al fallar la importación, sintaxis o inicialización de un controlador durante el desarrollo, JSForm detiene el flujo y muestra el error exacto en lugar de redirigir silenciosamente al Login.

---

## [1.2.1] - 2026-09-03

### 🔧 Correcciones
* **Compatibilidad Kebab-Case <-> CamelCase en IDs Dinámicos:**
  * El `Proxy` ahora convierte automáticamente propiedades en camelCase a kebab-case (`this.appElemento` $\leftrightarrow$ `id="app-elemento"`).
  * El motor de eventos `autoBindEvents` enlaza métodos como `appElemento_click` a elementos con guiones en su ID (`#appElemento, #app-elemento`).

---

## [1.2.0] - 2026-09-02

### 🚀 Novedades y Mejoras del Compilador
* **Propiedades Vivas (Getters ES6 en `.designer.js`):**
  * Los IDs del HTML ahora generan `get miElemento() { return document.getElementById('miElemento'); }`, garantizando autocompletado en VS Code (IntelliSense) y eliminando referencias huérfanas al recargar HTML con `innerHTML`.
* **Proxy Dinámico de Respaldo:** Acceso directo a elementos creados 100% por JavaScript que no existían en el `.html` original (`this.miElementoDinamico`).
* **Auto-Binding de Eventos con Delegación:**
  * Tanto los IDs (`btnGuardar_click`) como las clases (`cls_`) usan delegación de eventos en el contenedor de la vista. Los elementos inyectados dinámicamente responden a eventos sin necesidad de re-enlazar.
* **API Pública `Application.showError(status, target)`:** Método oficial para invocar páginas de error (400, 404, 500) programáticamente desde cualquier controlador.

---

## [1.1.8] - 2026-08-25

### 🚀 Novedades
* **Selector Nativo `this.query(selector)`:** Selector de elementos restringido al DOM de la vista actual (estilo `$('.clase')`, pero devolviendo un `Array` estándar de Vanilla JS).
* **Auto-Binding por Clase (`cls_`):** Convención de métodos como `cls_menu_item_click(e, targetElement)` para enlazar grupos de elementos por clase CSS.

---

## [1.1.0] - [1.0.0] - Versiones Iniciales

### 🌟 Arquitectura Base de JSForm
* **Patrón Code-Behind:** Separación estricta de responsabilidades (`.html`, `.designer.js`, `.controller.js`).
* **Enrutador SPA y Layouts:** Sistema de navegación cliente con soporte para páginas maestras (Master Pages/Layouts).
* **Hot Reload y Restauración de Sesión:** Mantiene la vista activa al refrescar el navegador en desarrollo.
* **Componentes del Núcleo:**
  * `JSForm.MessageBox`: Ventanas modales y cuadros de diálogo asíncronos (`alert`, `confirm`, `prompt`).
  * `JSForm.HttpClient`: Cliente HTTP para peticiones RESTful.
  * `JSForm.State`: Gestor de estado global reactivo.
  * `JSForm.i18n`: Servicio declarativo de internacionalización multi-idioma.
* **Herramientas CLI:** Comandos `jsform init` y `jsform update` para crear y mantener proyectos.

