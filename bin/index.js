#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const https = require('https');
const { spawn } = require('child_process');

// Capturamos el comando (init o update) y el nombre del proyecto
const command = process.argv[2];
const projectName = process.argv[3];

// Cargamos el código fuente empaquetado (que ahora incluye codificación base64 para imágenes)
const fwFiles = require('./framework-files.json');

// Mapeamos las rutas usando todo en minúsculas para evitar errores de tipeo
const fileRouting = {
    'compiler.js': 'core/compiler.js',
    'jsform.core.js': 'core/JSForm.Core.js',
    'jsform.configstore.js': 'core/JSForm.ConfigStore.js',
    'jsform.version.js': 'core/JSForm.Version.js',
    'jsform.state.js': 'core/JSForm.State.js',
    'jsform.control.js': 'core/JSForm.Control.js',
    'jsform.usercontrol.js': 'core/JSForm.UserControl.js',
    'jsform.config.js': 'jsform.config.js',
    'jsform.i18n.js': 'core/JSForm.i18n.js',
    'program.js': 'app/program.js',
    'jsform-icon.png': 'assets/img/jsform-icon.png',
    'jsform.messagebox.js': 'core/JSForm.MessageBox.js',
    'jsform.messagebox.css': 'assets/css/JSForm.MessageBox.css',
    'jsform.datagridview.js': 'core/JSForm.DataGridView.js',
    'jsform.datagridview.css': 'assets/css/JSForm.DataGridView.css',
    'jsform.httpclient.js': 'core/JSForm.HttpClient.js',
    'jsform.logger.js': 'core/JSForm.Logger.js',
    'template.index.html': 'index.html',
    'template.main.css': 'assets/css/main.css',
    'template.jsform-help-me.html': 'jsform-help-me.html',
    '400.html': 'assets/errors/400.html',
    '404.html': 'assets/errors/404.html',
    '500.html': 'assets/errors/500.html',
    '510.html': 'assets/errors/510.html'
};

