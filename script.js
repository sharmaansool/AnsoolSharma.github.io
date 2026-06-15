/**
 * Ansool Sharma — Portfolio Script
 * Features: Theme engine, Parallax, Scroll reveal, Bottom nav morph, Card tilt, Contact form
 */

document.addEventListener('DOMContentLoaded', () => {
    initThemeSystem();
    initParallax();
    initScrollReveal();
    initBottomNav();
    initCardTilts();
    initContactForm();
});

/* ============================================================
   1. THEME MANAGEMENT
   ============================================================ */
function initThemeSystem() {
    const themeBtn  = document.getElementById('bottomThemeBtn');
    const themeMenu = document.getElementById('bottomThemeMenu');
    const options   = document.querySelectorAll('.theme-option');
    const root      = document.documentElement;

    if (!themeBtn || !themeMenu) return;

    // Restore saved preference
    const saved = localStorage.getItem('portfolio-theme') || 'dark';
    applyTheme(saved);

    themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const showing = themeMenu.classList.toggle('show');
        // Keep navbar expanded when menu is visible
        const nav = document.getElementById('bottomNav');
        if (nav && showing) nav.classList.add('expanded');
    });

    options.forEach(opt => {
        opt.addEventListener('click', (e) => {
            e.stopPropagation();
            const val = opt.dataset.themeVal;
            applyTheme(val);
            localStorage.setItem('portfolio-theme', val);
            themeMenu.classList.remove('show');
        });
    });

    // Close menu when clicking anywhere outside
    document.addEventListener('click', (e) => {
        if (!themeMenu.contains(e.target) && e.target !== themeBtn) {
            themeMenu.classList.remove('show');
        }
    });

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        options.forEach(o => {
            o.classList.toggle('active', o.dataset.themeVal === theme);
        });
    }
}

/* ============================================================
   2. PARALLAX BLOBS (requestAnimationFrame)
   ============================================================ */
