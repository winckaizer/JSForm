# JSForm CLI

![NPM Version](https://img.shields.io/npm/v/jsform-cli.svg)
![License](https://img.shields.io/npm/l/jsform-cli.svg)

**JSForm: La arquitectura y productividad de Windows Forms, ahora en la web con Vanilla JS.**

Este proyecto es un framework SPA (Single Page Application) y una herramienta de línea de comandos (CLI) diseñada para desarrolladores que aman la simplicidad y la estructura del desarrollo de escritorio (como WinForms/.NET) y quieren llevar esa experiencia al desarrollo web moderno.

## ✨ Filosofía

JSForm rechaza la tendencia de mezclar lógica y vista en un solo archivo (como JSX). En su lugar, promueve una estricta separación de responsabilidades con su arquitectura "Code-Behind":

*   **Vista (`.html`)**: HTML puro y semántico.
*   **Diseñador (`.designer.js`)**: Un archivo auto-generado que mapea los elementos del DOM mediante **Getters en vivo** y un **Proxy inteligente**. ¡Olvídate de `getElementById` y de referencias rotas cuando recargas contenido con `innerHTML`!
*   **Controlador (`.controller.js`)**: Tu lógica de negocio pura. Hereda del diseñador, lo que permite el acceso a los controles (`this.miBoton`) y el enlazado automático de eventos.

```javascript
// En app/forms/Login/Login.controller.js
import { LoginDesigner } from './Login.designer.js';

export class LoginController extends LoginDesigner {
    constructor() {
        super(); // ¡El Diseñador inicializa los controles y eventos por ti!
    }

    // Se ejecuta automáticamente al hacer click en el elemento con id="btnLogin"
    // ¡Funciona incluso si el botón fue cargado dinámicamente o reemplazado!
    btnLogin_click(e) {
        alert("Login pulsado");
    }
}
```

## 🚀 Características

*   **CLI Integrada**: Genera proyectos, módulos y componentes con un solo comando.
*   **Auto-Scaffolding (`app/forms` y `app/controls`)**: Crea automáticamente la estructura de vistas (`.html`, `.designer.js`, `.controller.js`) y de **UserControls** reutilizables (`.html`, `.designer.js`, `.control.js`).
*   **`UserControl` Reutilizables (estilo WinForms / React)**: Crea tus propios componentes compuestos en `app/controls/` con múltiples instancias aisladas en una misma pantalla, `props`, `state`, ciclo de vida (`onMount`, `onUpdate`, `onDestroy`), eventos hacia el padre (`emit`/`on`), caché de plantillas y montaje declarativo (`<div data-control="...">`).
*   **Consumo como `node_module` (v2) + Modo Dual**: Instala el framework como dependencia estándar (`npm install jsform-cli`), verifica la versión activa (`npx jsform check`, `Application.version`) y ejecuta el compilador con `npx jsform watch` sin necesidad de mantener una carpeta `core/`.
*   **Propiedades Vivas (Getters + Proxy Híbrido)**: Mapeo automático de elementos por ID con autocompletado en tu editor (IntelliSense) y soporte para elementos inyectados dinámicamente con JavaScript.
*   **Auto-Binding de Eventos con Delegación**: Enlaza eventos del DOM a métodos del controlador por convención de nombres. Gracias a la delegación de eventos, funcionan siempre, incluso si los elementos se inyectan o reemplazan dinámicamente después.
    *   **Por ID:** `btnGuardar_click(e, el)` se enlaza a `<button id="btnGuardar">`.
    *   **Por Clase:** `cls_menu_item_click(e, el)` se enlaza a `<div class="menu-item">`, `.menu_item` o `.cls_menu_item`, enviando el elemento específico como segundo parámetro (incluso si se hace clic sobre elementos hijos como iconos o spans).
    *   **Soporte para Eventos de Captura (`blur` / `focus`):** Conforme al estándar DOM W3C, los eventos `blur` y `focus` no burbujean (`bubbles: false`); el motor los delega automáticamente en fase de captura (`useCapture: true`), permitiendo definir métodos como `txtEmail_blur(e, el)` o `cls_input_focus(e, el)` con total transparencia.
    *   **Soporte para Herencia (POO):** Reconoce automáticamente métodos de eventos declarados en clases base (ej. `BaseCRUDController`), recorriendo la jerarquía completa de prototipos.
*   **Selector Integrado (`this.query`)**: Selecciona múltiples elementos de forma nativa dentro de tu vista. Funciona como un `$('.clase')` de jQuery pero devuelve un `Array` puro de Vanilla JS, restringido al DOM de tu componente actual.
*   **Componentes Reutilizables**: Incluye `MessageBox`, `DataGridView` (tabla de datos nativa con paginación local y remota) y un `HttpClient`.
*   **Compilación para Producción**: Integrado con Vite para empaquetar, minificar y ofuscar tu aplicación con `npm run build`.
*   **Soporte para Layouts/Master Pages**: Define una vista principal y carga las vistas hijas dentro de ella.
*   **Hot Reload Inteligente**: Al refrescar el navegador, restaura la vista actual, incluyendo su layout.
*   **Internacionalización (i18n)**: Soporte integrado para múltiples idiomas de forma declarativa.
*   **Gestor de Estado Global**: Un `State` manager simple y reactivo para compartir datos entre componentes.
*   **Manejo de Errores**: Muestra páginas de error personalizables (400, 404, 500, 510) automáticamente ante fallos de carga o excepciones en controladores (con vista detallada de stack trace y sin redirecciones ciegas) o manualmente desde tus controladores con `Application.showError(status)`.
*   **Seguridad y Sanitización de Logs (OWASP Top 10)**: Intercepta `window.console` de forma transparente y no destructiva mediante `JSForm.Logger`, protegiendo automáticamente datos sensibles (contraseñas, tokens JWT, CVV, tarjetas) y silenciando logs informativos en entornos de producción.
*   **Cero Dependencias (en el cliente)**: El framework en sí es Vanilla JS puro. Los componentes pueden cargar librerías de terceros bajo demanda.

## 📦 Instalación

### Modo recomendado v2 (`node_module` en tu proyecto)
Instala **JSForm** directamente como dependencia del proyecto (sin necesidad de mantener una carpeta `core/`):

```bash
npm install jsform-cli
```

```javascript
// app/program.js
import config from '../jsform.config.js';
import { Application, HttpClient, State, UserControl } from 'jsform-cli';

await Application.init({ config });
console.log('JSForm activo:', Application.version);
```

En `assets/css/main.css` (preservando la prioridad de tu `custom-styles.css`):
```css
@import 'jsform-cli/styles/messagebox.css';
@import 'jsform-cli/styles/datagridview.css';
@import './custom-styles.css';
```

Comandos del CLI incluidos:
* `npx jsform watch`: Inicia el compilador automático de vistas (`.designer.js`) en el proyecto actual.
* `npx jsform check`: Verifica la versión activa del framework y comprueba si hay actualizaciones disponibles en npm.

> ¿Ya tienes un proyecto con carpeta `core/`? Consulta la guía completa y el prompt automatizado en [MIGRATION_V2.md](./MIGRATION_V2.md).

### Modo CLI Global (scaffolding y proyectos legacy)
Instala el CLI de forma global en tu sistema usando NPM:

```bash
npm install -g jsform-cli
```

## 🏁 Empezando

Crear un nuevo proyecto es tan simple como ejecutar:

```bash
jsform init mi-primera-app
```

Esto creará una nueva carpeta `mi-primera-app` con toda la estructura del proyecto, instalará las dependencias y te dejará listo para empezar.

```bash
cd mi-primera-app
npm run dev
```

¡Tu servidor de desarrollo se iniciará y tu aplicación estará corriendo!

## 📂 Estructura del Proyecto

Un proyecto JSForm generado tiene la siguiente estructura:

```
/
├── app/
│   ├── forms/          # Vistas/formularios completos (.html, .designer.js, .controller.js)
│   ├── controls/       # UserControls reutilizables (.html, .designer.js, .control.js)
│   ├── i18n/           # Diccionarios de internacionalización (es.json, en.json)
│   └── services/       # Lógica de negocio, servicios de API, etc.
├── assets/
│   ├── css/            # main.css y custom-styles.css (tus estilos propios)
│   ├── img/
│   └── vendors/        # Librerías de terceros
├── core/               # Solo en proyectos legacy v1 (en v2 el núcleo vive en node_modules/jsform-cli)
├── dist/               # La versión de producción se genera aquí
├── .gitignore
├── index.html          # Punto de entrada de la aplicación
├── jsform.config.js    # Configuración global de tu proyecto
└── package.json
```

## 🛠️ Componentes del Núcleo

JSForm viene con un conjunto de componentes inspirados en el escritorio para acelerar tu desarrollo.

### MessageBox

Muestra diálogos modales asíncronos. Usa `async/await` para esperar la respuesta del usuario.

```javascript
import { MessageBox } from '../../core/JSForm.MessageBox.js';

// Dentro de un método de tu controlador (ej. un evento de click)
async btnBorrar_click() {
    const resultado = await MessageBox.show(
        'Confirmar Acción',
        '¿Está seguro de que desea eliminar esto?',
        MessageBox.Buttons.YesNo,
        MessageBox.Icon.Warning
    );
    
    if (resultado === 'yes') {
        console.log('El usuario confirmó el borrado.');
        // Aquí iría la lógica para borrar el elemento...
    }
}
```

#### Cuadros de Entrada de Texto (`MessageBox.prompt`)

Solicita entradas de texto al usuario de forma asíncrona, no bloqueante y con estilo visual integrado, reemplazando el `window.prompt()` nativo:

```javascript
// Solicitar un dato o motivo con validación:
const motivo = await MessageBox.prompt('Anular Factura', 'Ingrese el motivo de anulación:', '', {
    placeholder: 'Ej: Factura duplicada o error de monto',
    required: true,
    danger: true,
    inputType: 'text' // 'text' | 'password' | 'email' | 'number'
});

if (motivo !== null) {
    console.log('Motivo confirmado:', motivo);
} else {
    console.log('Operación cancelada por el usuario');
}
```

#### Opciones Avanzadas, i18n, Dark Mode y Seguridad XSS en `MessageBox`

* **i18n nativo:** Resuelve automáticamente las claves `messagebox.ok`, `messagebox.cancel`, `messagebox.yes` y `messagebox.no` desde `JSForm.i18n` (manteniendo fallbacks si no hay diccionario).
* **Opciones (`5.º parámetro` en `show` y en `prompt`):**
  ```javascript
  const res = await MessageBox.show(
      'Eliminar registro',
      'Esta acción no se puede deshacer.',
      MessageBox.Buttons.YesNo,
      MessageBox.Icon.Warning,
      {
          danger: true,             // Estilo destructivo (.jsform-btn-danger) en el botón principal
          closeOnBackdrop: true,    // Permite cerrar haciendo clic fuera del diálogo
          allowHtml: false,         // Por seguridad XSS usa textContent por defecto
          labels: { yes: 'Eliminar', no: 'Volver' } // Override puntual de etiquetas
      }
  );
  ```
* **Accesibilidad:** Incluye `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, cierre con tecla `Escape` y arrastre seguro con `addEventListener`/`removeEventListener`.
* **Light / Dark Mode:** Tematizable mediante variables CSS `--jsform-msgbox-*` (`--jsform-msgbox-bg`, `--jsform-msgbox-header-bg`, `--jsform-msgbox-text-color`, `--jsform-msgbox-primary`, `--jsform-msgbox-danger`, `--jsform-msgbox-input-bg`, etc.).

### DataGridView

Componente nativo de tabla de datos en Vanilla JS (cero dependencias externas). Soporta columnas configurables, renderers personalizados, ordenación, altura fija con scroll, buscador universal (con soporte `searchOnEnter`), internacionalización reactiva (`i18n`), selector de filas integrado en el pie de página junto al contador de registros, y paginación en memoria o remota conectada a tu Backend.

```javascript
import { DataGridView } from '../../core/JSForm.DataGridView.js';

// En tu controlador...
async init() {
    this.grid = new DataGridView('gridUsuarios', {
        columns: [
            { field: 'id', header: 'ID', i18n: 'users.columns.id', width: '70px', align: 'center' },
            { field: 'nombre', header: 'Nombre Completo', i18n: 'users.columns.name' },
            { field: 'email', header: 'Correo Electrónico', i18n: 'users.columns.email' },
            { 
                field: 'activo', 
                header: 'Estado',
                i18n: 'users.columns.status',
                render: (val, row) => `<span class="badge ${val ? 'activo' : 'inactivo'}">${val ? 'Activo' : 'Inactivo'}</span>` 
            },
            {
                header: 'Acciones',
                i18n: 'users.columns.actions',
                width: '100px',
                render: (val, row) => `<button class="btn-sm" data-id="${row.id}">Editar</button>`
            }
        ],
        pageSize: 10,
        height: '400px', // Altura con scroll o 'auto'
        striped: true,
        hover: true,
        // Configuración de Búsqueda:
        searching: true,
        searchOnEnter: true, // true para buscar solo al presionar 'Enter' (evita saturar el servidor)
        
        // Modo local (en memoria):
        dataSource: [{ id: 1, nombre: 'Ana', email: 'ana@mail.com', activo: true }],
        
        // O modo Backend (remoto):
        // serverSide: true,
        // onPageChange: async (page, pageSize, query) => { await this.cargarUsuarios(page, pageSize, query); },
        onRowClick: (row, index, e) => {
            console.log('Fila seleccionada:', row);
        }
    });
}

// ¡No olvides destruir la instancia para liberar memoria en la SPA!
onDestroy() {
    if (this.grid) {
        this.grid.destroy();
    }
}
```

#### Soporte de Internacionalización (i18n) en DataGridView

El grid reacciona automáticamente a cambios de idioma (`i18n.setLanguage(...)` o `State.set('jsform_lang', ...)`). Puedes agregar las claves estándar en tus archivos `app/i18n/es.json` y `app/i18n/en.json`:

```json
{
  "datagrid": {
    "search": "Search all columns...",
    "show": "Show",
    "rows": "rows",
    "empty": "No records available",
    "info": "Showing {start} to {end} of {total} records (Page {page} of {totalPages})",
    "loading": "Loading records...",
    "clearSearch": "Clear search",
    "first": "First",
    "prev": "Previous",
    "next": "Next",
    "last": "Last"
  }
}
```

#### Menú Contextual Flotante y Dark Mode en `DataGridView`

Para menús de acciones por fila sin recortes por `overflow` (incluso con `height` fija y scroll interno), usa `grid.openContextMenu(anchorEl, items)` (monta un portal en `document.body` con *flip* vertical automático y cierre en `scroll`/`resize`/`Escape`):

```javascript
this.grid.openContextMenu(btnAcciones, [
    { label: 'Ver detalle', icon: '👁️', onClick: () => this.verDetalle(row) },
    { label: 'Descargar PDF', icon: '📄', onClick: () => this.descargarPdf(row) },
    { divider: true },
    { label: 'Anular', icon: '🗑️', danger: true, disabled: !row.canCancel, onClick: () => this.anular(row) }
]);
```

Todos los estados (incluyendo `:hover` en encabezados ordenables, botones de paginación y el menú contextual) son 100% tematizables para Dark Mode mediante variables `--jsform-grid-*` (`--jsform-grid-bg`, `--jsform-grid-border-hover-color`, `--jsform-grid-row-hover-bg`, `--jsform-grid-menu-bg`, etc.).

#### Estado de Carga y Animación de Spinner

DataGridView incluye un overlay con animación de spinner giratorio nativo en CSS y texto descriptivo (`loadingMessage`):

* **Modo Backend Automático (`serverSide: true`):** El spinner se muestra automáticamente durante las consultas de paginación, ordenación y búsqueda en servidor, y se oculta tan pronto como se invoca `grid.setRemoteData(...)` o concluye la petición.
* **Modo Manual o Local:**
  ```javascript
  // Mostrar el spinner con texto por defecto o personalizado:
  this.grid.showLoading('Consultando base de datos...');

  // Ocultar el spinner:
  this.grid.hideLoading();

  // Comprobar estado:
  if (this.grid.isLoading()) { ... }
  ```
* **Al Inicializar:** Puedes pasar `loading: true` en la configuración si la tabla debe mostrar el spinner inmediatamente mientras esperas la primera respuesta:
  ```javascript
  this.grid = new DataGridView('gridUsuarios', {
      columns: [...],
      loading: true, // Inicia con el spinner activo
      serverSide: true,
      ...
  });
  ```

### Control

Clase base para la creación, manipulación y renderizado fluido de elementos del DOM. Permite crear controles de forma declarativa mediante etiquetas o directamente desde cadenas de texto HTML complejas (tablas, cards, modales, etc.).

#### Creación desde String HTML

Puedes instanciar elementos directamente a partir de un template HTML usando `Control.fromHtml(...)` o pasando la cadena HTML al constructor:

```javascript
import { Control } from '../../core/JSForm.Control.js';

// Crear una tabla compleja directamente desde un string HTML
const miTabla = Control.fromHtml(`
    <table class="table table-striped table-bordered" id="tblReporte">
        <thead>
            <tr><th>Nombre</th><th>Acción</th></tr>
        </thead>
        <tbody>
            <tr>
                <td>Juan Pérez</td>
                <td><button class="btn btn-sm btn-action">Seleccionar</button></td>
            </tr>
        </tbody>
    </table>
`);

// Buscar elementos internos y enlazar eventos de forma encadenada
miTabla.find('.btn-action')
    .on('click', () => alert('Fila seleccionada'));

// Renderizar dentro de un contenedor (por ID, elemento DOM o Control padre)
miTabla.renderTo(this.panelPrincipal);
```

#### Creación Declarativa Tradicional

```javascript
// Creación estándar con tagName
const tarjeta = new Control('div', 'cardUsuario', {
    className: 'card p-3 shadow-sm',
    innerHTML: '<h5>Perfil de Usuario</h5>'
});

tarjeta.addClass('activo')
       .renderTo('contenedorCards');
```

### UserControl (Componentes Reutilizables en `app/controls/`)

Inspirado en `System.Windows.Forms.UserControl`, permite crear componentes reutilizables compuestos (`.html` + `.designer.js` + `.control.js`) con soporte para **múltiples instancias aisladas**, `props`, `state`, eventos hacia el padre y limpieza automática al destruirse.

Al crear una carpeta en `app/controls/ProductCard/` mientras corre `npx jsform watch`, el compilador genera automáticamente:
* `ProductCard.html` (usa `data-ref="btnComprar"` o `id="btnComprar"` sin riesgo de colisiones entre instancias)
* `ProductCard.designer.js` (extiende `UserControl`, con getters aislados a `this.root`)
* `ProductCard.control.js` (lógica con `onMount`, `onUpdate`, `onDestroy` y auto-binding de eventos)

```javascript
// app/controls/ProductCard/ProductCard.control.js
import { ProductCardDesigner } from './ProductCard.designer.js';

export class ProductCardControl extends ProductCardDesigner {
    onMount() {
        this.lblTitle.textContent = this.props.title;
        this.lblPrice.textContent = `$${this.props.price}`;
    }

    // Auto-binding aislado a esta instancia (no colisiona con otras tarjetas)
    btnComprar_click() {
        this.emit('select', { id: this.props.id, title: this.props.title });
    }
}
```

#### Montaje imperativo (múltiples instancias con 1 solo fetch cacheado)
```javascript
import { ProductCardControl } from '../../controls/ProductCard/ProductCard.control.js';

for (const item of productos) {
    const card = new ProductCardControl(item);
    card.on('select', (p) => console.log('Seleccionado:', p));
    await card.mount(this.listaProductos, { append: true });
}
```

#### Montaje declarativo en cualquier Form HTML
```javascript
// app/program.js
import { Application } from 'jsform-cli';
import { ProductCardControl } from './controls/ProductCard/ProductCard.control.js';

Application.registerControl('ProductCard', ProductCardControl);
```
```html
<!-- En cualquier vista .html -->
<div data-control="ProductCard" data-props='{"id":1,"title":"Vuelo CCS-MAD","price":850}'></div>
```
Al navegar a otra vista, JSForm destruye automáticamente todos los `UserControl` montados y libera sus listeners del DOM mediante `AbortController`.

### HttpClient

Un cliente para realizar peticiones a tus APIs de forma centralizada (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`). Soporta múltiples configuraciones de API desde `jsform.config.js`.

```javascript
import { HttpClient } from '../../core/JSForm.HttpClient.js';
import { MessageBox } from '../../core/JSForm.MessageBox.js'; // Opcional, para mostrar errores

// Actualización parcial de recursos con PATCH
actualizarEstadoUsuario(id, activo) {
    HttpClient.patch(`/users/${id}`, { activo }, {
        success: (data) => console.log('Estado actualizado:', data),
        error: (err) => console.error('Error al actualizar:', err)
    });
}

// Petición GET estándar
cargarUsuarios() {
    HttpClient.get('/users', {
        // Opcional: para usar una API no-default
        // api: 'jsonPlaceholder', 
        
        beforeSend: () => {
            // this.btnCargar.disabled = true;
        },
        success: (data, status) => {
            console.log('Usuarios recibidos:', data);
            // this.grid.setData(data); // Ejemplo de uso con DataGridView
        },
        error: (err, status) => {
            MessageBox.show('Error', `No se pudieron cargar los usuarios: ${err.message}`);
        },
        complete: () => {
            // this.btnCargar.disabled = false;
        }
    });
}
```

#### Manejo Centralizado de Sesión (401) y Errores Globales

Puedes centralizar el control de errores, expiración de tokens o variables personalizadas del backend directamente en tu archivo `jsform.config.js`:

```javascript
// jsform.config.js
export default {
    api: {
        default: {
            baseUrl: 'http://localhost:3000/api',
            timeout: 5000
        },
        
        // Se ejecuta automáticamente para todas las peticiones
        globalErrorHandler: (error, status, data, context) => {
            // Controlar sesión vencida (401) o variable de backend
            if (status === 401 || data?.code === 401 || data?.sessionExpired) {
                console.warn('Sesión caducada, redirigiendo al login...');
                window.location.hash = '#/Login';
                return true; // Retorna true para evitar alertas locales redundantes
            }

            // Controlar errores de servidor o mantenimiento
            if (status === 503 || data?.maintenance) {
                alert('El sistema se encuentra temporalmente en mantenimiento.');
                return true;
            }
        },

        // Opcional: Detectar respuestas HTTP 200 con errores de negocio en el JSON
        validateResponse: (data, response) => {
            if (data && data.success === false) {
                const err = new Error(data.message || 'Error de negocio');
                err.status = data.code || 400;
                err.data = data;
                return err; // Se enruta automáticamente al globalErrorHandler
            }
            return null;
        }
    }
};
```

Si en una petición específica deseas omitir el manejador global, simplemente pasa `skipGlobalError: true`:

```javascript
HttpClient.get('/ping', {
    skipGlobalError: true,
    error: (err) => console.log('Manejo silencioso')
});
```

#### Promesas con `try/catch` (`rejectOnError`) e Interceptores `async` con Reintento

Por defecto `HttpClient` retorna `null` ante errores para mantener compatibilidad con callbacks. Si prefieres manejar errores con `try/catch` o implementar refresco automático de JWT con reintento único ante HTTP `401`:

```javascript
// 1. Modo rejectOnError (por petición, en jsform.config.js o globalmente con HttpClient.setRejectOnError(true))
try {
    const data = await HttpClient.get('/bookings', { rejectOnError: true });
} catch (err) {
    console.error(err.status, err.data);
}

// 2. globalErrorHandler asíncrono con context.retry()
HttpClient.setGlobalErrorHandler(async (err, status, data, ctx) => {
    if (status === 401 && ctx.retryCount === 0) {
        const newToken = await AuthService.refreshToken();
        const retried = await ctx.retry({ headers: { Authorization: `Bearer ${newToken}` } });
        return { handled: true, data: retried };
    }
    return false;
});
```

#### Subida de Archivos (`FormData` / Binario), Descarga `Blob` y Progreso

`HttpClient` detecta automáticamente `FormData`, `Blob`, `File`, `ArrayBuffer` y `TypedArray`, soporta `responseType` (`'json' | 'blob' | 'text' | 'arrayBuffer'`) y reportes de avance mediante `onUploadProgress`:

```javascript
// 1. Descarga binaria (PDF, Excel, imágenes) con extracción automática de filename
const { blob, filename } = await HttpClient.download('/bookings/123/voucher');
// o equivalente: HttpClient.get('/bookings/123/voucher', { responseType: 'blob' })

// 2. Subida multipart con FormData y barra de progreso
const formData = new FormData();
formData.append('archivo', fileInput.files[0]);

await HttpClient.upload('/media/upload', formData, {
    onUploadProgress: (percent, loaded, total) => {
        console.log(`Subiendo: ${percent}% (${loaded}/${total} bytes)`);
    }
});

// 3. Subida binaria directa (ej. URL prefirmada S3/R2 por PUT)
await HttpClient.put(presignedUrl, fileBlob, {
    headers: { 'Content-Type': fileBlob.type },
    onUploadProgress: (percent) => actualizarProgreso(percent)
});
```

### Navegación, Rutas Declarativas y Navigation Guards

JSForm ofrece un sistema de enrutamiento desacoplado, catálogo declarativo de rutas con metadatos y protección global de navegación:

#### Navegación Desacoplada (`Application.open` / `Application.navigate` / `Application.navigateToForm`)

Puedes cambiar de vista pasando simplemente el nombre del formulario o un path registrado, sin necesidad de importar manualmente las clases de los controladores:

```javascript
import { Application } from '../../core/JSForm.Core.js';

// Navegación por nombre o path con parámetros:
btnIrDashboard_click() {
    Application.open('Dashboard', { usuarioId: 45 }); 
    // o por path registrado:
    // Application.navigate('/facturacion');
    // o con el alias tradicional:
    // Application.navigateToForm('Dashboard');
}
```

#### Catálogo Declarativo de Rutas (`Application.registerRoutes`)

Permite estructurar las rutas de la aplicación asociando metadatos para control de acceso basado en roles (RBAC), módulos contratados (SaaS multi-tenant) y títulos de página:

```javascript
// app/program.js
import { Application } from '../core/JSForm.Core.js';

Application.registerRoutes([
    {
        name: 'Facturacion',
        path: '/facturacion',
        form: 'Facturacion',
        title: 'Facturación y Ventas',
        meta: {
            requiresAuth: true,
            requiredModule: 'FACTURACION',
            allowedRoles: ['ADMIN', 'CAJERO']
        }
    },
    {
        name: 'Login',
        path: '/login',
        form: 'Login',
        title: 'Iniciar Sesión',
        meta: { requiresAuth: false }
    },
    {
        name: 'AccesoDenegado',
        path: '/403',
        form: 'AccesoDenegado',
        title: 'Acceso Denegado'
    }
]);
```

#### Pipeline de Navigation Guards Enriquecidos (`Application.addNavigationGuard`)

Ejecuta verificaciones síncronas o asíncronas antes de renderizar la vista o tocar el DOM. Recibe el contexto completo de navegación `(to, from, context)` con protección automática contra condiciones de carrera (`context.abortSignal`):

```javascript
// Validar sesión, módulos y permisos de forma centralizada:
Application.addNavigationGuard(async (to, from, context) => {
    // 1. Verificación de Autenticación
    if (to.meta?.requiresAuth && !AuthService.isAuthenticated()) {
        return { allow: false, redirect: 'Login', reason: 'UNAUTHENTICATED' };
    }

    // 2. Verificación de Módulos Contratados (SaaS Multi-tenant)
    if (to.meta?.requiredModule) {
        const tieneModulo = await TenantService.hasActiveModule(to.meta.requiredModule);
        if (!tieneModulo) {
            return { 
                allow: false, 
                redirect: 'AccesoDenegado', 
                reason: 'MODULE_NOT_SUBSCRIBED',
                state: { requiredModule: to.meta.requiredModule }
            };
        }
    }

    // 3. Verificación de Roles
    if (to.meta?.allowedRoles && !AuthService.hasAnyRole(to.meta.allowedRoles)) {
        return { allow: false, redirect: 'AccesoDenegado', reason: 'INSUFFICIENT_PERMISSIONS' };
    }

    return true; // Permite la navegación
});
```

*Valores de retorno soportados:*
* `true` o `undefined`: Permite continuar la navegación.
* `false`: Cancela la navegación inmediatamente y revierte silenciosamente la URL (`history.replaceState`) al estado anterior (`from`).
* `string`: Redirige automáticamente al nombre de la vista especificada (ej. `'Login'`).
* `Object`: `{ allow: false, redirect?: string, reason?: string, state?: any }` para diagnósticos detallados.

#### Suscripción a Intentos Denegados (`Application.onNavigationDenied`)

Permite centralizar telemetría, auditoría de seguridad y notificaciones UI ante cualquier intento de navegación bloqueado:

```javascript
Application.onNavigationDenied((event) => {
    // event: { to, from, reason, state, timestamp }
    console.warn(`[Seguridad] Navegación bloqueada hacia ${event.to.name}. Razón: ${event.reason}`);

    if (event.reason === 'MODULE_NOT_SUBSCRIBED') {
        NotificationService.warning(`Su plan no incluye el módulo ${event.state.requiredModule}.`);
    }
});
```

#### Consulta de Ruta Activa (`Application.currentRoute`)

Permite inspeccionar en cualquier componente o controlador la ruta actual, sus parámetros y metadatos:

```javascript
const ruta = Application.currentRoute;
console.log(ruta.name);   // 'Facturacion'
console.log(ruta.path);   // '/facturacion'
console.log(ruta.params); // { clienteId: 45 }
console.log(ruta.query);  // { mode: 'edit' }
console.log(ruta.meta);   // { requiresAuth: true, ... }
```

#### Lazy-Loading Desacoplado para Empaquetadores (`Application.setControllerLoader`)

Permite registrar un cargador asíncrono para resolver controladores bajo demanda con imports estáticos (`forms.registry.js`). Esto garantiza compatibilidad nativa con Vite, Rollup y Webpack en producción, dividiendo la aplicación en chunks independientes sin requerir importaciones dinámicas basadas en template literals arbitrarios:

```javascript
// app/program.js
import { Application } from '../core/JSForm.Core.js';

// Catálogo de carga diferida (code-splitting / chunking):
Application.setControllerLoader(async (viewName) => {
    switch (viewName) {
        case 'Facturacion':
            return (await import('./forms/Facturacion/facturacion.controller.js')).FacturacionController;
        case 'Tienda':
            return (await import('./forms/Tienda/tienda.controller.js')).TiendaController;
        default:
            return null;
    }
});
```

#### Despliegue en Subdirectorios (`basePath`)

Si tu aplicación no se encuentra alojada en la raíz del dominio (ej. `http://localhost/mi-sistema/front/` en Apache o Nginx), configura `router.basePath` en tu archivo `jsform.config.js`:

```javascript
// jsform.config.js
export default {
    router: {
        defaultTarget: 'app-root',
        basePath: '/mi-sistema/front' // Sin o con barra final, el framework lo normaliza automáticamente
    }
};
```

El framework antepone automáticamente el `basePath` normalizado al resolver:
* Plantillas `.html` de vistas y layouts vía `fetch`.
* Controladores dinámicos `.controller.js`.
* Páginas de error personalizadas (`/assets/errors/[status].html`).
* Entradas en la barra de direcciones mediante la History API (`pushState` y `replaceState`).

### JSForm.Logger (Seguridad OWASP Top 10)

El módulo `JSForm.Logger` protege la aplicación contra fugas inadvertidas de datos sensibles en la consola de depuración del navegador (OWASP A02:2021 y A09:2021). Se inicializa automáticamente al ejecutar `Application.init()`.

* **Parche Transparente:** Sustituye de forma no destructiva los métodos estándar `console.log`, `console.info`, `console.debug`, `console.warn` y `console.error`. Los desarrolladores pueden seguir utilizando `console.log(...)` con normalidad.
* **Sanitización Recursiva Profunda:** Detecta objetos anidados, arrays y cadenas de texto. Cualquier clave o propiedad sensible (`password`, `token`, `secret`, `jwt`, `cvv`, `pin`, `creditcard`, `authorization`, etc.) se reemplaza automáticamente por `[PROTECTED]`.
* **Protección de Tokens JWT:** Cualquier cadena que coincida con la estructura de un token JWT (`ey...`) o cabecera `Bearer ey...` se enmascara de inmediato.
* **Detección de Ciclos y Preservación de Errores:** Utiliza `WeakSet` para evitar bucles infinitos en referencias circulares y preserva los `Error` nativos con su `stack trace` intacto en DevTools mientras sanitiza datos adicionales adjuntos (como `err.data`).
* **Control por Entorno:**
  * En **`production`**: `console.log`, `console.info` y `console.debug` se silencian por completo para evitar sobrecarga y fugas en clientes finales. Únicamente se permiten `warn` y `error` (siempre sanitizados).
  * En **`development`**: Se muestran todos los niveles de log para facilitar el debugging, pero siempre sanitizados.

#### Configuración en `jsform.config.js`:

```javascript
// jsform.config.js
export default {
    environment: 'development', // o 'production'

    security: {
        sanitizeLogs: true,
        sensitiveKeys: [
            'password', 'passwd', 'contrasena', 'contraseña', 'clave',
            'token', 'jwt', 'secret', 'authorization', 'auth',
            'cvv', 'pin', 'creditcard', 'tarjeta'
        ],
        maskString: '[PROTECTED]'
    }
};
```

#### Uso Directo o Extensión:

```javascript
import { Logger } from '../../core/JSForm.Logger.js';

// Agregar claves sensibles adicionales en tiempo de ejecución:
Logger.addSensitiveKeys(['apiKey', 'ssn', 'cuentaBancaria']);

// Sanitizar datos manualmente si se desea:
const datosLimpios = Logger.sanitize(datosUsuario);

// Restablecer la consola original en caso de ser necesario:
// Logger.restore();
```

### JSForm.State (Gestión de Estado y Persistencia)

`JSForm.State` provee gestión reactiva de estado global en memoria con sincronización transparente a `sessionStorage` o `localStorage`, aislamiento de ámbitos para evitar estados zombis ("Zombie State") y resiliencia ante errores de parseo:

```javascript
import { State } from '../../core/JSForm.state.js';

// 1. Guardar en memoria (solo dura en el ciclo de vida actual)
State.set('usuarioActual', { id: 1, nombre: 'Ana' });

// 2. Guardar en SessionStorage (sobrevive a F5 pero se destruye al cerrar la pestaña)
State.set('authToken', 'ey...', 'session');

// 3. Guardar en LocalStorage (sobrevive al reinicio del navegador)
State.set('temaOscuro', true, 'local');

// 4. Recuperación con ámbito explícito (Protección Anti-Zombie)
// Consulta únicamente sessionStorage sin descender a localStorage
const token = State.get('authToken', 'session'); 

// Consulta únicamente localStorage
const tema = State.get('temaOscuro', 'local');

// Consulta en cascada por defecto (Memoria -> SessionStorage -> LocalStorage)
const valor = State.get('clave');

// 5. Suscripciones Reactivas
const cancelarSuscripcion = State.subscribe('authToken', (nuevoToken) => {
    console.log('El token cambió a:', nuevoToken);
});

// En el método onDestroy del controlador:
cancelarSuscripcion();

// 6. Comprobación y Limpieza Segura
if (State.has('authToken', 'session')) {
    State.remove('authToken', 'session'); // o State.clear('authToken', 'session');
}

// Limpiar todo el estado de JSForm (borra exclusivamente claves con prefijo jsform_)
State.clear();
```

## ⚙️ Comandos

*   `npm run dev`: Inicia el entorno de desarrollo con el watcher de archivos y el servidor de Vite.
*   `npm run build`: Compila, minifica y ofusca tu aplicación para producción. El resultado se guarda en la carpeta `/dist`.
*   `npm run preview`: Levanta un servidor para probar la versión de producción de la carpeta `/dist`.
*   `jsform update`: Actualiza los archivos del núcleo de JSForm, incluyendo componentes, páginas de error y archivos de ayuda, en un proyecto existente sin sobreescribir tu código.

### JSForm.i18n

Un servicio integrado para manejar múltiples idiomas de forma sencilla y declarativa.

1.  **Crea tus archivos de idioma:** En `app/i18n/`, crea archivos como `es.json` y `en.json`. Puedes anidar claves para una mejor organización.

    ```json
    // en app/i18n/es.json
    {
      "login": {
        "title": "Iniciar Sesión",
        "user_placeholder": "Escribe tu usuario",
        "submit_tooltip": "Haz clic para entrar"
      },
      "welcome_message": "Bienvenido, {user}."
    }
    ```

2.  **Marca tu HTML:** Usa los atributos `data-i18n` de forma inteligente.

    *   **Contenido y Placeholders:** `data-i18n` traduce el `innerHTML` de la mayoría de los elementos. Si se usa en un `<input>` o `<textarea>`, traduce el `placeholder` automáticamente.
    *   **Atributos Específicos:** Usa `data-i18n-title` para tooltips y `data-i18n-attr-*` para cualquier otro atributo (ej. `aria-label`).

    ```html
    <h2 data-i18n="login.title"></h2>
    <input type="text" id="txtUser" data-i18n="login.user_placeholder">
    <button data-i18n-title="login.submit_tooltip">Entrar</button>
    ```

3.  **Uso en Código:** Cambia de idioma o genera textos dinámicos fácilmente.

    ```javascript
    import { i18n } from '../../core/JSForm.i18n.js';

    // Cambiar idioma (el segundo parámetro es el contenedor de la vista)
    i18n.setLanguage('en', this.mainPanel);

    // Obtener texto con parámetros
    const saludo = i18n.get('welcome_message', { user: 'Ana' }); // "Bienvenido, Ana."
    ```

## 📦 Para Contribuidores: Publicar en NPM

El CLI no usa los archivos de `jsform-source/` directamente. En su lugar, se empaquetan en `bin/framework-files.json` antes de publicar.

1.  Realiza tus cambios en los archivos dentro de `jsform-source/`.
2.  Ejecuta `npm run build-fw` para actualizar el paquete de archivos.
3.  Publica en NPM con `npm publish`. El script `prepublishOnly` se encargará de ejecutar el build automáticamente.

## 📋 Historial de Cambios

Para consultar el registro detallado de todas las versiones, características nuevas y correcciones, revisa el archivo [CHANGELOG.md](./CHANGELOG.md).

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un *issue* para discutir cambios importantes o un *pull request* para correcciones.

## 📄 Licencia

Este proyecto está bajo la licencia MIT.