// ==========================================
// COMANDO: jsform init <nombre>
// ==========================================
if (command === 'init') {
    if (!projectName) {
        console.error('❌ Error: Debes especificar el nombre del proyecto.');
        console.log('Uso correcto: jsform init <nombre-del-proyecto>');
        process.exit(1);
    }

    const targetDir = path.join(process.cwd(), projectName);

    // 2. Crear la carpeta principal del proyecto
    if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir);
        console.log(`📁 Creando proyecto en: ${targetDir}`);
    } else {
        console.error(`❌ Error: La carpeta '${projectName}' ya existe.`);
        process.exit(1);
    }

    // 3. Crear la estructura de carpetas estándar
    const folders = ['core', 'app', 'app/forms', 'app/controls', 'app/i18n', 'assets', 'assets/css', 'assets/img', 'assets/vendors', 'assets/errors'];
    folders.forEach(folder => {
        fs.mkdirSync(path.join(targetDir, folder), { recursive: true });
    });

    console.log('⚙️  Instalando núcleo de JSForm...');

    for (const [sourceName, fileData] of Object.entries(fwFiles)) {
        const searchName = sourceName.toLowerCase();
        const relativePath = fileRouting[searchName] || sourceName;
        const destPath = path.join(targetDir, relativePath);

        // Escribimos el archivo decodificando el buffer (soporte para imágenes y texto)
        if (fileData && fileData.content) {
            const buffer = Buffer.from(fileData.content, fileData.encoding || 'utf8');
            fs.writeFileSync(destPath, buffer);
            console.log(`  -> Creado: ${relativePath}`);
        }
    }

    // 5. Crear el package.json DEL NUEVO PROYECTO
    const targetPackageJson = {
        name: projectName.toLowerCase(),
        version: "1.0.0",
        description: "Proyecto generado con JSForm",
        type: "module",
        scripts: {
            "dev": "concurrently \"npm:watch\" \"vite\"",
            "watch": "node core/compiler.js",
            "build": "vite build",
            "preview": "vite preview"
        },
        devDependencies: {
            "cheerio": "^1.0.0-rc.12",
            "chokidar": "^3.5.3",
            "concurrently": "^8.2.2",
            "vite": "^5.0.0",
            "@vitejs/plugin-basic-ssl": "^1.1.0"
        }
    };

    fs.writeFileSync(
        path.join(targetDir, 'package.json'), 
        JSON.stringify(targetPackageJson, null, 2)
    );

    // 6.1. Crear el archivo de estilos personalizados para el usuario
    const customCss = `/*
    Este es TU archivo de estilos.
    Las reglas que escribas aquí anularán los estilos por defecto de JSForm.
    Este archivo está a salvo y no será modificado por el comando 'jsform update'.
    
    Ejemplo para cambiar el botón principal del MessageBox a un color verde:
    .jsform-messagebox-button:first-child { background-color: #28a745; border-color: #28a745; }
*/`;
    fs.writeFileSync(path.join(targetDir, 'assets/css/custom-styles.css'), customCss);
    console.log(`  -> Creado: assets/css/custom-styles.css (para tus estilos)`);

    // 6.2. Crear un README en la carpeta de vendors para guiar al usuario
    const vendorsReadme = `## Carpeta de Librerías de Terceros (Vendors)

Aquí puedes colocar librerías externas como jQuery, DataTables, Chart.js, etc.

### Componente DataGridView

El componente \`JSForm.DataGridView\` carga automáticamente los scripts de jQuery y DataTables.js bajo demanda la primera vez que se utiliza.

Para aplicar estilos, ve a \`assets/css/main.css\` y descomenta la línea de importación del CSS de DataTables. Luego, puedes personalizarlo en \`custom-styles.css\`.
`;
    fs.writeFileSync(path.join(targetDir, 'assets/vendors/README.md'), vendorsReadme);
    console.log(`  -> Creado: assets/vendors/README.md (guía para librerías)`);

    // 6.3. Crear vite.config.js para habilitar HTTPS y Proxy automáticamente
    const viteConfig = `import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig({
  plugins: [
    basicSsl()
  ],
  server: {
    https: true,
    proxy: {
      // Redirige llamadas que empiecen con /api al backend real para evitar CORS
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      }
    }
  }
});`;
    fs.writeFileSync(path.join(targetDir, 'vite.config.js'), viteConfig);
    console.log(`  -> Creado: vite.config.js (configurado con HTTPS)`);

    // 6.4. Crear archivos de ejemplo para i18n
    const i18nEs = `{
    "welcome_title": "Bienvenido a JSForm",
    "welcome_subtitle": "Tu arquitectura estilo WinForms está lista.",
    "welcome_instruction": "Ve a &lt;b&gt;app/forms&lt;/b&gt; y crea una nueva carpeta para empezar."
}`;
    const i18nEn = `{
    "welcome_title": "Welcome to JSForm",
    "welcome_subtitle": "Your WinForms-style architecture is ready.",
    "welcome_instruction": "Go to &lt;b&gt;app/forms&lt;/b&gt; and create a new folder to start."
}`;
    fs.writeFileSync(path.join(targetDir, 'app/i18n/es.json'), i18nEs);
    console.log(`  -> Creado: app/i18n/es.json (ejemplo de idioma)`);
    fs.writeFileSync(path.join(targetDir, 'app/i18n/en.json'), i18nEn);
    console.log(`  -> Creado: app/i18n/en.json (ejemplo de idioma)`);

    console.log(`\n✅ ¡Proyecto '${projectName}' creado!`);

    // 8. Ejecutar npm install automáticamente
    console.log(`\n⚙️  Instalando dependencias con 'npm install'...`);
    console.log('   Esto puede tardar unos momentos.');

    const npmInstall = spawn('npm', ['install'], {
        cwd: targetDir, 
        stdio: 'inherit', 
        shell: true 
    });

    npmInstall.on('close', (code) => {
        if (code === 0) {
            console.log(`\n✅ ¡Instalación completada!`);
            console.log(`\n🚀 ¡Todo listo para empezar!`);
            console.log(`\n   - Para desarrollar:  cd ${projectName} && npm run dev`);
            console.log(`   - Para compilar para producción: npm run build`);
            console.log(`     (El resultado estará en la carpeta 'dist')\n`);
        } else {
            console.error(`\n❌ Error durante 'npm install'. Código de salida: ${code}`);
            console.log('   Por favor, ejecuta los siguientes comandos manualmente:');
            console.log(`     cd ${projectName}`);
            console.log(`     npm install`);
        }
    });
}

