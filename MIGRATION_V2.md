# Guía de Migración a JSForm v2.0.0 (Modo `node_module`)

En **JSForm v2.0.0**, el framework evoluciona de una carpeta `core/` copiada en cada repositorio a un **paquete `node_module` estándar (ESM)**, manteniendo **100% retrocompatibilidad** con los proyectos que todavía usen `core/` y `jsform update`.

---

## 1. Beneficios de migrar a modo `node_module`

* **Actualizaciones en 1 comando:** `npm install jsform-cli@latest` actualiza todo el núcleo sin copiar archivos ni ensuciar tu historial de Git.
* **Imports limpios:** `import { Application, HttpClient, State, MessageBox, DataGridView } from 'jsform-cli';`.
* **Cero errores case-sensitive en Linux/Docker:** Ya no necesitas aliases en `vite.config.js` para `JSForm.State.js`.
* **Compilador centralizado:** `npx jsform watch` ejecuta el generador de `.designer.js` sin mantener `core/compiler.js` ni instalar `chokidar`/`cheerio` en tu proyecto.
* **Trazabilidad de versión:**
  * En terminal: `npx jsform check` compara tu versión activa contra la última publicada en npm.
  * En navegador/runtime: `Application.version` y `window.__JSFORM_VERSION__`.

---

## 2. Pasos de Migración Manual

1. **Instalar `jsform-cli` como dependencia del proyecto:**
   ```bash
   npm install jsform-cli@^2.0.0
   ```
2. **Inyectar la configuración en `app/program.js`:**
   ```javascript
   import config from '../jsform.config.js';
   import { Application } from 'jsform-cli';

   await Application.init({ config });
   ```
3. **Actualizar los estilos base en `assets/css/main.css` (preservando `custom-styles.css`):**
   ```css
   @import 'jsform-cli/styles/messagebox.css';
   @import 'jsform-cli/styles/datagridview.css';
   @import './custom-styles.css'; /* Se mantiene al final para sobreescribir estilos del framework */
   ```
   *(Así `assets/css/custom-styles.css` permanece intacto y siempre gana en el orden de cascada; además puedes eliminar las copias locales `assets/css/JSForm.MessageBox.css` y `assets/css/JSForm.DataGridView.css`.)*
4. **Reemplazar imports de `core/JSForm.*.js` por `'jsform-cli'`:**
   * Antes:
     ```javascript
     import { HttpClient } from '../../core/JSForm.HttpClient.js';
     import { State } from '../../core/JSForm.State.js';
     import { MessageBox } from '../../core/JSForm.MessageBox.js';
     ```
   * Ahora:
     ```javascript
     import { HttpClient, State, MessageBox } from 'jsform-cli';
     ```
5. **Actualizar el script `watch` en `package.json`:**
   ```json
   "scripts": {
     "dev": "concurrently \"npm:watch\" \"vite\"",
     "watch": "jsform watch",
     "build": "vite build"
   }
   ```
6. **Limpiar workarounds y carpeta `core/`:**
   * Si tenías aliases temporales en `vite.config.js` para `./JSForm.state.js`, ya puedes eliminarlos.
   * Elimina la carpeta `core/` del proyecto (y las copias locales `assets/css/JSForm.MessageBox.css` / `JSForm.DataGridView.css` si ya las importas desde `jsform-cli/styles/...`) y valida con `npm run build`.

---

## 3. Prompt Listo para Agentes de Proyectos Activos

Copia y pega el siguiente prompt al agente de cada proyecto activo (`sg-agency-frontend`, `sg-boletoaereo-backoffice`, `mrcolegio-front`, etc.) para ejecutar la transición de forma segura y verificada:

```markdown
# Tarea: Migrar proyecto JSForm de `core/` copiado a `jsform-cli` v2 (`node_module`)

## Objetivo
Migrar este proyecto para consumir el framework JSForm directamente desde `node_modules` (`jsform-cli@^2.0.0`) y eliminar la carpeta `core/`, manteniendo intacta toda la lógica de negocio, vistas (`app/forms`), servicios (`app/services`) y configuración (`jsform.config.js`).

## Pasos a ejecutar

1. **Instalar dependencia:**
   - Ejecuta `npm install jsform-cli@^2.0.0` (asegurando que quede en `dependencies` de `package.json`).
   - Verifica la versión instalada con `npx jsform check`.

2. **Actualizar `app/program.js` (inyección de configuración):**
   - Importa la configuración local: `import config from '../jsform.config.js';`
   - Cambia el import de `Application` (y cualquier otro módulo de `core/`) para importarlo desde `'jsform-cli'`.
   - Pasa la configuración al inicializar: `await Application.init({ config });`

3. **Actualizar `assets/css/main.css` (preservando la cascada de `custom-styles.css`):**
   - Reemplaza `@import url('./JSForm.MessageBox.css');` por `@import 'jsform-cli/styles/messagebox.css';`
   - Reemplaza `@import url('./JSForm.DataGridView.css');` por `@import 'jsform-cli/styles/datagridview.css';`
   - **Mantén `@import url('./custom-styles.css');` al final** (y NO modifiques ni borres `assets/css/custom-styles.css`) para garantizar que los estilos propios del proyecto sigan sobreescribiendo los estilos base del framework.
   - Si no existe `assets/css/main.css` y los estilos se cargaban por `<link>` o en `app/program.js`, importa `jsform-cli/styles/messagebox.css` y `jsform-cli/styles/datagridview.css` **antes** de `custom-styles.css`.
   - Elimina las copias locales `assets/css/JSForm.MessageBox.css` y `assets/css/JSForm.DataGridView.css` si ya no se referencian.

4. **Actualizar todos los imports del proyecto:**
   - Busca en `app/` todas las referencias a `core/JSForm.*.js` (ej. `../../core/JSForm.Core.js`, `../../core/JSForm.HttpClient.js`, `../../core/JSForm.State.js`, `../../core/JSForm.MessageBox.js`, `../../core/JSForm.DataGridView.js`, `../../core/JSForm.Control.js`, `../../core/JSForm.i18n.js`, `../../core/JSForm.Logger.js`).
   - Reemplázalas por imports limpios desde `'jsform-cli'` (ej. `import { HttpClient, State } from 'jsform-cli';`).
   - **No** modifiques la lógica interna de los controladores ni servicios.

5. **Actualizar scripts en `package.json`:**
   - Cambia `"watch": "node core/compiler.js"` por `"watch": "jsform watch"`.
   - Opcional: agrega `"jsform:check": "jsform check"` para consultar fácilmente si hay nuevas versiones del framework.
   - Si `chokidar` y `cheerio` solo se usaban para `core/compiler.js`, puedes removerlos de `devDependencies` (ahora vienen incluidos en `jsform-cli`).

6. **Limpiar workarounds temporales y eliminar `core/`:**
   - Revisa `vite.config.js`: elimina aliases temporales de `./JSForm.state.js` si fueron agregados anteriormente.
   - Verifica con búsqueda global que no quede ninguna referencia a `core/` en el proyecto.
   - Elimina la carpeta `core/`.

7. **Verificación obligatoria:**
   - Ejecuta `npm run build` (`vite build`) y confirma que compila sin errores ni warnings de resolución de módulos.
   - Ejecuta las pruebas existentes del proyecto (si aplica).
   - Confirma en consola que al iniciar se imprime `🚀 JSForm Application Core v2.x.x initialized.` y que `Application.version` / `window.__JSFORM_VERSION__` reportan la versión instalada.
```
