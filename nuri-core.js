/* ===========================
   NURI ぬり — Script
   =========================== */

// ===== GA4 Analytics Helper =====
window.nuriTrack = function (eventName, params) {
    if (typeof window.gtag !== 'function') return;
    try {
        window.gtag('event', eventName, params || {});
    } catch (e) {}
};

// ===== Theme Toggle =====
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// Check for saved theme or system preference
const savedTheme = localStorage.getItem('theme');
const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

if (savedTheme === 'light' || (!savedTheme && systemPrefersLight)) {
    body.classList.add('light-mode');
}

if (typeof window.gtag === 'function') {
    try {
        window.gtag('set', 'user_properties', {
            preferred_theme: body.classList.contains('light-mode') ? 'light' : 'dark'
        });
    } catch (e) {}
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('light-mode');
        const newTheme = body.classList.contains('light-mode') ? 'light' : 'dark';
        localStorage.setItem('theme', newTheme);
        window.nuriTrack('theme_change', { theme: newTheme, page_path: location.pathname });
        if (typeof window.gtag === 'function') {
            try { window.gtag('set', 'user_properties', { preferred_theme: newTheme }); } catch (e) {}
        }
    });
}

// ===== Navigation scroll effect =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
}, { passive: true });

// ===== Mobile nav toggle =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    // Animate hamburger to X
    const spans = navToggle.querySelectorAll('span');
    navLinks.classList.contains('open')
        ? spans.forEach((s, i) => {
            if (i === 0) s.style.transform = 'rotate(45deg) translate(5px, 5px)';
            if (i === 1) s.style.opacity = '0';
            if (i === 2) s.style.transform = 'rotate(-45deg) translate(5px, -5px)';
        })
        : spans.forEach(s => {
            s.style.transform = '';
            s.style.opacity = '';
        });
});

// Close nav when a link is clicked
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.querySelectorAll('span').forEach(s => {
            s.style.transform = '';
            s.style.opacity = '';
        });
    });
});

// ===== Reveal on scroll =====
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
            // Stagger siblings in the same parent
            const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
            const idx = siblings.indexOf(entry.target);
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, idx * 80);
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ===== Smooth scroll for anchor links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
            e.preventDefault();
            const offset = 80;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    });
});

// ===== Contact form =====
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const formSuccess = document.getElementById('formSuccess');
// Check for success fragment in URL
if (window.location.hash === '#success') {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.remove('hidden');
        const leadSource = location.pathname.indexOf('/enterprise') === 0 ? 'enterprise' : 'studio';
        window.nuriTrack('contact_form_confirmed', { lead_source: leadSource, page_path: location.pathname });
        // Remove hash from URL to prevent popping up again on refresh
        history.replaceState(null, null, window.location.pathname + window.location.search);
    }
}

// Close modal logic
const closeModalBtn = document.getElementById('closeModal');
if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
        document.getElementById('successModal').classList.add('hidden');
    });
}

// Close modal on outside click
const modalOverlay = document.getElementById('successModal');
if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
            modalOverlay.classList.add('hidden');
        }
    });
}

// ===== Subtle parallax on hero orbs =====
window.addEventListener('mousemove', (e) => {
    const { innerWidth, innerHeight } = window;
    const x = (e.clientX / innerWidth - 0.5) * 20;
    const y = (e.clientY / innerHeight - 0.5) * 20;
    const orb1 = document.querySelector('.orb-1');
    const orb2 = document.querySelector('.orb-2');
    if (orb1) orb1.style.transform = `translate(${x * 0.5}px, ${y * 0.5}px)`;
    if (orb2) orb2.style.transform = `translate(${-x * 0.3}px, ${-y * 0.3}px)`;
}, { passive: true });

// ===== Portfolio Carousel =====
const portfolioGrid = document.getElementById('portfolioGrid');
const portfolioPrev = document.getElementById('portfolioPrev');
const portfolioNext = document.getElementById('portfolioNext');