function initParallax() {
    const b1 = document.getElementById('blob-1');
    const b2 = document.getElementById('blob-2');
    const b3 = document.getElementById('blob-3');

    let lastY = 0, ticking = false;

    window.addEventListener('scroll', () => {
        lastY = window.scrollY;
        if (!ticking) {
            requestAnimationFrame(() => {
                if (b1) b1.style.transform = `translate3d(0, ${lastY * 0.22}px, 0)`;
                if (b2) b2.style.transform = `translate3d(0, ${-lastY * 0.14}px, 0)`;
                if (b3) b3.style.transform = `translate3d(${-lastY * 0.04}px, ${lastY * 0.09}px, 0) translate(-50%, -50%)`;
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

/* ============================================================
   3. INTERSECTION OBSERVER — SCROLL REVEAL
   ============================================================ */
function initScrollReveal() {
    const els = document.querySelectorAll('.scroll-reveal');
    if (!els.length) return;

    const obs = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                if (entry.target.id === 'skills') animateSkillBars();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach(el => obs.observe(el));

    function animateSkillBars() {
        document.querySelectorAll('.skill-bar-fill').forEach(fill => {
            const target = fill.style.width;
            fill.style.width = '0%';
            void fill.offsetWidth; // reflow
            fill.style.width = target;
        });
    }
}

/* ============================================================
   4. BOTTOM NAV — HOVER MORPH + 2.5s COLLAPSE DELAY
   ============================================================ */
function initBottomNav() {
    const nav       = document.getElementById('bottomNav');
    if (!nav) return;

    const navItems  = nav.querySelectorAll('.nav-item');
    const bubble    = document.getElementById('navBubble');
    const indicator = document.getElementById('navCollapsedIndicator');
    const sections  = document.querySelectorAll('section[id]');

    let collapseTimer  = null;
    let lastScrollTop  = 0;
    const HIDE_THRESHOLD = 80;

    /* ── Position the bubble under the active nav item ── */
    function positionBubble(activeItem) {
        if (!activeItem || !bubble) return;
        const parentRect = activeItem.parentElement.getBoundingClientRect();
        const itemRect   = activeItem.getBoundingClientRect();
        bubble.style.transform = `translateX(${itemRect.left - parentRect.left}px)`;
        bubble.style.width     = `${itemRect.width}px`;
    }

    /* ── EXPAND ── */
    function expandNav() {
        clearCollapseTimer();
        nav.classList.add('expanded');
        // Recalculate bubble after transition
        setTimeout(() => {
            const active = nav.querySelector('.nav-item.active');
            if (active) positionBubble(active);
        }, 350);
    }

    /* ── Schedule collapse ── */
    function scheduleCollapse(delayMs = 2500) {
        clearCollapseTimer();
        collapseTimer = setTimeout(() => {
            const menu = document.getElementById('bottomThemeMenu');
            if (menu && menu.classList.contains('show')) return; // don't collapse while theme menu open
            nav.classList.remove('expanded');
        }, delayMs);
    }

    function clearCollapseTimer() {
        if (collapseTimer) {
            clearTimeout(collapseTimer);
            collapseTimer = null;
        }
    }

    /* ── Collapsed dot click → expand ── */
    if (indicator) {
        indicator.addEventListener('click', (e) => {
            e.stopPropagation();
            expandNav();
        });
    }

    /* ── Also allow clicking the collapsed circle container ── */
    nav.addEventListener('click', (e) => {
        if (!nav.classList.contains('expanded')) {
            expandNav();
        }
    });

    /* ── Mouse hover — expand instantly ── */
    nav.addEventListener('mouseenter', () => {
        expandNav();
    });

    /* ── Mouse leave — collapse after 2.5 s ── */
    nav.addEventListener('mouseleave', () => {
        scheduleCollapse(2500);
    });

    /* ── Click outside nav → collapse immediately ── */
    document.addEventListener('click', (e) => {
        if (!nav.contains(e.target)) {
            const menu = document.getElementById('bottomThemeMenu');
            if (menu) menu.classList.remove('show');
            nav.classList.remove('expanded');
            clearCollapseTimer();
        }
    });

    /* ── Nav item click → smooth scroll + update active ── */
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            // For anchor items (not the theme button)
            const secId = item.dataset.sec;
            if (secId) {
                e.stopPropagation(); // prevent doc click handler
                navItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                positionBubble(item);
                // Collapse after a short delay
                scheduleCollapse(2000);
            }
        });
    });

    /* ── Scroll: detect active section + hide/show nav ── */
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        // Active section detection
        let current = 'hero';
        sections.forEach(sec => {
            if (scrollTop >= sec.offsetTop - 220) {
                current = sec.id;
            }
        });

        let activeEl = null;
        navItems.forEach(item => {
            const match = item.dataset.sec === current;
            item.classList.toggle('active', match);
            if (match) activeEl = item;
        });

        if (activeEl && nav.classList.contains('expanded')) {
            positionBubble(activeEl);
        }

        // Hide on scroll down, show on scroll up
        if (Math.abs(scrollTop - lastScrollTop) > 12) {
            if (scrollTop > lastScrollTop && scrollTop > HIDE_THRESHOLD) {
                nav.classList.add('nav-hidden');
            } else {
                nav.classList.remove('nav-hidden');
            }
        }
        lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    }, { passive: true });

    /* ── Resize: re-position bubble ── */
    window.addEventListener('resize', () => {
        const active = nav.querySelector('.nav-item.active');
        if (active && nav.classList.contains('expanded')) positionBubble(active);
    });

    /* ── Initial bubble position ── */
    const initActive = nav.querySelector('.nav-item.active');
    if (initActive) {
        setTimeout(() => positionBubble(initActive), 400);
    }
}

/* ============================================================
   5. CARD 3D TILT EFFECT
   ============================================================ */
function initCardTilts() {
    document.querySelectorAll('.tilt-effect').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const r = card.getBoundingClientRect();
            const x = e.clientX - r.left;
            const y = e.clientY - r.top;
            const rx = ((y - r.height / 2) / r.height) * -10;
            const ry = ((x - r.width  / 2) / r.width)  *  10;
            card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });
}

/* ============================================================
   6. CONTACT FORM
   ============================================================ */
function initContactForm() {
    const form   = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name  = document.getElementById('name')?.value.trim();
        const email = document.getElementById('email')?.value.trim();
        const msg   = document.getElementById('message')?.value.trim();

        if (!name || !email || !msg) {
            status.textContent = 'Please fill out all fields.';
            status.className = 'form-status error';
            return;
        }

        status.textContent = 'Sending…';
        status.className = 'form-status';

        setTimeout(() => {
            status.textContent = `Thanks ${name}! Your message was sent successfully. ✓`;
            status.className = 'form-status success';
            form.reset();
            setTimeout(() => {
                status.textContent = '';
                status.className = 'form-status';
            }, 5500);
        }, 1400);
    });
}
