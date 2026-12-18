// File: core/JSForm.UserControl.js
import { Config } from './JSForm.ConfigStore.js';
import { i18n } from './JSForm.i18n.js';

/**
 * JSForm UserControl Base (v2.1+)
 * Permite crear componentes reutilizables compuestos (HTML + Designer + Lógica),
 * inspirados en System.Windows.Forms.UserControl con soporte para múltiples instancias
 * aisladas, props, estado local, eventos personalizados y montaje declarativo.
 */
export class UserControl {

    static _registry = new Map();
    static _templateCache = new Map();
    static _instanceCounter = 0;

    /**
     * Plantilla HTML inline opcional (ej. import tpl from './Card.html?raw').
     * Si se define, evita realizar peticiones HTTP fetch.
     * @type {string|Function|null}
     */
    static template = null;

    /**
     * Ruta explícita opcional hacia el archivo .html del control.
     * Si no se define, se resuelve por convención: `${basePath}/app/controls/<Name>/<Name>.html`.
     * @type {string|null}
     */
    static templateUrl = null;

    /**
     * Nombre base de carpeta/archivo del control (asignado automáticamente por *.designer.js).
     * @type {string|null}
     */
    static controlName = null;

    /**
     * Registra un UserControl para habilitar su montaje declarativo vía `<div data-control="Nombre">`.
     * @param {string} name - Nombre identificador del control (ej. 'ProductCard').
     * @param {typeof UserControl} ControlClass - Clase que extiende UserControl.
     */
    static register(name, ControlClass) {
        if (!name || typeof ControlClass !== 'function') {
            console.error('[JSForm.UserControl] ❌ register() requiere un nombre y una clase válida.');
            return;
        }
        this._registry.set(String(name).toLowerCase(), ControlClass);
    }

    /**
     * Obtiene una clase UserControl registrada por nombre.
     * @param {string} name
     * @returns {typeof UserControl | null}
     */
    static getRegistered(name) {
        if (!name) return null;
        return this._registry.get(String(name).toLowerCase()) || null;
    }

    /**
     * Limpia el caché de plantillas HTML cargadas por fetch.
     */
    static clearTemplateCache() {
        this._templateCache.clear();
    }

    /**
     * Monta automáticamente todos los elementos `[data-control]` encontrados dentro de un contenedor.
     * @param {HTMLElement} container
     * @returns {Promise<Array<UserControl>>} Lista de instancias montadas.
     */
    static async mountAll(container) {
        if (!container || typeof container.querySelectorAll !== 'function') return [];

        const placeholders = Array.from(container.querySelectorAll('[data-control]'));
        const mounted = [];

        for (const el of placeholders) {
            if (el.dataset?.jsformUcMounted === 'true') continue;

            const controlName = el.getAttribute('data-control') || el.dataset?.control;
            const ControlClass = this.getRegistered(controlName);
            if (!ControlClass) {
                console.warn(`[JSForm.UserControl] ⚠️ Control '${controlName}' no está registrado. Usa UserControl.register('${controlName}', Clase).`);
                continue;
            }

            let props = {};
            const rawProps = el.getAttribute('data-props') || el.dataset?.props;
            if (rawProps) {
                try {
                    props = JSON.parse(rawProps);
                } catch (err) {
                    console.warn(`[JSForm.UserControl] ⚠️ data-props inválido en '${controlName}':`, err.message);
                }
            }

            el.dataset.jsformUcMounted = 'true';
            const instance = new ControlClass(props);
            await instance.mount(el, { append: false });
            mounted.push(instance);
        }

        return mounted;
    }

    /**
     * @param {object} [props={}] - Propiedades de entrada pasadas por el padre.
     */
    constructor(props = {}) {
        this.props = props && typeof props === 'object' ? { ...props } : {};
        this.state = {};
        this.root = null;
        this.element = null;
        this._instanceId = `uc-${++UserControl._instanceCounter}`;
        this._mounted = false;
        this._abortController = null;
        this._eventBus = new Map();
        this._childControls = [];
    }

    /**
     * Indica si el control está montado actualmente en el DOM.
     */
    get isMounted() {
        return this._mounted;
    }

    /**
     * Busca elementos dentro del árbol DOM aislado de esta instancia.
     * @param {string} selector - Selector CSS estándar.
     * @returns {Array<HTMLElement>}
     */
    query(selector) {
        if (!this.root || typeof this.root.querySelectorAll !== 'function') return [];
        return Array.from(this.root.querySelectorAll(selector));
    }

    /**
     * Resuelve un elemento hijo por `data-ref` o `id` dentro del alcance de esta instancia.
     * Evita colisiones cuando existen múltiples instancias del mismo UserControl en pantalla.
     * @param {string} name - Nombre de referencia o ID (camelCase o kebab-case).
     * @returns {HTMLElement|null}
     */
    ref(name) {
        if (!this.root || !name || typeof this.root.querySelector !== 'function') return null;
        const kebab = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
        const selector = kebab !== name
            ? `[data-ref="${name}"], [data-ref="${kebab}"], #${name}, #${kebab}`
            : `[data-ref="${name}"], #${name}`;
        return this.root.querySelector(selector);
    }

