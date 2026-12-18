// File: core/JSForm.HttpClient.js
import { Config } from './JSForm.ConfigStore.js';

/**
 * Un cliente HTTP robusto para realizar peticiones a APIs.
 * Inspirado en la simplicidad de jQuery.ajax pero usando fetch y Promises.
 */
export class HttpClient {

    /**
     * Realiza una petición GET.
     * @param {string} endpoint - El endpoint de la API (ej. '/users').
     * @param {object} [options] - Opciones de la petición, incluyendo callbacks.
     */
    static get(endpoint, options = {}) {
        return this._request('GET', endpoint, null, options);
    }

    /**
     * Realiza una petición POST.
     * @param {string} endpoint - El endpoint de la API.
     * @param {object} data - El objeto de datos a enviar en el body.
     * @param {object} [options] - Opciones de la petición, incluyendo callbacks.
     */
    static post(endpoint, data, options = {}) {
        return this._request('POST', endpoint, data, options);
    }

    /**
     * Realiza una petición PUT.
     * @param {string} endpoint - El endpoint de la API.
     * @param {object} data - El objeto de datos a enviar en el body.
     * @param {object} [options] - Opciones de la petición, incluyendo callbacks.
     */
    static put(endpoint, data, options = {}) {
        return this._request('PUT', endpoint, data, options);
    }

    /**
     * Realiza una petición DELETE.
     * @param {string} endpoint - El endpoint de la API.
     * @param {object} [options] - Opciones de la petición, incluyendo callbacks.
     */
    static delete(endpoint, options = {}) {
        return this._request('DELETE', endpoint, null, options);
    }

    /**
     * Realiza una petición PATCH.
     * @param {string} endpoint - El endpoint de la API.
     * @param {object} [data] - El objeto de datos a enviar en el body (opcional).
     * @param {object} [options] - Opciones de la petición, incluyendo callbacks.
     */
    static patch(endpoint, data = null, options = {}) {
        return this._request('PATCH', endpoint, data, options);
    }

    /**
     * Alias semántico para subida de archivos (FormData, Blob, File o ArrayBuffer).
     * @param {string} endpoint - El endpoint o URL prefirmada de destino.
     * @param {FormData|Blob|File|ArrayBuffer|ArrayBufferView} data - Carga binaria o multipart.
     * @param {object} [options] - Opciones de la petición (incluyendo onUploadProgress, method, etc.).
     */
    static upload(endpoint, data, options = {}) {
        const { method = 'POST', ...rest } = options;
        return this._request(method, endpoint, data, rest);
    }

    /**
     * Alias semántico para descarga binaria de archivos (por defecto responseType: 'blob').
     * @param {string} endpoint - El endpoint de la API.
     * @param {object} [options] - Opciones de la petición.
     */
    static download(endpoint, options = {}) {
        return this._request('GET', endpoint, null, { responseType: 'blob', ...options });
    }

    static _globalErrorHandler = null;
    static _validateResponse = null;
    static _rejectOnError = false;

    /**
     * Configura si las peticiones deben rechazar la promesa ante errores HTTP/red
     * en lugar de retornar `null` (opt-in, por defecto `false` para retrocompatibilidad).
     * @param {boolean} enabled
     */
    static setRejectOnError(enabled) {
        HttpClient._rejectOnError = Boolean(enabled);
    }

    /**
     * Registra un manejador global de errores en tiempo de ejecución.
     * @param {function} handler - (error, status, data, context) => boolean|void. Retornar true indica que el error fue resuelto y previene el callback local de error.
     */
    static setGlobalErrorHandler(handler) {
        HttpClient._globalErrorHandler = typeof handler === 'function' ? handler : null;
    }

    /**
     * Registra un validador global de respuestas en tiempo de ejecución.
     * Permite inspeccionar respuestas con HTTP 200 que contienen errores de negocio en el payload (ej. { success: false, code: 401 }).
     * @param {function} validator - (data, response, context) => Error|string|null. Si retorna un Error o string, se trata como fallo.
     */
    static setResponseValidator(validator) {
        HttpClient._validateResponse = typeof validator === 'function' ? validator : null;
    }

    /**
     * Determina si la carga es una instancia de FormData.
     * @private
     */
    static _isFormData(data) {
        return typeof FormData !== 'undefined' && data instanceof FormData;
    }

