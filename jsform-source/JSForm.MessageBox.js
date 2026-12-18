// File: core/JSForm.MessageBox.js
import { Control } from './JSForm.Control.js';
import { i18n } from './JSForm.i18n.js';

/**
 * Un componente de diálogo modal moderno, movible, accesible y asíncrono.
 * Utiliza Promises para devolver el resultado de la acción del usuario.
 */
export class MessageBox {

    static _dialogCounter = 0;

    // Simula Enums para facilitar el uso, al estilo WinForms
    static Buttons = {
        OK: 'ok',
        OKCancel: 'ok_cancel',
        YesNo: 'yes_no',
        YesNoCancel: 'yes_no_cancel'
    };

    static Icon = {
        None: 'none',
        Info: 'info',
        Question: 'question',
        Warning: 'warning',
        Error: 'error'
    };

    /**
     * Resuelve una traducción usando JSForm.i18n si existe, con fallback predeterminado.
     * @private
     */
    static _t(key, fallback) {
        if (typeof i18n !== 'undefined' && typeof i18n.get === 'function' && key) {
            const translated = i18n.get(key);
            if (translated && translated !== key) {
                return translated;
            }
        }
        return fallback;
    }

    /**
     * Asigna contenido a un elemento usando `textContent` por defecto (protección XSS)
     * o `innerHTML` únicamente si `allowHtml === true`.
     * @private
     */
    static _setContent(el, value, allowHtml = false) {
        const text = value === null || value === undefined ? '' : String(value);
        if (allowHtml === true) {
            el.innerHTML = text;
        } else {
            el.textContent = text;
        }
    }