    /**
     * Suscribe un listener a un evento personalizado emitido por este UserControl.
     * @param {string} eventName
     * @param {Function} handler
     * @returns {UserControl} this (para encadenamiento)
     */
    on(eventName, handler) {
        if (!eventName || typeof handler !== 'function') return this;
        if (!this._eventBus.has(eventName)) {
            this._eventBus.set(eventName, new Set());
        }
        this._eventBus.get(eventName).add(handler);
        return this;
    }

    /**
     * Elimina una suscripción previa de evento personalizado.
     * @param {string} eventName
     * @param {Function} handler
     * @returns {UserControl}
     */
    off(eventName, handler) {
        if (!eventName || !this._eventBus.has(eventName)) return this;
        if (handler) {
            this._eventBus.get(eventName).delete(handler);
        } else {
            this._eventBus.delete(eventName);
        }
        return this;
    }

    /**
     * Emite un evento hacia el padre (notifica listeners registrados con `.on()` y callbacks `props.on<Event>`).
     * @param {string} eventName - Ej. 'select' (también invoca `props.onSelect` si existe).
     * @param {any} [payload] - Datos del evento.
     */
    emit(eventName, payload) {
        const handlers = this._eventBus.get(eventName);
        if (handlers) {
            for (const handler of handlers) {
                try {
                    handler(payload, this);
                } catch (err) {
                    console.error(`[JSForm.UserControl] ❌ Error en listener '${eventName}':`, err);
                }
            }
        }

        // Convención estilo React/WinForms: emit('select', data) -> props.onSelect(data, this)
        const propCallbackName = `on${eventName.charAt(0).toUpperCase()}${eventName.slice(1)}`;
        if (typeof this.props?.[propCallbackName] === 'function') {
            try {
                this.props[propCallbackName](payload, this);
            } catch (err) {
                console.error(`[JSForm.UserControl] ❌ Error en prop '${propCallbackName}':`, err);
            }
        }
    }

    /**
     * Actualiza el estado local del control y dispara `onUpdate(prevProps, prevState)` si está montado.
     * @param {object|Function} partialState - Objeto parcial o función `(prevState, props) => partialState`.
     */
    setState(partialState) {
        const prevState = { ...this.state };
        const prevProps = { ...this.props };
        const patch = typeof partialState === 'function' ? partialState(prevState, prevProps) : partialState;
        if (patch && typeof patch === 'object') {
            this.state = { ...this.state, ...patch };
            if (this._mounted && typeof this.onUpdate === 'function') {
                this.onUpdate(prevProps, prevState);
            }
        }
    }

    /**
     * Actualiza las props del control y dispara `onUpdate(prevProps, prevState)` si está montado.
     * @param {object} nextProps
     */
    setProps(nextProps) {
        if (!nextProps || typeof nextProps !== 'object') return;
        const prevProps = { ...this.props };
        const prevState = { ...this.state };
        this.props = { ...this.props, ...nextProps };
        if (this._mounted && typeof this.onUpdate === 'function') {
            this.onUpdate(prevProps, prevState);
        }
    }