if (portfolioGrid && portfolioPrev && portfolioNext) {
    const getScrollAmount = () => {
        // Scroll by the width of one card plus its gap
        const firstCard = portfolioGrid.querySelector('.portfolio-card');
        if (!firstCard) return 300;
        const style = window.getComputedStyle(portfolioGrid);
        const gap = parseFloat(style.gap) || 28;
        return firstCard.offsetWidth + gap;
    };

    const updateArrowVisibility = () => {
        const { scrollLeft, scrollWidth, clientWidth } = portfolioGrid;

        // Hide prev arrow if at the very beginning
        if (scrollLeft <= 5) { // 5px buffer
            portfolioPrev.style.opacity = '0';
            portfolioPrev.style.pointerEvents = 'none';
        } else {
            portfolioPrev.style.opacity = '1';
            portfolioPrev.style.pointerEvents = 'auto';
        }

        // Hide next arrow if at the very end
        if (scrollLeft + clientWidth >= scrollWidth - 5) {
            portfolioNext.style.opacity = '0';
            portfolioNext.style.pointerEvents = 'none';
        } else {
            portfolioNext.style.opacity = '1';
            portfolioNext.style.pointerEvents = 'auto';
        }
    };

    portfolioPrev.addEventListener('click', () => {
        portfolioGrid.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
        window.nuriTrack('portfolio_carousel_scroll', { direction: 'prev', page_path: location.pathname });
    });

    portfolioNext.addEventListener('click', () => {
        portfolioGrid.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
        window.nuriTrack('portfolio_carousel_scroll', { direction: 'next', page_path: location.pathname });
    });

    // Listen to scroll events to update arrows dynamically
    portfolioGrid.addEventListener('scroll', updateArrowVisibility, { passive: true });

    // Also update on window resize in case of layout changes
    window.addEventListener('resize', updateArrowVisibility, { passive: true });

    // Initial check
    updateArrowVisibility();
}