    /**
     * Muestra un cuadro de diálogo y espera la interacción del usuario.
     * @param {string} title - El texto que aparecerá en la cabecera.
     * @param {string} message - El mensaje principal del diálogo.
     * @param {MessageBox.Buttons} [buttons=MessageBox.Buttons.OK] - La combinación de botones a mostrar.
     * @param {MessageBox.Icon} [icon=MessageBox.Icon.None] - El icono a mostrar junto al mensaje.
     * @param {object} [options={}] - Opciones adicionales:
     *    - labels: {object} Overrides de texto por botón ({ ok, cancel, yes, no }).
     *    - i18n: {object} Claves personalizadas de traducción ({ ok, cancel, yes, no }).
     *    - danger: {boolean} Aplica estilo destructivo (`jsform-btn-danger`) al botón principal.
     *    - allowHtml: {boolean} Si es true, permite HTML en title/message (por defecto false).
     *    - closeOnBackdrop: {boolean} Si es true, cierra al hacer clic fuera del diálogo (por defecto false).
     * @returns {Promise<string>} Una promesa que se resuelve con el ID del botón pulsado (ej. 'ok', 'cancel', 'yes', 'no').
     */
    static show(title, message, buttons = MessageBox.Buttons.OK, icon = MessageBox.Icon.None, options = {}) {
        return new Promise(resolve => {
            const opts = options && typeof options === 'object' ? options : {};
            const allowHtml = opts.allowHtml === true;
            const danger = opts.danger === true;
            const closeOnBackdrop = opts.closeOnBackdrop === true;
            const customLabels = opts.labels || {};
            const i18nKeys = {
                ok: 'messagebox.ok',
                cancel: 'messagebox.cancel',
                yes: 'messagebox.yes',
                no: 'messagebox.no',
                ...(opts.i18n || {})
            };

            const dialogId = ++MessageBox._dialogCounter;
            const titleId = `jsform-msgbox-title-${dialogId}`;
            const descId = `jsform-msgbox-desc-${dialogId}`;

            // 1. Crear los elementos del DOM
            const overlay = document.createElement('div');
            overlay.className = 'jsform-messagebox-overlay';

            const dialog = document.createElement('div');
            dialog.className = 'jsform-messagebox-window';
            dialog.setAttribute('role', 'dialog');
            dialog.setAttribute('aria-modal', 'true');
            dialog.setAttribute('aria-labelledby', titleId);
            dialog.setAttribute('aria-describedby', descId);

            const header = document.createElement('div');
            header.className = 'jsform-messagebox-header';
            const titleSpan = document.createElement('span');
            titleSpan.id = titleId;
            this._setContent(titleSpan, title, allowHtml);
            header.appendChild(titleSpan);

            const body = document.createElement('div');
            body.className = 'jsform-messagebox-body';
            const iconDiv = document.createElement('div');
            iconDiv.className = `jsform-messagebox-icon icon-${icon}`;
            iconDiv.setAttribute('aria-hidden', 'true');
            const messageP = document.createElement('p');
            messageP.id = descId;
            this._setContent(messageP, message, allowHtml);
            body.appendChild(iconDiv);
            body.appendChild(messageP);

            const footer = document.createElement('div');
            footer.className = 'jsform-messagebox-footer';

            const buttonsToShow = String(buttons || MessageBox.Buttons.OK).split('_'); // 'ok_cancel' -> ['ok', 'cancel']
            const dismissValue = buttonsToShow.includes('cancel')
                ? 'cancel'
                : (buttonsToShow.includes('no') ? 'no' : buttonsToShow[buttonsToShow.length - 1] || 'ok');

            let closed = false;
            let cleanupDrag = null;

            const onKeyDown = (e) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeDialog(dismissValue);
                }
            };

            const onOverlayClick = (e) => {
                if (closeOnBackdrop && e.target === overlay) {
                    closeDialog(dismissValue);
                }
            };

            // Función para cerrar, limpiar listeners y resolver la promesa
            const closeDialog = (result) => {
                if (closed) return;
                closed = true;
                document.removeEventListener('keydown', onKeyDown);
                overlay.removeEventListener('click', onOverlayClick);
                if (typeof cleanupDrag === 'function') cleanupDrag();
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
                resolve(result);
            };

            // 2. Crear los botones según la configuración e i18n
            const buttonConfigs = {
                'ok': { text: customLabels.ok ?? this._t(i18nKeys.ok, 'OK'), value: 'ok' },
                'cancel': { text: customLabels.cancel ?? this._t(i18nKeys.cancel, 'Cancelar'), value: 'cancel' },
                'yes': { text: customLabels.yes ?? this._t(i18nKeys.yes, 'Sí'), value: 'yes' },
                'no': { text: customLabels.no ?? this._t(i18nKeys.no, 'No'), value: 'no' }
            };

            buttonsToShow.forEach((btnKey, index) => {
                const config = buttonConfigs[btnKey];
                if (config) {
                    let btnClass = 'jsform-messagebox-button';
                    if (index === 0) {
                        btnClass += danger ? ' jsform-btn-danger' : ' jsform-btn-primary';
                    } else {
                        btnClass += ' jsform-btn-secondary';
                    }

                    const buttonControl = new Control('button', `msgbox-btn-${config.value}`, {
                        text: config.text,
                        className: btnClass,
                        events: {
                            click: () => closeDialog(config.value)
                        }
                    });
                    buttonControl.renderTo(footer);
                }
            });

            // 3. Ensamblar el diálogo
            dialog.appendChild(header);
            dialog.appendChild(body);
            dialog.appendChild(footer);
            overlay.appendChild(dialog);
            document.body.appendChild(overlay);

            // Centrar el diálogo inicial
            dialog.style.left = `calc(50% - ${dialog.offsetWidth / 2}px)`;
            dialog.style.top = `calc(50% - ${dialog.offsetHeight / 2}px)`;

            // Inicializar las posiciones actuales para el drag and drop
            dialog.style.left = dialog.offsetLeft + "px";
            dialog.style.top = dialog.offsetTop + "px";

            // 4. Listeners de accesibilidad y arrastre (drag and drop)
            document.addEventListener('keydown', onKeyDown);
            if (closeOnBackdrop) {
                overlay.addEventListener('click', onOverlayClick);
            }
            cleanupDrag = this.makeDraggable(dialog, header);
        });
    }

    /**
     * Muestra un cuadro de diálogo con campo de entrada de texto y espera la interacción del usuario.
     * @param {string} title - El texto de la cabecera del diálogo.
     * @param {string} message - El mensaje descriptivo o instrucción.
     * @param {string} [defaultValue=''] - Valor inicial precargado en el campo de texto.
     * @param {object} [options={}] - Opciones adicionales de configuración:
     *    - placeholder: {string} Texto de ayuda en el input.
     *    - inputType: {string} 'text' | 'password' | 'email' | 'number' (por defecto 'text').
     *    - required: {boolean} Si es true, el campo no permite aceptar vacío.
     *    - okText: {string} Texto del botón de confirmación (override explícito).
     *    - cancelText: {string} Texto del botón de cancelación (override explícito).
     *    - labels: {object} Overrides de texto ({ ok, cancel }).
     *    - i18n: {object} Claves personalizadas de traducción ({ ok, cancel }).
     *    - danger: {boolean} Aplica estilo destructivo al botón de confirmación.
     *    - allowHtml: {boolean} Si es true, permite HTML en title/message (por defecto false).
     *    - closeOnBackdrop: {boolean} Si es true, cierra con null al hacer clic fuera (por defecto false).
     *    - icon: {MessageBox.Icon} Icono opcional a mostrar junto al mensaje.
     * @returns {Promise<string|null>} Resuelve con el string ingresado al presionar 'Aceptar', o null si cancela o cierra.
     */
    static prompt(title, message, defaultValue = '', options = {}) {
        return new Promise(resolve => {
            const opts = options && typeof options === 'object' ? options : {};
            const inputType = opts.inputType || 'text';
            const placeholder = opts.placeholder || '';
            const required = opts.required || false;
            const allowHtml = opts.allowHtml === true;
            const danger = opts.danger === true;
            const closeOnBackdrop = opts.closeOnBackdrop === true;
            const i18nKeys = {
                ok: 'messagebox.ok',
                cancel: 'messagebox.cancel',
                ...(opts.i18n || {})
            };
            const okText = opts.okText ?? opts.labels?.ok ?? this._t(i18nKeys.ok, 'Aceptar');
            const cancelText = opts.cancelText ?? opts.labels?.cancel ?? this._t(i18nKeys.cancel, 'Cancelar');
            const icon = opts.icon || MessageBox.Icon.None;

            const dialogId = ++MessageBox._dialogCounter;
            const titleId = `jsform-msgbox-title-${dialogId}`;
            const descId = `jsform-msgbox-desc-${dialogId}`;

            const overlay = document.createElement('div');
            overlay.className = 'jsform-messagebox-overlay';

            const dialog = document.createElement('div');
            dialog.className = 'jsform-messagebox-window jsform-messagebox-prompt';
            dialog.setAttribute('role', 'dialog');
            dialog.setAttribute('aria-modal', 'true');
            dialog.setAttribute('aria-labelledby', titleId);
            dialog.setAttribute('aria-describedby', descId);

            const header = document.createElement('div');
            header.className = 'jsform-messagebox-header';
            const titleSpan = document.createElement('span');
            titleSpan.id = titleId;
            this._setContent(titleSpan, title, allowHtml);
            header.appendChild(titleSpan);

            const body = document.createElement('div');
            body.className = 'jsform-messagebox-body jsform-messagebox-body-prompt';

            const messageRow = document.createElement('div');
            messageRow.className = 'jsform-prompt-message-row';
            if (icon && icon !== MessageBox.Icon.None) {
                const iconDiv = document.createElement('div');
                iconDiv.className = `jsform-messagebox-icon icon-${icon}`;
                iconDiv.setAttribute('aria-hidden', 'true');
                messageRow.appendChild(iconDiv);
            }
            const labelP = document.createElement('p');
            labelP.id = descId;
            labelP.className = 'jsform-prompt-label';
            this._setContent(labelP, message, allowHtml);
            messageRow.appendChild(labelP);

            const input = document.createElement('input');
            input.type = inputType;
            input.className = 'jsform-prompt-input';
            input.value = defaultValue;
            input.placeholder = placeholder;
            input.autocomplete = 'off';

            body.appendChild(messageRow);
            body.appendChild(input);

            const footer = document.createElement('div');
            footer.className = 'jsform-messagebox-footer';

            let closed = false;
            let cleanupDrag = null;

            const onDocKeyDown = (e) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeDialog(null);
                }
            };

            const onOverlayClick = (e) => {
                if (closeOnBackdrop && e.target === overlay) {
                    closeDialog(null);
                }
            };

            const closeDialog = (result) => {
                if (closed) return;
                closed = true;
                document.removeEventListener('keydown', onDocKeyDown);
                overlay.removeEventListener('click', onOverlayClick);
                if (typeof cleanupDrag === 'function') cleanupDrag();
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
                resolve(result);
            };

            const handleAccept = () => {
                const val = input.value.trim();
                if (required && !val) {
                    input.focus();
                    input.classList.add('is-invalid');
                    return;
                }
                closeDialog(input.value);
            };

            // Botón Cancelar
            const btnCancel = new Control('button', 'msgbox-prompt-btn-cancel', {
                text: cancelText,
                className: 'jsform-messagebox-button jsform-btn-secondary',
                events: {
                    click: () => closeDialog(null)
                }
            });

            // Botón Aceptar
            const btnOk = new Control('button', 'msgbox-prompt-btn-ok', {
                text: okText,
                className: danger ? 'jsform-messagebox-button jsform-btn-danger' : 'jsform-messagebox-button jsform-btn-primary',
                events: {
                    click: handleAccept
                }
            });

            input.addEventListener('input', () => {
                if (input.classList.contains('is-invalid') && input.value.trim()) {
                    input.classList.remove('is-invalid');
                }
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAccept();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    closeDialog(null);
                }
            });

            btnCancel.renderTo(footer);
            btnOk.renderTo(footer);

            dialog.appendChild(header);
            dialog.appendChild(body);
            dialog.appendChild(footer);
            overlay.appendChild(dialog);
            document.body.appendChild(overlay);

            // Centrar el diálogo inicial
            dialog.style.left = `calc(50% - ${dialog.offsetWidth / 2}px)`;
            dialog.style.top = `calc(50% - ${dialog.offsetHeight / 2}px)`;
            dialog.style.left = dialog.offsetLeft + "px";
            dialog.style.top = dialog.offsetTop + "px";

            document.addEventListener('keydown', onDocKeyDown);
            if (closeOnBackdrop) {
                overlay.addEventListener('click', onOverlayClick);
            }
            cleanupDrag = this.makeDraggable(dialog, header);

            setTimeout(() => {
                if (!closed && typeof input.focus === 'function') {
                    input.focus();
                    if (defaultValue && typeof input.select === 'function') input.select();
                }
            }, 50);
        });
    }

    /**
     * Hace que un elemento sea arrastrable por su cabecera usando addEventListener/removeEventListener
     * sin sobrescribir handlers globales del documento.
     * @param {HTMLElement} element - El elemento a mover.
     * @param {HTMLElement} handle - El área desde donde se puede arrastrar.
     * @returns {Function} Función de limpieza para remover todos los listeners.
     */
    static makeDraggable(element, handle) {
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;

        const elementDrag = (e) => {
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;

            element.style.top = (element.offsetTop - pos2) + "px";
            element.style.left = (element.offsetLeft - pos1) + "px";
        };

        const closeDragElement = () => {
            document.removeEventListener('mouseup', closeDragElement);
            document.removeEventListener('mousemove', elementDrag);
        };

        const dragMouseDown = (e) => {
            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.addEventListener('mouseup', closeDragElement);
            document.addEventListener('mousemove', elementDrag);
        };

        handle.addEventListener('mousedown', dragMouseDown);

        return () => {
            handle.removeEventListener('mousedown', dragMouseDown);
            closeDragElement();
        };
    }
}