    /**
     * Resuelve el HTML del control desde `static template` o vía `fetch` con caché.
     * @private
     */
    async _loadTemplate() {
        const ctor = this.constructor;

        if (typeof ctor.template === 'function') {
            return ctor.template(this.props, this.state);
        }
        if (typeof ctor.template === 'string') {
            return ctor.template;
        }

        const base = (Config.router?.basePath || '').replace(/\/+$/, '');
        const inferredName = ctor.controlName
            || ctor.name.replace(/(Control|Designer)$/, '');
        const url = ctor.templateUrl
            ? (ctor.templateUrl.startsWith('http') || (base && ctor.templateUrl.startsWith(base))
                ? ctor.templateUrl
                : `${base}${ctor.templateUrl.startsWith('/') ? ctor.templateUrl : '/' + ctor.templateUrl}`)
            : `${base}/app/controls/${inferredName}/${inferredName}.html`;

        if (UserControl._templateCache.has(url)) {
            return UserControl._templateCache.get(url);
        }

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`[JSForm.UserControl] No se pudo cargar la plantilla '${url}' (HTTP ${response.status}).`);
        }

        const html = await response.text();
        UserControl._templateCache.set(url, html);
        return html;
    }

    /**
     * Monta el UserControl dentro de un contenedor DOM (HTMLElement o selector/ID).
     * @param {HTMLElement|string} container - Elemento destino o ID/selector CSS.
     * @param {object} [options={}] - `{ append: false }` (por defecto reemplaza el contenido del contenedor).
     * @returns {Promise<UserControl>}
     */
    async mount(container, { append = false } = {}) {
        const target = typeof container === 'string'
            ? (document.getElementById(container) || document.querySelector(container))
            : container;

        if (!target) {
            console.error(`[JSForm.UserControl] ❌ Contenedor de montaje no encontrado:`, container);
            return this;
        }

        if (this._mounted) {
            this.destroy();
        }

        const html = await this._loadTemplate();

        const wrapper = document.createElement('div');
        wrapper.setAttribute('data-jsform-uc', this._instanceId);
        wrapper.setAttribute('data-jsform-control', this.constructor.controlName || this.constructor.name);
        wrapper.innerHTML = html;

        if (!append) {
            target.innerHTML = '';
        }
        target.appendChild(wrapper);

        this.root = wrapper;
        this.element = wrapper;

        // Aplicar traducciones i18n al subárbol del control
        if (typeof i18n?.apply === 'function') {
            i18n.apply(this.root);
        }

        // Enlazar eventos delegados aislados a esta instancia
        this._abortController = new AbortController();
        this.autoBindEvents();

        // Montar controles declarativos anidados ([data-control]) dentro de este UserControl
        this._childControls = await UserControl.mountAll(this.root);

        this._mounted = true;
        if (typeof this.onMount === 'function') {
            await this.onMount();
        }

        return this;
    }

    /**
     * Motor de Auto-Binding aislado a `this.root`.
     * Soporta métodos `[refOrId]_[event]` y `cls_[className]_[event]` (incluyendo `blur`/`focus` en fase de captura)
     * con limpieza automática mediante AbortController al destruir el control.
     */
    autoBindEvents() {
        if (!this.root || typeof this.root.addEventListener !== 'function') return;

        let currentProto = Object.getPrototypeOf(this);
        const methods = new Set();
        while (currentProto && currentProto !== UserControl.prototype && currentProto !== Object.prototype) {
            Object.getOwnPropertyNames(currentProto).forEach(m => {
                if (m !== 'constructor') methods.add(m);
            });
            currentProto = Object.getPrototypeOf(currentProto);
        }

        const signal = this._abortController?.signal;
        const rootElement = this.root;

        methods.forEach(method => {
            if (method.includes('_') && !method.startsWith('_')) {
                const lastUnderscore = method.lastIndexOf('_');
                const targetName = method.substring(0, lastUnderscore);
                const eventType = method.substring(lastUnderscore + 1);
                const useCapture = (eventType === 'blur' || eventType === 'focus');
                const listenerOptions = signal ? { capture: useCapture, signal } : useCapture;

                if (targetName.startsWith('cls_') && typeof this[method] === 'function') {
                    const rawClassName = targetName.substring(4);
                    const className = rawClassName.replace(/_/g, '-');
                    rootElement.addEventListener(eventType, (e) => {
                        const targetElement = e.target?.closest?.('.' + targetName)
                            || e.target?.closest?.('.' + className)
                            || e.target?.closest?.('.' + rawClassName);
                        if (targetElement && rootElement.contains(targetElement)) {
                            const ownerUc = targetElement.closest?.('[data-jsform-uc]');
                            if (!ownerUc || ownerUc === rootElement) {
                                this[method](e, targetElement);
                            }
                        }
                    }, listenerOptions);
                } else if (typeof this[method] === 'function') {
                    const kebabTargetName = targetName.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
                    const selector = kebabTargetName !== targetName
                        ? `[data-ref="${targetName}"], [data-ref="${kebabTargetName}"], #${targetName}, #${kebabTargetName}`
                        : `[data-ref="${targetName}"], #${targetName}`;

                    rootElement.addEventListener(eventType, (e) => {
                        const targetElement = e.target?.closest?.(selector);
                        if (targetElement && rootElement.contains(targetElement)) {
                            const ownerUc = targetElement.closest?.('[data-jsform-uc]');
                            if (!ownerUc || ownerUc === rootElement) {
                                this[method](e, targetElement);
                            }
                        }
                    }, listenerOptions);
                }
            }
        });
    }

    /**
     * Desmonta el control, destruye controles hijos, limpia listeners DOM y remueve el nodo raíz.
     */
    destroy() {
        if (!this._mounted && !this.root) return;

        for (const child of this._childControls) {
            try {
                child.destroy();
            } catch (err) {
                console.error('[JSForm.UserControl] ❌ Error destruyendo control hijo:', err);
            }
        }
        this._childControls = [];

        if (typeof this.onDestroy === 'function') {
            try {
                this.onDestroy();
            } catch (err) {
                console.error('[JSForm.UserControl] ❌ Error en onDestroy():', err);
            }
        }

        if (this._abortController) {
            this._abortController.abort();
            this._abortController = null;
        }

        this._eventBus.clear();

        if (this.root && typeof this.root.remove === 'function') {
            this.root.remove();
        } else if (this.root?.parentNode) {
            this.root.parentNode.removeChild(this.root);
        }

        this.root = null;
        this.element = null;
        this._mounted = false;
    }

    /** Hook opcional ejecutado inmediatamente después de montar el control en el DOM. */
    onMount() {}

    /** Hook opcional ejecutado cuando cambian `props` o `state` mediante `setProps()` / `setState()`. */
    onUpdate(_prevProps, _prevState) {}

    /** Hook opcional ejecutado justo antes de desmontar el control del DOM. */
    onDestroy() {}
}
