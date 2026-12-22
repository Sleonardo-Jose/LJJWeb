/**
 * Carregador condicional do Google Analytics
 * Carrega o GA apenas se o usuário aceitou cookies de análise
 */

(function() {
    'use strict';

    // Verificar se o Google Analytics já foi carregado
    if (window.gtag || window.google_analytics_loaded) {
        return;
    }

    // Verificar consentimento (do cookie ou storage)
    function hasAnalyticsConsent() {
        try {
            // Verificar cookie de consentimento
            const consentCookie = document.cookie.split(';').find(c => 
                c.trim().startsWith('lgpd_cookies_consent=')
            );
            
            if (consentCookie) {
                const consent = JSON.parse(decodeURIComponent(consentCookie.split('=')[1]));
                if (consent && consent.analytics !== false) {
                    return true;
                }
            }
            
            // Verificar localStorage (fallback)
            const lsConsent = localStorage.getItem('lgpd_cookies_consent');
            if (lsConsent) {
                const consent = JSON.parse(lsConsent);
                if (consent && consent.analytics !== false) {
                    return true;
                }
            }
            
            // Se não houver consentimento explícito, verificar cookie de sessão
            const sessionConsent = document.cookie.split(';').find(c => 
                c.trim().startsWith('lgpd_analytics_allowed=')
            );
            if (sessionConsent && sessionConsent.includes('true')) {
                return true;
            }
            
        } catch (e) {
            console.error('Erro ao verificar consentimento:', e);
        }
        
        return false;
    }

    // Carregar Google Analytics
    function loadGA() {
        if (!hasAnalyticsConsent()) {
            return;
        }

        window.google_analytics_loaded = true;
        
        // Criar script do GA
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=G-BW9MFT0JSD';
        script.onload = function() {
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-BW9MFT0JSD');
            
            // Tracking de links do WhatsApp
            (function(){
                function L(m){try{gtag('event','generate_lead',{method:m,page_path:location.pathname})}catch(e){}}
                document.addEventListener('click',function(e){
                    var a=e.target.closest&&e.target.closest('a');
                    if(a&&a.href&&a.href.indexOf('wa.me')>-1)L('whatsapp_link')
                },true);
                var o=window.open;
                window.open=function(u){
                    if(typeof u==='string'&&u.indexOf('wa.me')>-1)L('whatsapp_form');
                    return o.apply(window,arguments)
                }
            })();
        };
        
        document.head.appendChild(script);
    }

    // Inicializar
    loadGA();
    
    // Verificar novamente após 2 segundos (caso o consentimento tenha sido dado recentemente)
    setTimeout(loadGA, 2000);
    
    // Observar mudanças no cookie de consentimento
    const observer = new MutationObserver(function() {
        loadGA();
    });
    
    observer.observe(document.cookie, { subtree: false });
    
    // Also check periodically
    setInterval(loadGA, 10000);
})();