    /**
     * Determina si la carga es un cuerpo binario (Blob, File, ArrayBuffer o TypedArray).
     * @private
     */
    static _isBinaryBody(data) {
        if (!data) return false;
        const isBlob = typeof Blob !== 'undefined' && data instanceof Blob;
        const isBuffer = typeof ArrayBuffer !== 'undefined' && (data instanceof ArrayBuffer || ArrayBuffer.isView(data));
        return isBlob || isBuffer;
    }

    /**
     * Construye los headers finales respetando cargas FormData, binarias o JSON.
     * @private
     */
    static _buildHeaders(apiConfigHeaders = {}, customHeaders = {}, data = null) {
        if (this._isFormData(data)) {
            const headers = { ...apiConfigHeaders, ...customHeaders };
            delete headers['Content-Type'];
            delete headers['content-type'];
            return headers;
        }

        if (this._isBinaryBody(data)) {
            const explicitContentType =
                customHeaders?.['Content-Type'] ||
                customHeaders?.['content-type'] ||
                apiConfigHeaders?.['Content-Type'] ||
                apiConfigHeaders?.['content-type'];

            const headers = { ...apiConfigHeaders, ...customHeaders };
            if (!explicitContentType) {
                headers['Content-Type'] = data.type || 'application/octet-stream';
            }
            return headers;
        }

        return {
            'Content-Type': 'application/json',
            ...apiConfigHeaders,
            ...customHeaders
        };
    }

    /**
     * Prepara el cuerpo de la petición sin serializar payloads binarios ni FormData.
     * @private
     */
    static _serializeBody(data) {
        if (data === null || data === undefined) return undefined;
        if (this._isFormData(data) || this._isBinaryBody(data)) return data;
        return JSON.stringify(data);
    }

