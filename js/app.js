/**
 * ==========================================================================
 * WASHOKU - SCRIPT PRINCIPAL JAVASCRIPT (js/app.js) - VERSIÓN DEFINITIVA
 * Estudiante: Eliana Marcela | Curso: Programación Web (213025) - UNAD
 * Fase 4: Implementación de Elementos Dinámicos
 * ==========================================================================
 * INGENIERÍA RESILIENTE Y ACCESIBILIDAD UNIVERSAL (WCAG 2.1 AAA):
 * 1. Ejecución protegida contra excepciones (Try-Catch en cada módulo).
 * 2. Persistencia segura en localStorage con fallback en memoria (soporta file:// y http://).
 * 3. Carrusel / Slider automatizado con controles duales (flechas laterales y barra inferior).
 * 4. Pausa accesible en carrusel al posar el cursor o recibir foco (Criterio WCAG 2.2.2).
 * 5. Prevención de colisiones de selectores en componentes tablist.
 * 6. Menú desplegable interactivo accesible por ratón y teclado (Escape / Tab).
 * 7. Saludo contextual horaria en japonés, español e inglés.
 * 8. Filtrado dinámico de platillos en el DOM con anuncios en región aria-live.
 * ==========================================================================
 */

(function() {
    'use strict';

    // Bandera global para evitar ejecuciones duplicadas
    if (window.__WASHOKU_APP_LOADED__) return;
    window.__WASHOKU_APP_LOADED__ = true;

    // Almacenamiento seguro en memoria como fallback si localStorage está bloqueado en file://
    const memoryStorage = {};
    function safeGetItem(key) {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            return memoryStorage[key] || null;
        }
    }
    function safeSetItem(key, val) {
        try {
            localStorage.setItem(key, val);
        } catch (e) {
            memoryStorage[key] = val;
        }
    }

    // Inicializador principal al cargar el DOM
    function initApp() {
        try { initLanguage(); } catch(e) { console.warn('Language init error:', e); }
        try { initGreeting(); } catch(e) { console.warn('Greeting init error:', e); }
        try { initDropdownMenu(); } catch(e) { console.warn('Dropdown init error:', e); }
        try { initSlider(); } catch(e) { console.warn('Slider init error:', e); }
        try { initMenuFilters(); } catch(e) { console.warn('Filters init error:', e); }
        try { initSeasonTabs(); } catch(e) { console.warn('Tabs init error:', e); }
        try { initContactForm(); } catch(e) { console.warn('Form init error:', e); }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }

    /* ==========================================================================
       1. GESTIÓN DE IDIOMA E INTERNACIONALIZACIÓN (i18n)
       ========================================================================== */
    function initLanguage() {
        const savedLang = safeGetItem('washoku_lang') || 'es';
        setLanguage(savedLang, false);

        const btnEs = document.getElementById('btn-es');
        const btnEn = document.getElementById('btn-en');

        if (btnEs) {
            btnEs.addEventListener('click', function(e) {
                e.preventDefault();
                setLanguage('es', true);
            });
        }
        if (btnEn) {
            btnEn.addEventListener('click', function(e) {
                e.preventDefault();
                setLanguage('en', true);
            });
        }
    }

    function setLanguage(lang, announce) {
        try {
            document.documentElement.lang = lang;
            safeSetItem('washoku_lang', lang);

            const btnEs = document.getElementById('btn-es');
            const btnEn = document.getElementById('btn-en');
            if (btnEs && btnEn) {
                if (lang === 'es') {
                    btnEs.classList.add('active');
                    btnEs.setAttribute('aria-pressed', 'true');
                    btnEn.classList.remove('active');
                    btnEn.setAttribute('aria-pressed', 'false');
                } else {
                    btnEn.classList.add('active');
                    btnEn.setAttribute('aria-pressed', 'true');
                    btnEs.classList.remove('active');
                    btnEs.setAttribute('aria-pressed', 'false');
                }
            }

            const elements = document.querySelectorAll('.lang-el');
            elements.forEach(function(el) {
                const translation = el.getAttribute('data-' + lang);
                if (translation !== null) {
                    if (translation.includes('<') && translation.includes('>')) {
                        el.innerHTML = translation;
                    } else {
                        el.textContent = translation;
                    }
                }
            });

            const ariaElements = document.querySelectorAll('[data-aria-' + lang + ']');
            ariaElements.forEach(function(el) {
                const ariaText = el.getAttribute('data-aria-' + lang);
                if (ariaText) el.setAttribute('aria-label', ariaText);
            });

            updateGreeting(lang);

            if (announce) {
                announceToScreenReader(lang === 'es' ? 'Idioma cambiado a español' : 'Language changed to English');
            }
        } catch(e) {
            console.warn('setLanguage error:', e);
        }
    }

    function announceToScreenReader(message) {
        try {
            const announcer = document.getElementById('accessible-announcer');
            if (announcer) {
                announcer.textContent = '';
                setTimeout(function() {
                    announcer.textContent = message;
                }, 50);
            }
        } catch(e) {}
    }

    /* ==========================================================================
       2. SALUDO DINÁMICO CONTEXTUAL SEGÚN LA HORA DEL SISTEMA
       ========================================================================== */
    function initGreeting() {
        const currentLang = document.documentElement.lang || 'es';
        updateGreeting(currentLang);
    }

    function updateGreeting(lang) {
        const greetingText = document.getElementById('dynamic-greeting-text');
        const greetingTime = document.getElementById('dynamic-greeting-time');
        if (!greetingText || !greetingTime) return;

        const hour = new Date().getHours();
        let textEs = '';
        let textEn = '';
        let jpRomaji = '';

        if (hour >= 5 && hour < 12) {
            jpRomaji = 'Ohayō gozaimasu (おはようございます)';
            textEs = 'Buenos días. Bienvenido a la serenidad matutina del Washoku.';
            textEn = 'Good morning. Welcome to the morning serenity of Washoku.';
        } else if (hour >= 12 && hour < 19) {
            jpRomaji = 'Konnichiwa (こんにちは)';
            textEs = 'Buenas tardes. Disfruta la armonía y el balance estacional en cada preparación.';
            textEn = 'Good afternoon. Enjoy harmony and seasonal balance in every preparation.';
        } else {
            jpRomaji = 'Konbanwa (こんばんは)';
            textEs = 'Buenas noches. Concluye la jornada con el sosiego y la calidez culinaria tradicional.';
            textEn = 'Good evening. Conclude your day with tranquility and traditional culinary warmth.';
        }

        greetingText.textContent = jpRomaji + ' — ' + (lang === 'es' ? textEs : textEn);
        greetingTime.textContent = (lang === 'es' ? 'Hora local estimada' : 'Estimated local time') + ': ' + hour + ':00 hrs';
    }

    /* ==========================================================================
       3. MENÚ DESPLEGABLE ACCESIBLE (MOUSE Y TECLADO)
       ========================================================================== */
    function initDropdownMenu() {
        const dropdown = document.querySelector('.dropdown');
        const dropdownBtn = document.querySelector('.dropdown-btn');
        const dropdownMenu = document.querySelector('.dropdown-menu');

        if (!dropdown || !dropdownBtn || !dropdownMenu) return;

        dropdown.addEventListener('mouseover', function() {
            dropdown.classList.add('is-open');
            dropdownBtn.setAttribute('aria-expanded', 'true');
            dropdownMenu.setAttribute('aria-hidden', 'false');
        });

        dropdown.addEventListener('mouseout', function(e) {
            if (!dropdown.contains(e.relatedTarget)) {
                dropdown.classList.remove('is-open');
                dropdownBtn.setAttribute('aria-expanded', 'false');
                dropdownMenu.setAttribute('aria-hidden', 'true');
            }
        });

        dropdownBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const isOpen = dropdown.classList.contains('is-open');
            if (isOpen) {
                dropdown.classList.remove('is-open');
                dropdownBtn.setAttribute('aria-expanded', 'false');
                dropdownMenu.setAttribute('aria-hidden', 'true');
            } else {
                dropdown.classList.add('is-open');
                dropdownBtn.setAttribute('aria-expanded', 'true');
                dropdownMenu.setAttribute('aria-hidden', 'false');
            }
        });

        dropdown.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                dropdown.classList.remove('is-open');
                dropdownBtn.setAttribute('aria-expanded', 'false');
                dropdownMenu.setAttribute('aria-hidden', 'true');
                dropdownBtn.focus();
            }
        });
    }

    /* ==========================================================================
       4. CARRUSEL / SLIDER AUTOMATIZADO CON CONTROLES VISIBLES (WCAG 2.2.2)
       ========================================================================== */
    function initSlider() {
        const slider = document.getElementById('washoku-slider');
        if (!slider) return;

        const slides = slider.querySelectorAll('.slide');
        const dots = slider.querySelectorAll('.dot');
        const prevBtns = slider.querySelectorAll('.slider-btn-prev, #slider-prev');
        const nextBtns = slider.querySelectorAll('.slider-btn-next, #slider-next');

        if (!slides || slides.length === 0) return;

        let currentIndex = 0;
        let timer = null;
        const intervalTime = 4500; // 4.5 segundos por diapositiva

        function showSlide(index) {
            if (index < 0) {
                currentIndex = slides.length - 1;
            } else if (index >= slides.length) {
                currentIndex = 0;
            } else {
                currentIndex = index;
            }

            slides.forEach(function(slide, i) {
                const isActive = (i === currentIndex);
                if (isActive) {
                    slide.classList.add('active');
                    slide.setAttribute('aria-hidden', 'false');
                    slide.style.display = 'grid';
                    slide.style.opacity = '1';
                } else {
                    slide.classList.remove('active');
                    slide.setAttribute('aria-hidden', 'true');
                    slide.style.display = 'none';
                    slide.style.opacity = '0';
                }
            });

            dots.forEach(function(dot, i) {
                const isActive = (i === currentIndex);
                dot.classList.toggle('active', isActive);
                dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });
        }

        function nextSlide() {
            showSlide(currentIndex + 1);
        }

        function prevSlide() {
            showSlide(currentIndex - 1);
        }

        function startAutoPlay() {
            stopAutoPlay();
            timer = setInterval(nextSlide, intervalTime);
        }

        function stopAutoPlay() {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        }

        // Conectar botones siguientes (barra inferior y flechas laterales)
        nextBtns.forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                nextSlide();
                startAutoPlay();
            });
        });

        // Conectar botones anteriores
        prevBtns.forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                prevSlide();
                startAutoPlay();
            });
        });

        // Conectar puntos indicadores
        dots.forEach(function(dot) {
            dot.addEventListener('click', function(e) {
                e.preventDefault();
                const idx = parseInt(dot.getAttribute('data-index'), 10);
                if (!isNaN(idx)) {
                    showSlide(idx);
                    startAutoPlay();
                }
            });
        });

        // Pausa accesible según WCAG 2.2.2 (al posar el cursor o recibir foco)
        slider.addEventListener('mouseenter', stopAutoPlay);
        slider.addEventListener('mouseleave', startAutoPlay);
        slider.addEventListener('focusin', stopAutoPlay);
        slider.addEventListener('focusout', startAutoPlay);

        // Control por teclado
        slider.addEventListener('keydown', function(e) {
            if (e.key === 'ArrowRight') {
                nextSlide();
                startAutoPlay();
            } else if (e.key === 'ArrowLeft') {
                prevSlide();
                startAutoPlay();
            }
        });

        // Inicializar en la primera diapositiva y arrancar el temporizador
        showSlide(0);
        startAutoPlay();
    }

    /* ==========================================================================
       5. FILTRO DINÁMICO DE PLATILLOS (menu.html)
       ========================================================================== */
    function initMenuFilters() {
        const filterContainer = document.querySelector('.menu-filters');
        if (!filterContainer) return;

        const filterBtns = filterContainer.querySelectorAll('.filter-btn');
        const dishCards = document.querySelectorAll('.dish-card');

        filterBtns.forEach(function(btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const category = btn.getAttribute('data-filter');

                filterBtns.forEach(function(b) {
                    b.classList.remove('active');
                    b.setAttribute('aria-pressed', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');

                let visibleCount = 0;

                dishCards.forEach(function(card) {
                    const cardCategory = card.getAttribute('data-category');
                    if (category === 'all' || cardCategory === category) {
                        card.classList.remove('is-hidden');
                        card.removeAttribute('hidden');
                        card.style.display = '';
                        visibleCount++;
                    } else {
                        card.classList.add('is-hidden');
                        card.setAttribute('hidden', '');
                        card.style.display = 'none';
                    }
                });

                const currentLang = document.documentElement.lang || 'es';
                const filterName = btn.getAttribute('data-' + currentLang) || btn.textContent.trim();
                const message = currentLang === 'es'
                    ? 'Filtro aplicado: ' + filterName + '. Mostrando ' + visibleCount + ' platillos.'
                    : 'Filter applied: ' + filterName + '. Showing ' + visibleCount + ' dishes.';
                announceToScreenReader(message);
            });
        });
    }

    /* ==========================================================================
       6. PESTAÑAS ACCESIBLES DE ESTACIONES (filosofia.html)
       Selector blindado para evitar colisiones con slider-dots
       ========================================================================== */
    function initSeasonTabs() {
        const tabList = document.querySelector('#season-tablist, .season-tablist');
        if (!tabList) return;

        const tabs = tabList.querySelectorAll('[role="tab"]');
        const panels = document.querySelectorAll('.season-tabpanel');

        tabs.forEach(function(tab, index) {
            tab.addEventListener('click', function(e) {
                e.preventDefault();
                activateTab(tab, tabs, panels);
            });

            tab.addEventListener('keydown', function(e) {
                let targetIndex = index;
                if (e.key === 'ArrowRight') {
                    targetIndex = (index + 1) % tabs.length;
                    tabs[targetIndex].focus();
                    activateTab(tabs[targetIndex], tabs, panels);
                } else if (e.key === 'ArrowLeft') {
                    targetIndex = (index - 1 + tabs.length) % tabs.length;
                    tabs[targetIndex].focus();
                    activateTab(tabs[targetIndex], tabs, panels);
                }
            });
        });
    }

    function activateTab(selectedTab, allTabs, allPanels) {
        allTabs.forEach(function(tab) {
            tab.classList.remove('active');
            tab.setAttribute('aria-selected', 'false');
            tab.setAttribute('tabindex', '-1');
        });

        allPanels.forEach(function(panel) {
            panel.classList.add('is-hidden');
            panel.setAttribute('hidden', '');
            panel.style.display = 'none';
        });

        selectedTab.classList.add('active');
        selectedTab.setAttribute('aria-selected', 'true');
        selectedTab.setAttribute('tabindex', '0');

        const panelId = selectedTab.getAttribute('aria-controls');
        if (panelId) {
            const activePanel = document.getElementById(panelId);
            if (activePanel) {
                activePanel.classList.remove('is-hidden');
                activePanel.removeAttribute('hidden');
                activePanel.style.display = 'block';
            }
        }
    }

    /* ==========================================================================
       7. VALIDACIÓN ACCESIBLE DE FORMULARIO DE CONTACTO
       ========================================================================== */
    function initContactForm() {
        const form = document.querySelector('.contacto-form');
        if (!form) return;

        form.addEventListener('submit', function(e) {
            e.preventDefault();
            let isValid = true;
            let firstInvalidField = null;

            const nombre = document.getElementById('nombre');
            const correo = document.getElementById('correo');
            const mensaje = document.getElementById('mensaje');

            const errNombre = document.getElementById('err-nombre');
            const errCorreo = document.getElementById('err-correo');
            const errMensaje = document.getElementById('err-mensaje');

            const currentLang = document.documentElement.lang || 'es';

            const msgs = {
                es: {
                    reqNombre: 'Por favor, introduce tu nombre completo.',
                    reqCorreo: 'Por favor, ingresa tu correo electrónico.',
                    invCorreo: 'Introduce una dirección de correo válida (ej. usuario@dominio.com).',
                    reqMensaje: 'Por favor, escribe tu mensaje o consulta.',
                    success: '¡Solicitud recibida con éxito! Gracias por contactar al proyecto Washoku.'
                },
                en: {
                    reqNombre: 'Please enter your full name.',
                    reqCorreo: 'Please enter your email address.',
                    invCorreo: 'Enter a valid email address (e.g. user@domain.com).',
                    reqMensaje: 'Please write your message or inquiry.',
                    success: 'Inquiry received successfully! Thank you for contacting the Washoku project.'
                }
            };

            if (errNombre) errNombre.textContent = '';
            if (errCorreo) errCorreo.textContent = '';
            if (errMensaje) errMensaje.textContent = '';
            [nombre, correo, mensaje].forEach(function(f) { if (f) f.removeAttribute('aria-invalid'); });

            if (nombre && !nombre.value.trim()) {
                if (errNombre) errNombre.textContent = msgs[currentLang].reqNombre;
                nombre.setAttribute('aria-invalid', 'true');
                isValid = false;
                if (!firstInvalidField) firstInvalidField = nombre;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (correo) {
                if (!correo.value.trim()) {
                    if (errCorreo) errCorreo.textContent = msgs[currentLang].reqCorreo;
                    correo.setAttribute('aria-invalid', 'true');
                    isValid = false;
                    if (!firstInvalidField) firstInvalidField = correo;
                } else if (!emailRegex.test(correo.value.trim())) {
                    if (errCorreo) errCorreo.textContent = msgs[currentLang].invCorreo;
                    correo.setAttribute('aria-invalid', 'true');
                    isValid = false;
                    if (!firstInvalidField) firstInvalidField = correo;
                }
            }

            if (mensaje && !mensaje.value.trim()) {
                if (errMensaje) errMensaje.textContent = msgs[currentLang].reqMensaje;
                mensaje.setAttribute('aria-invalid', 'true');
                isValid = false;
                if (!firstInvalidField) firstInvalidField = mensaje;
            }

            if (!isValid) {
                if (firstInvalidField) firstInvalidField.focus();
                announceToScreenReader(currentLang === 'es' ? 'El formulario contiene errores de validación.' : 'The form contains validation errors.');
            } else {
                announceToScreenReader(msgs[currentLang].success);
                alert(msgs[currentLang].success);
                form.reset();
            }
        });
    }

})();
