/**
 * LGPD Cookies Consent Manager
 * Gerenciador de consentimento de cookies conforme LGPD
 * 
 * @version 1.0
 * @license LJJ Web / LJJ Corporation
 */

(function() {
    'use strict';

    // ==================== CONFIGURAÇÕES ====================
    const CONFIG = {
        // Nomes dos cookies para armazenar as preferências
        storageKey: 'lgpd_cookies_consent',
        analyticsCookie: 'lgpd_analytics_allowed',
        
        // Cookie de sessão para evitar múltiplos banners
        sessionCookie: 'lgpd_banner_shown',
        
        // Expiração dos cookies de preferência (dias)
        expirationDays: 365,
        
        // Expiração do cookie de sessão (minutos)
        sessionExpiration: 30,
        
        // ID do Google Analytics (se usado)
        gaId: 'G-BW9MFT0JSD',
        
        // URL do Google Analytics
        gaUrl: 'https://www.googletagmanager.com/gtag/js',
        
        // Classes para manipulação do DOM
        classes: {
            banner: 'lgpd-banner',
            modal: 'lgpd-modal',
            hidden: 'hidden',
            acceptBtn: 'lgpd-accept',
            rejectBtn: 'lgpd-reject',
            customizeBtn: 'lgpd-customize',
            closeBtn: 'lgpd-close',
            saveBtn: 'lgpd-save-prefs',
            acceptAllModalBtn: 'lgpd-accept-all-modal',
            analyticsCheckbox: 'lgpd-analytics',
            switch: 'lgpd-switch',
            toggle: 'lgpd-toggle',
            disabled: 'disabled'
        }
    };

    // ==================== ESTADO DA APLICAÇÃO ====================
    const state = {
        consent: null,
        analyticsAllowed: null,
        banner: null,
        modal: null,
        sessionChecked: false
    };

    // ==================== FUNÇÕES DE ARMAZENAMENTO ====================
    
    /**
     * Obter cookie pelo nome
     */
    function getCookie(name) {
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
            const [cookieName, cookieValue] = cookie.trim().split('=');
            if (cookieName === name) {
                return decodeURIComponent(cookieValue);
            }
        }
        return null;
    }

    /**
     * Definir cookie
     */
    function setCookie(name, value, days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        const expires = "expires=" + date.toUTCString();
        document.cookie = `${name}=${encodeURIComponent(value)};${expires};path=/;SameSite=Lax`;
    }

    /**
     * Remover cookie
     */
    function deleteCookie(name) {
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
    }

    /**
     * Obter preferências de consentimento
     */
    function getConsent() {
        try {
            const consent = getCookie(CONFIG.storageKey);
            if (consent) {
                return JSON.parse(consent);
            }
        } catch (e) {
            console.error('Erro ao ler consentimento:', e);
        }
        return null;
    }

    /**
     * Salvar preferências de consentimento
     */
    function saveConsent(consent) {
        try {
            setCookie(CONFIG.storageKey, JSON.stringify(consent), CONFIG.expirationDays);
            state.consent = consent;
        } catch (e) {
            console.error('Erro ao salvar consentimento:', e);
        }
    }

    /**
     * Verificar se banner já foi mostrado nesta sessão
     */
    function isBannerShown() {
        return getCookie(CONFIG.sessionCookie) === 'true';
    }

    /**
     * Marcar banner como mostrado
     */
    function markBannerShown() {
        setCookie(CONFIG.sessionCookie, 'true', CONFIG.sessionExpiration / (24 * 60));
    }

    // ==================== MANIPULAÇÃO DO DOM ====================
    
    /**
     * Obter elemento do DOM
     */
    function getElement(id) {
        return document.getElementById(id);
    }

    /**
     * Mostrar elemento
     */
    function showElement(element) {
        if (element) {
            element.hidden = false;
            element.setAttribute('aria-hidden', 'false');
        }
    }

    /**
     * Esconder elemento
     */
    function hideElement(element) {
        if (element) {
            element.hidden = true;
            element.setAttribute('aria-hidden', 'true');
        }
    }

    /**
     * Alternar estado do switch
     */
    function toggleSwitch(toggleElement, isChecked) {
        const checkbox = toggleElement.querySelector('input[type="checkbox"]');
        const switchElement = toggleElement.querySelector(`.${CONFIG.classes.switch}`);
        
        if (checkbox) {
            checkbox.checked = isChecked;
        }
        
        if (switchElement) {
            if (isChecked) {
                switchElement.style.background = '#4da6ff';
            } else {
                switchElement.style.background = '#444';
            }
        }
    }

    // ==================== CARREGAMENTO INICIAL ====================
    
    /**
     * Inicializar elementos do DOM
     */
    function initElements() {
        state.banner = getElement('lgpd-banner');
        state.modal = getElement('lgpd-modal');
    }

    /**
     * Verificar consentimento existente
     */
    function checkExistingConsent() {
        const consent = getConsent();
        
        if (consent) {
            state.consent = consent;
            state.analyticsAllowed = consent.analytics !== false;
            
            // Aplicar consentimento ao Google Analytics
            applyGAConsent();
            
            // Se consentimento já existe, não mostrar banner
            return true;
        }
        
        return false;
    }

    /**
     * Aplicar consentimento ao Google Analytics
     */
    function applyGAConsent() {
        // Se Analytics não for permitido, remover o script
        if (!state.analyticsAllowed) {
            removeGAScript();
        }
    }

    /**
     * Remover script do Google Analytics
     */
    function removeGAScript() {
        const gaScripts = document.querySelectorAll(`script[src*="${CONFIG.gaId}"], script[src*="gtag.js"]`);
        gaScripts.forEach(script => {
            script.remove();
        });
        
        // Also remove inline GA code
        const inlineScripts = document.querySelectorAll('script');
        inlineScripts.forEach(script => {
            if (script.textContent.includes('gtag') || script.textContent.includes(CONFIG.gaId)) {
                script.remove();
            }
        });
    }

    // ==================== FUNÇÕES DE ACEITE/REJEIÇÃO ====================
    
    /**
     * Aceitar todos os cookies
     */
    function acceptAll() {
        const consent = {
            essential: true,
            analytics: true,
            marketing: false,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };
        
        saveConsent(consent);
        state.analyticsAllowed = true;
        markBannerShown();
        
        // Recarregar para aplicar GA
        applyGAConsent();
        location.reload();
    }

    /**
     * Rejeitar cookies não essenciais
     */
    function rejectNonEssential() {
        const consent = {
            essential: true,
            analytics: false,
            marketing: false,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };
        
        saveConsent(consent);
        state.analyticsAllowed = false;
        markBannerShown();
        
        // Aplicar Immediately
        applyGAConsent();
        location.reload();
    }

    /**
     * Salvar preferências personalizadas
     */
    function savePreferences() {
        const analyticsCheckbox = getElement('lgpd-analytics');
        const analyticsAllowed = analyticsCheckbox ? analyticsCheckbox.checked : false;
        
        const consent = {
            essential: true,
            analytics: analyticsAllowed,
            marketing: false,
            timestamp: new Date().toISOString(),
            version: '1.0'
        };
        
        saveConsent(consent);
        state.analyticsAllowed = analyticsAllowed;
        markBannerShown();
        
        // Aplicar Immediately
        applyGAConsent();
        location.reload();
    }

    // ==================== EVENT LISTENERS ====================
    
    /**
     * Adicionar ouvintes de eventos
     */
    function addEventListeners() {
        // Botão Aceitar
        const acceptBtn = getElement('lgpd-accept');
        if (acceptBtn) {
            acceptBtn.addEventListener('click', () => {
                acceptAll();
                hideElement(state.banner);
            });
        }
        
        // Botão Rejeitar
        const rejectBtn = getElement('lgpd-reject');
        if (rejectBtn) {
            rejectBtn.addEventListener('click', () => {
                rejectNonEssential();
                hideElement(state.banner);
            });
        }
        
        // Botão Personalizar
        const customizeBtn = getElement('lgpd-customize');
        if (customizeBtn) {
            customizeBtn.addEventListener('click', () => {
                showElement(state.modal);
            });
        }
        
        // Botão Fechar banner
        const closeBtn = getElement('lgpd-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                hideElement(state.banner);
            });
        }
        
        // Botão Fechar modal (clicando fora)
        const modalOverlay = state.modal?.querySelector('.lgpd-modal-overlay');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', () => {
                hideElement(state.modal);
            });
        }
        
        // Botão Salvar preferências
        const saveBtn = getElement('lgpd-save-prefs');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                savePreferences();
                hideElement(state.modal);
                hideElement(state.banner);
            });
        }
        
        // Botão Aceitar todos no modal
        const acceptAllModalBtn = getElement('lgpd-accept-all-modal');
        if (acceptAllModalBtn) {
            acceptAllModalBtn.addEventListener('click', () => {
                acceptAll();
                hideElement(state.modal);
                hideElement(state.banner);
            });
        }
        
        // Configurar checkbox de analytics
        const analyticsCheckbox = getElement('lgpd-analytics');
        if (analyticsCheckbox) {
            // Sincronizar com estado inicial
            analyticsCheckbox.checked = state.analyticsAllowed !== false;
            
            analyticsCheckbox.addEventListener('change', function() {
                const toggle = this.closest(`.${CONFIG.classes.toggle}`);
                if (toggle) {
                    toggleSwitch(toggle, this.checked);
                }
            });
        }
    }

    // ==================== INICIALIZAÇÃO ====================
    
    /**
     * Inicializar o gerenciador de consentimento
     */
    function init() {
        // Verificar se já está inicializado
        if (state.sessionChecked) return;
        state.sessionChecked = true;
        
        // Inicializar elementos
        initElements();
        
        // Verificar consentimento existente
        const hasConsent = checkExistingConsent();
        
        // Se há consentimento ou banner já foi mostrado, não mostrar
        if (hasConsent || isBannerShown()) {
            if (state.banner) {
                hideElement(state.banner);
            }
            if (state.modal) {
                hideElement(state.modal);
            }
            return;
        }
        
        // Mostrar banner após um pequeno delay para evitar FOUC
        setTimeout(() => {
            if (state.banner && !getConsent()) {
                showElement(state.banner);
            }
        }, 500);
        
        // Adicionar ouvintes de eventos
        addEventListeners();
    }

    // ==================== PUBLIC API ====================
    
    window.LGPDCookies = {
        init: init,
        acceptAll: acceptAll,
        rejectNonEssential: rejectNonEssential,
        savePreferences: savePreferences,
        getConsent: getConsent,
        isAnalyticsAllowed: function() {
            return state.analyticsAllowed !== false;
        },
        reloadGA: function() {
            applyGAConsent();
        }
    };

    // Inicializar automaticamente quando o DOM estiver pronto
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Inicializar também no final do body para sites com script no head
    window.addEventListener('load', init);
})();