// ==========================================
// COMANDO: jsform update
// ==========================================
else if (command === 'update') {
    console.log('🔄 Actualizando el motor de JSForm...');
    const targetDir = process.cwd(); 
    
    // Leer la versión del CLI para informar al usuario a qué versión del framework se actualiza
    const cliPackageJsonPath = path.join(__dirname, '..', 'package.json');
    const cliVersion = JSON.parse(fs.readFileSync(cliPackageJsonPath, 'utf8')).version;

    // Verificación de seguridad
    if (!fs.existsSync(path.join(targetDir, 'core'))) {
        console.error('❌ Error: No se detectó la carpeta "core". Asegúrate de estar en la raíz de tu proyecto JSForm.');
        process.exit(1);
    }

    // LISTA BLANCA DE ACTUALIZACIÓN (Protegemos configuración y vistas)
    const safeToUpdate = [
        'compiler.js', 
        'jsform.core.js', 
        'jsform.configstore.js',
        'jsform.version.js',
        'jsform.state.js', 
        'jsform.control.js',
        'jsform.usercontrol.js',
        'jsform.messagebox.js', // Añadido para futuras actualizaciones
        'jsform.messagebox.css', // Añadido para futuras actualizaciones
        'jsform.datagridview.js',
        'jsform.datagridview.css',
        'jsform.httpclient.js',
        'jsform.logger.js',
        'jsform.i18n.js', // Añadido para la funcionalidad de i18n
        '400.html',
        '404.html',
        '500.html',
        '510.html',
        'template.main.css',
        'template.jsform-help-me.html'
    ];
    let updatedCount = 0;

    for (const [sourceName, fileData] of Object.entries(fwFiles)) {
        const searchName = sourceName.toLowerCase();
        
        if (safeToUpdate.includes(searchName) && fileData && fileData.content) {
            // Usamos el mapeo de rutas general para manejar todas las ubicaciones de archivos
            // Si no está en fileRouting, asumimos que va en la carpeta 'core/'
            const relativePath = fileRouting[searchName] || `core/${sourceName}`;

            const destPath = path.join(targetDir, relativePath);
            // Asegurarse de que la carpeta de destino exista antes de escribir el archivo
            const destDir = path.dirname(destPath);
            if (!fs.existsSync(destDir)) {
                fs.mkdirSync(destDir, { recursive: true });
            }
            
            const buffer = Buffer.from(fileData.content, fileData.encoding || 'utf8');
            fs.writeFileSync(destPath, buffer);
            console.log(`  -> Actualizado: ${relativePath}`);
            updatedCount++;
        }
    }
    
    if (updatedCount > 0) {
        console.log(`\n✅ ¡Framework actualizado con éxito a la versión ${cliVersion}! Tus vistas y configuraciones están intactas.`);
    } else {
        console.log('\n⚠️ No se encontraron archivos del core para actualizar.');
    }
}

// ==========================================
// COMANDO: jsform watch
// Ejecuta el compilador de vistas sobre el proyecto actual sin requerir core/compiler.js
// ==========================================
else if (command === 'watch') {
    const compilerPath = path.join(__dirname, '..', 'jsform-source', 'compiler.js');
    if (!fs.existsSync(compilerPath)) {
        console.error('❌ Error: No se encontró el compilador interno de JSForm.');
        process.exit(1);
    }

    const child = spawn(process.execPath, [compilerPath], {
        cwd: process.cwd(),
        stdio: 'inherit',
        env: {
            ...process.env,
            JSFORM_PROJECT_ROOT: process.cwd()
        }
    });

    child.on('exit', (code) => {
        process.exit(code ?? 0);
    });
}