    /**
     * Extrae el nombre de archivo desde la cabecera Content-Disposition si está presente.
     * @private
     */
    static _extractFilename(contentDisposition) {
        if (!contentDisposition || typeof contentDisposition !== 'string') return null;

        const utf8Match = contentDisposition.match(/filename\*\s*=\s*(?:UTF-8''|utf-8'')?([^;\r\n"]+)/i);
        if (utf8Match && utf8Match[1]) {
            const raw = utf8Match[1].trim().replace(/^["']|["']$/g, '');
            try {
                return decodeURIComponent(raw);
            } catch (_) {
                return raw;
            }
        }

        const quotedMatch = contentDisposition.match(/filename\s*=\s*"([^"]+)"/i);
        if (quotedMatch && quotedMatch[1]) {
            return quotedMatch[1].trim();
        }

        const plainMatch = contentDisposition.match(/filename\s*=\s*([^;\r\n]+)/i);
        if (plainMatch && plainMatch[1]) {
            return plainMatch[1].trim();
        }

        return null;
    }

    /**
     * Intenta parsear un texto como JSON; si está vacío devuelve null y si no es JSON devuelve el texto.
     * @private
     */
    static _tryParseErrorPayload(text) {
        if (!text) return null;
        try {
            return JSON.parse(text);
        } catch (_) {
            return text;
        }
    }

    /**
     * Ejecuta la petición mediante XMLHttpRequest para soportar progreso de subida (onUploadProgress).
     * @private
     */
    static _sendWithXHR({ method, url, headers, body, timeout, responseType, credentials, onUploadProgress }) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open(method, url, true);
            xhr.timeout = timeout;

            if (credentials === 'include') {
                xhr.withCredentials = true;
            }

            if (responseType === 'blob') {
                xhr.responseType = 'blob';
            } else if (responseType === 'arrayBuffer') {
                xhr.responseType = 'arraybuffer';
            } else {
                xhr.responseType = 'text';
            }

            if (headers) {
                Object.entries(headers).forEach(([key, value]) => {
                    if (value !== undefined && value !== null) {
                        xhr.setRequestHeader(key, value);
                    }
                });
            }

            if (xhr.upload && typeof onUploadProgress === 'function') {
                xhr.upload.onprogress = (event) => {
                    const loaded = event.loaded || 0;
                    const total = event.total || 0;
                    const percent = event.lengthComputable && total > 0
                        ? Math.round((loaded / total) * 100)
                        : 0;
                    onUploadProgress(percent, loaded, total, event);
                };
            }

            xhr.onload = async () => {
                const ok = xhr.status >= 200 && xhr.status < 300;
                const responseLike = {
                    ok,
                    status: xhr.status,
                    statusText: xhr.statusText,
                    headers: {
                        get: (name) => xhr.getResponseHeader(name)
                    }
                };

                let responseData = null;
                if (!ok) {
                    if (xhr.responseType === 'blob' && xhr.response && typeof xhr.response.text === 'function') {
                        const errText = await xhr.response.text().catch(() => '');
                        responseData = this._tryParseErrorPayload(errText);
                    } else if (xhr.responseType === 'arraybuffer' && xhr.response) {
                        try {
                            const errText = new TextDecoder().decode(xhr.response);
                            responseData = this._tryParseErrorPayload(errText);
                        } catch (_) {
                            responseData = null;
                        }
                    } else {
                        responseData = this._tryParseErrorPayload(xhr.responseText);
                    }
                } else if (responseType === 'blob') {
                    const blob = xhr.response;
                    const contentType = responseLike.headers.get('Content-Type') || '';
                    const filename = this._extractFilename(responseLike.headers.get('Content-Disposition'));
                    responseData = { blob, status: xhr.status, contentType, filename };
                } else if (responseType === 'arrayBuffer') {
                    responseData = xhr.response;
                } else if (responseType === 'text') {
                    responseData = xhr.responseText;
                } else {
                    try {
                        responseData = xhr.responseText ? JSON.parse(xhr.responseText) : null;
                    } catch (_) {
                        responseData = null;
                    }
                }

                resolve({ response: responseLike, responseData });
            };

            xhr.onerror = () => reject(new Error('Network Error'));
            xhr.ontimeout = () => {
                const err = new Error(`Request timeout after ${timeout}ms`);
                err.name = 'AbortError';
                reject(err);
            };
            xhr.onabort = () => {
                const err = new Error('Request aborted');
                err.name = 'AbortError';
                reject(err);
            };

            xhr.send(body !== undefined ? body : null);
        });
    }

    /**
     * Método privado que gestiona toda la lógica de la petición.
     * @private
     */
    static async _request(method, endpoint, data, options) {
        const { 
            beforeSend, 
            success, 
            error, 
            complete, 
            headers: customHeaders, 
            api: apiKey = 'default',
            skipGlobalError = false,
            forceLocalError = false,
            validateResponse: localValidator,
            errorHandler: localErrorHandler,
            responseType = 'json',
            onUploadProgress,
            rejectOnError,
            _retryCount = 0,
            ...fetchExtras 
        } = options;

        // 1. Determinar la configuración de API a usar
        let apiConfig = Config.api?.[apiKey];

        // Soporte para la configuración antigua (plana) para no romper proyectos existentes
        if (!apiConfig && apiKey === 'default' && Config.api?.baseUrl) {
            console.warn('[HttpClient] Estás usando una configuración de API obsoleta. Considera actualizar jsform.config.js a la nueva estructura con claves (ej. "default").');
            apiConfig = {
                baseUrl: Config.api.baseUrl,
                timeout: Config.api.timeout
            };
        }

        // Ejecutar beforeSend si existe (ideal para mostrar un spinner)
        if (typeof beforeSend === 'function') {
            beforeSend();
        }

        // Si después de todo no tenemos config, es un error.
        if (!apiConfig) {
            const err = new Error(`La configuración para la API '${apiKey}' no se encontró en jsform.config.js`);
            if (typeof error === 'function') error(err); else console.error(err);
            if (typeof complete === 'function') complete();
            return null;
        }

        // 2. Configurar AbortController para el timeout usando la config de la API seleccionada
        const controller = new AbortController();
        const timeout = options.timeout || apiConfig.timeout || 5000;
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            // 3. Construir la petición
            const url = /^https?:\/\//i.test(endpoint) ? endpoint : `${apiConfig.baseUrl}${endpoint}`;
            const headers = this._buildHeaders(apiConfig.headers || {}, customHeaders || {}, data);
            const body = this._serializeBody(data);

            let response;
            let responseData;

            if (typeof onUploadProgress === 'function' && typeof XMLHttpRequest !== 'undefined') {
                clearTimeout(timeoutId);
                ({ response, responseData } = await this._sendWithXHR({
                    method,
                    url,
                    headers,
                    body,
                    timeout,
                    responseType,
                    credentials: fetchExtras.credentials,
                    onUploadProgress
                }));
            } else {
                const fetchOptions = {
                    method,
                    headers,
                    signal: controller.signal,
                    ...fetchExtras // Permite pasar opciones extra como 'credentials', 'mode', etc.
                };
                if (body !== undefined) {
                    fetchOptions.body = body;
                }

                // 4. Realizar la petición fetch
                response = await fetch(url, fetchOptions);
                clearTimeout(timeoutId);

                // 5. Procesar la respuesta según responseType y estado HTTP
                if (!response.ok) {
                    const errText = await response.text().catch(() => '');
                    responseData = this._tryParseErrorPayload(errText);
                } else if (responseType === 'blob') {
                    const blob = await response.blob();
                    const contentType = response.headers?.get?.('Content-Type') || '';
                    const filename = this._extractFilename(response.headers?.get?.('Content-Disposition'));
                    responseData = { blob, status: response.status, contentType, filename };
                } else if (responseType === 'text') {
                    responseData = await response.text();
                } else if (responseType === 'arrayBuffer') {
                    responseData = await response.arrayBuffer();
                } else {
                    responseData = await response.json().catch(() => null);
                }
            }

            // 6. Validar respuesta de negocio si existe un validador configurado (aplica a respuestas JSON)
            const responseValidator = localValidator 
                || apiConfig.validateResponse 
                || HttpClient._validateResponse 
                || Config.api?.validateResponse;

            let businessError = null;
            if (responseType === 'json' && typeof responseValidator === 'function') {
                businessError = responseValidator(responseData, response, { method, endpoint, apiKey, options });
            }

            if (response.ok && !businessError) {
                if (typeof success === 'function') {
                    success(responseData, response.status, response);
                }
                return responseData;
            } else {
                let err;
                if (businessError instanceof Error) {
                    err = businessError;
                } else if (businessError) {
                    err = new Error(typeof businessError === 'string' ? businessError : (responseData?.message || 'Error de API / Negocio'));
                } else {
                    err = new Error(response.statusText || 'API Error');
                }

                err.response = response;
                err.data = responseData;
                err.status = businessError ? (businessError.status || responseData?.status || responseData?.code || response.status || 400) : response.status;
                throw err;
            }
        } catch (err) {
            clearTimeout(timeoutId);
            // 7. Manejar errores (de red, timeout, HTTP o de negocio)
            const status = err.status || err.response?.status || 0;
            const errData = err.data;
            let handledGlobally = false;

            const shouldReject = rejectOnError
                ?? apiConfig.rejectOnError
                ?? HttpClient._rejectOnError
                ?? Config.api?.rejectOnError
                ?? false;

            const context = {
                method,
                endpoint,
                apiKey,
                options,
                response: err.response,
                retryCount: _retryCount,
                retry: (overrideOptions = {}) => this._request(method, endpoint, data, {
                    ...options,
                    ...overrideOptions,
                    headers: {
                        ...(options.headers || {}),
                        ...(overrideOptions.headers || {})
                    },
                    _retryCount: _retryCount + 1
                })
            };

            // Resolver el manejador global (por orden: localErrorHandler -> apiConfig.errorHandler -> HttpClient._globalErrorHandler -> Config.api.globalErrorHandler)
            const globalHandler = localErrorHandler 
                || apiConfig.errorHandler 
                || HttpClient._globalErrorHandler 
                || Config.api?.globalErrorHandler;

            if (!skipGlobalError && typeof globalHandler === 'function') {
                try {
                    const result = await globalHandler(err, status, errData, context);
                    // Si el manejador asíncrono resolvió con un reintento exitoso ({ handled: true, data })
                    if (result && typeof result === 'object' && result.handled === true && 'data' in result) {
                        return result.data;
                    }
                    // Si el manejador retorna true explícitamente, se considera consumido/resuelto
                    if (result === true) {
                        handledGlobally = true;
                    }
                } catch (handlerErr) {
                    console.error('[HttpClient] Error dentro de globalErrorHandler:', handlerErr);
                }
            }

            // Si no fue consumido globalmente, o si se especificó forceLocalError, invocar callback de error local
            if (typeof error === 'function') {
                if (!handledGlobally || forceLocalError) {
                    error(err, status, errData, handledGlobally);
                }
            } else if (!handledGlobally && !skipGlobalError && !shouldReject) {
                // Fallback a la consola si nadie lo manejó
                console.error(`[HttpClient Error] [${method} ${endpoint}] Status: ${status}`, err);
            }

            if (shouldReject) {
                throw err;
            }

            return null;
        } finally {
            // 8. Ejecutar complete si existe (ideal para ocultar el spinner)
            if (typeof complete === 'function') {
                complete();
            }
        }
    }
}