// ===== Global 103-Language i18n Engine & Circular Selector =====
(function () {
    const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'ku']);
    const langCache = {};
    let currentDict = null;
    let currentLang = 'en';

    // Store original English strings on first pass so switching languages is lossless
    const origTextMap = new WeakMap();
    const origPlaceholderMap = new WeakMap();

    function normalize(s) {
        return s.replace(/\s+/g, ' ').trim();
    }

    function lookup(str) {
        if (!currentDict) return str;
        const key = normalize(str);
        return currentDict[key] || str;
    }

    window.nuriT = function (str) {
        return lookup(str);
    };

    function syncTitleDataText() {
        document.querySelectorAll('.title-en').forEach(el => {
            el.dataset.text = el.textContent.trim();
        });
    }

    function applyTranslations(dict) {
        currentDict = dict;
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const p = node.parentElement;
                if (!p) return NodeFilter.FILTER_REJECT;
                const tag = p.tagName;
                if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE') return NodeFilter.FILTER_REJECT;
                if (p.closest('#langMenu')) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        let node;
        while ((node = walker.nextNode())) {
            if (!origTextMap.has(node)) {
                origTextMap.set(node, node.nodeValue);
            }
            const orig = origTextMap.get(node);
            const trimmed = normalize(orig);
            if (!trimmed) continue;
            if (!dict) {
                node.nodeValue = orig;
            } else if (dict[trimmed]) {
                const lead = orig.match(/^\s*/)[0];
                const trail = orig.match(/\s*$/)[0];
                node.nodeValue = lead + dict[trimmed] + trail;
            } else {
                node.nodeValue = orig;
            }
        }

        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
            if (!origPlaceholderMap.has(el)) origPlaceholderMap.set(el, el.placeholder);
            const orig = origPlaceholderMap.get(el);
            el.placeholder = dict && dict[normalize(orig)] ? dict[normalize(orig)] : orig;
        });

        syncTitleDataText();
    }

    async function setLanguage(code, persist = true) {
        if (code === 'ge') code = 'ka';
        const langs = window.NURI_LANGUAGES || [{ c: 'en', n: 'English', nt: 'English', f: '🇺🇸' }];
        const meta = langs.find(l => l.c === code) || langs[0];
        currentLang = meta.c;

        if (persist) {
            try { localStorage.setItem('nuri_lang', currentLang); } catch (e) {}
        }

        const flagEl = document.getElementById('currentLangFlag');
        if (flagEl) flagEl.textContent = meta.f;

        document.documentElement.lang = currentLang;
        document.documentElement.dir = RTL_LANGS.has(currentLang.split('-')[0]) ? 'rtl' : 'ltr';

        document.querySelectorAll('.lang-option').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.code === currentLang);
        });

        if (currentLang === 'en') {
            applyTranslations(null);
            return;
        }

        if (!langCache[currentLang]) {
            try {
                const res = await fetch('/i18n/' + encodeURIComponent(currentLang) + '.json');
                if (res.ok) langCache[currentLang] = await res.json();
            } catch (e) {}
        }
        applyTranslations(langCache[currentLang] || null);
    }

    document.addEventListener('DOMContentLoaded', () => {
        syncTitleDataText();

        const langs = window.NURI_LANGUAGES || [{ c: 'en', n: 'English', nt: 'English', f: '🇺🇸' }];
        const toggle = document.getElementById('langToggle');
        const menu = document.getElementById('langMenu');
        const list = document.getElementById('langList');
        const search = document.getElementById('langSearch');
        const dropdown = document.getElementById('langDropdownContainer');

        function renderList(filter = '') {
            if (!list) return;
            const q = filter.trim().toLowerCase();
            list.innerHTML = '';
            const frag = document.createDocumentFragment();
            langs.forEach(l => {
                if (q && !l.n.toLowerCase().includes(q) && !l.nt.toLowerCase().includes(q) && !l.c.toLowerCase().includes(q)) return;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'lang-option' + (l.c === currentLang ? ' active' : '');
                btn.dataset.code = l.c;
                btn.setAttribute('role', 'option');
                btn.innerHTML = `<span class="lang-option-flag">${l.f}</span><span class="lang-option-name">${l.nt}</span>${l.nt !== l.n ? `<span class="lang-option-en">${l.n}</span>` : ''}`;
                btn.addEventListener('click', () => {
                    const prevLang = currentLang;
                    setLanguage(l.c, true);
                    window.nuriTrack('language_change', {
                        language_code: l.c,
                        language_name: l.n,
                        previous_language: prevLang,
                        page_path: location.pathname
                    });
                    if (typeof window.gtag === 'function') {
                        try { window.gtag('set', 'user_properties', { preferred_language: l.c }); } catch (e) {}
                    }
                    if (menu) menu.classList.remove('open');
                    if (toggle) toggle.setAttribute('aria-expanded', 'false');
                });
                frag.appendChild(btn);
            });
            list.appendChild(frag);
        }

        if (toggle && menu) {
            toggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const willOpen = !menu.classList.contains('open');
                menu.classList.toggle('open', willOpen);
                toggle.setAttribute('aria-expanded', String(willOpen));
                if (willOpen) {
                    window.nuriTrack('language_menu_open', { current_language: currentLang, page_path: location.pathname });
                    if (search) { search.value = ''; renderList(''); setTimeout(() => search.focus(), 20); }
                    else renderList('');
                }
            });
            document.addEventListener('click', (e) => {
                if (dropdown && !dropdown.contains(e.target)) {
                    menu.classList.remove('open');
                    toggle.setAttribute('aria-expanded', 'false');
                }
            });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && menu.classList.contains('open')) {
                    menu.classList.remove('open');
                    toggle.setAttribute('aria-expanded', 'false');
                }
            });
        }

        if (search) {
            search.addEventListener('input', () => renderList(search.value));
        }

        // Determine initial language: URL ?lang= -> path /studio/ge|es -> window.siteLang -> localStorage -> en
        const urlLang = new URLSearchParams(location.search).get('lang');
        let initial = 'en';
        if (urlLang) initial = urlLang;
        else if (window.siteLang && window.siteLang !== 'en') initial = window.siteLang;
        else if (location.pathname.startsWith('/studio/ge')) initial = 'ka';
        else if (location.pathname.startsWith('/studio/es')) initial = 'es';
        else {
            try { initial = localStorage.getItem('nuri_lang') || 'en'; } catch (e) {}
        }

        renderList('');
        setLanguage(initial, false);
        if (typeof window.gtag === 'function') {
            try { window.gtag('set', 'user_properties', { preferred_language: initial }); } catch (e) {}
        }

        // Track portfolio item clicks (both modal and full portfolio page)
        document.querySelectorAll('.portfolio-card').forEach(card => {
            if (card.classList.contains('portfolio-card-cta')) return;
            card.addEventListener('click', () => {
                const nameEl = card.querySelector('h3');
                const surface = card.closest('#portfolioModal') ? 'modal' : 'full_page';
                window.nuriTrack('portfolio_item_click', {
                    project_name: nameEl ? nameEl.textContent.trim() : 'unknown',
                    project_url: card.getAttribute('href') || '',
                    surface: surface
                });
            });
        });

        // Track Terms page scroll-to-bottom engagement
        if (document.body.classList.contains('terms-page')) {
            let termsTracked = false;
            window.addEventListener('scroll', () => {
                if (termsTracked) return;
                if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120) {
                    termsTracked = true;
                    window.nuriTrack('terms_scroll_complete', { page_path: location.pathname });
                }
            }, { passive: true });
        }
    });
})();
