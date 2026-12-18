// File: core/JSForm.ConfigStore.js

/**
 * Configuración por defecto de JSForm.
 * Permite que el framework funcione como node_module sin depender de
 * un import estático a '../jsform.config.js'.
 */
const DEFAULT_CONFIG = {
    appName: 'JSForm App',
    version: '1.0.0',
    environment: 'development',
    router: {
        defaultTarget: 'app-root',
        basePath: ''
    },
    api: {
        default: {
            baseUrl: '/api',
            timeout: 5000
        }
    },
    ui: {
        defaultLanguage: 'es',
        i18n: {
            path: '/app/i18n'
        }
    },
    security: {
        sanitizeLogs: true
    }
};

function isPlainObject(val) {
    return val !== null && typeof val === 'object' && !Array.isArray(val) && !(val instanceof RegExp) && !(val instanceof Date);
}

function deepMergeInto(target, source) {
    if (!isPlainObject(source)) return target;
    for (const key of Object.keys(source)) {
        const srcVal = source[key];
        if (srcVal === undefined) continue;
        if (isPlainObject(srcVal) && isPlainObject(target[key])) {
            deepMergeInto(target[key], srcVal);
        } else {
            target[key] = srcVal;
        }
    }
    return target;
}

/**
 * Instancia única y reactiva de configuración compartida por todos los módulos de JSForm.
 */
export const Config = deepMergeInto({}, DEFAULT_CONFIG);

let _customConfigApplied = false;

/**
 * Inyecta y fusiona la configuración del proyecto sobre los valores por defecto.
 * Mantiene la misma referencia del objeto Config para que todos los módulos
 * (Core, HttpClient, i18n, Logger) reflejen los cambios inmediatamente.
 * @param {object} userConfig - Objeto exportado desde jsform.config.js
 * @returns {object} Configuración fusionada activa
 */
export function setConfig(userConfig) {
    if (!isPlainObject(userConfig)) return Config;
    deepMergeInto(Config, userConfig);
    _customConfigApplied = true;
    return Config;
}

/**
 * Devuelve la configuración activa.
 * @returns {object}
 */
export function getConfig() {
    return Config;
}

/**
 * Indica si el proyecto ya inyectó una configuración explícita.
 * @returns {boolean}
 */
export function hasCustomConfig() {
    return _customConfigApplied;
}