// ==========================================
// COMANDO: jsform check / status
// Verifica la versión activa del framework en el proyecto y compara con npm
// ==========================================
else if (command === 'check' || command === 'status') {
    const targetDir = process.cwd();
    const cliPkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
    const cliVersion = cliPkg.version;

    console.log(`\n🔎 JSForm Framework - Diagnóstico de Versión`);
    console.log(`=============================================`);
    console.log(`  CLI instalado:          v${cliVersion}`);

    // 1. Detectar modo node_module (v2)
    let projectMode = 'desconocido';
    let projectVersion = null;
    const localNodeModulesPkg = path.join(targetDir, 'node_modules', 'jsform-cli', 'package.json');
    const localCoreVersionFile = path.join(targetDir, 'core', 'JSForm.Version.js');
    const hasCoreDir = fs.existsSync(path.join(targetDir, 'core'));

    if (fs.existsSync(localNodeModulesPkg)) {
        const localPkg = JSON.parse(fs.readFileSync(localNodeModulesPkg, 'utf8'));
        projectVersion = localPkg.version;
        projectMode = hasCoreDir ? 'híbrido (node_module + core/)' : 'node_module (v2)';
    } else if (hasCoreDir) {
        projectMode = 'legacy (core/ copiado)';
        if (fs.existsSync(localCoreVersionFile)) {
            const verSrc = fs.readFileSync(localCoreVersionFile, 'utf8');
            const m = verSrc.match(/JSFORM_VERSION\s*=\s*['"]([^'"]+)['"]/);
            if (m) projectVersion = m[1];
        }
    }

    console.log(`  Modo del proyecto:      ${projectMode}`);
    console.log(`  Versión en proyecto:    ${projectVersion ? `v${projectVersion}` : 'No detectada (< 2.0.0 o sin core/JSForm.Version.js)'}`);

    // 2. Consultar última versión disponible en npm (no bloqueante si no hay red)
    const req = https.get('https://registry.npmjs.org/jsform-cli/latest', { timeout: 3000 }, (res) => {
        let body = '';
        res.on('data', chunk => { body += chunk; });
        res.on('end', () => {
            try {
                const latest = JSON.parse(body).version;
                console.log(`  Última en npm:          v${latest}`);
                const active = projectVersion || cliVersion;
                if (latest && active !== latest) {
                    console.log(`\n⬆️  Hay una actualización disponible (v${active} -> v${latest}).`);
                    if (projectMode.startsWith('node_module')) {
                        console.log(`   Actualiza con: npm install jsform-cli@latest`);
                    } else {
                        console.log(`   Actualiza el CLI con: npm install -g jsform-cli@latest && jsform update`);
                        console.log(`   (O migra a modo node_module siguiendo MIGRATION_V2.md)`);
                    }
                } else if (latest) {
                    console.log(`\n✅ Estás en la última versión disponible (v${latest}).`);
                }
            } catch (_) {
                console.log(`  Última en npm:          No se pudo interpretar la respuesta del registro.`);
            }
            console.log('');
        });
    });

    req.on('timeout', () => {
        req.destroy();
    });

    req.on('error', () => {
        console.log(`  Última en npm:          Sin conexión al registro npm (modo offline).\n`);
    });
}

// ==========================================
// COMANDO: jsform -v / --version
// ==========================================
else if (command === '-v' || command === '--version' || command === '-version') {
    const cliPackageJsonPath = path.join(__dirname, '..', 'package.json');
    const cliVersion = JSON.parse(fs.readFileSync(cliPackageJsonPath, 'utf8')).version;
    console.log(`jsform-cli v${cliVersion}`);
}

// ==========================================
// COMANDO NO RECONOCIDO O VACÍO
// ==========================================
else {
    console.log('🖥️  JSForm CLI - Winckaizer Edition');
    console.log('=================================');
    console.log('Comandos disponibles:');
    console.log('  jsform init <nombre>  -> Crea un proyecto nuevo con servidor local y auto-recarga');
    console.log('  jsform watch          -> Inicia el compilador de vistas (.designer.js) en el proyecto actual');
    console.log('  jsform check          -> Verifica la versión activa del framework y si hay actualizaciones en npm');
    console.log('  jsform update         -> Actualiza los archivos core/ del proyecto legacy de forma segura');
    console.log('  jsform -v, --version  -> Muestra la versión del CLI instalada');
}