const motionOk = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(pointer: fine)').matches;
const eased = (t) => 1 - Math.pow(1 - t, 3);
let revealIndex = 0;
let tiltReady = new WeakSet();
let rippleReady = false;
let anchorReady = false;
let headerReady = false;
let parallaxReady = false;
let counterReady = false;
function animateScrollTo(targetY) {
    if (!motionOk()) {
        window.scrollTo(0, targetY);
        return;
    }
    const startY = window.scrollY;
    const distance = targetY - startY;
    const duration = Math.min(950, Math.max(360, Math.abs(distance) * 0.52));
    const started = performance.now();
    const step = (now) => {
        const progress = Math.min(1, (now - started) / duration);
        window.scrollTo(0, startY + distance * eased(progress));
        if (progress < 1)
            requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}
function initSmoothAnchors() {
    if (anchorReady)
        return;
    anchorReady = true;
    document.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Element))
            return;
        const link = target.closest('a[href^="#"]');
        if (!link || link.hash.length <= 1)
            return;
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
        const node = document.querySelector(link.hash);
        if (!node)
            return;
        event.preventDefault();
        const header = document.querySelector('.site-header');
        const offset = (header?.offsetHeight ?? 0) + 10;
        const top = node.getBoundingClientRect().top + window.scrollY - offset;
        animateScrollTo(Math.max(0, top));
        history.pushState(null, '', link.hash);
    }, { passive: false });
}
function initRipple() {
    if (rippleReady)
        return;
    rippleReady = true;
    document.addEventListener('pointerdown', (event) => {
        if (!motionOk())
            return;
        const target = event.target;
        if (!(target instanceof Element))
            return;
        const button = target.closest('.button, .link-button, .mobile-sticky');
        if (!button)
            return;
        const rect = button.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'button-ripple';
        ripple.style.left = `${event.clientX - rect.left}px`;
        ripple.style.top = `${event.clientY - rect.top}px`;
        button.append(ripple);
        window.setTimeout(() => ripple.remove(), 650);
    }, { passive: true });
}
function initHeaderState() {
    if (headerReady)
        return;
    headerReady = true;
    const header = document.querySelector('.site-header');
    if (!header)
        return;
    let ticking = false;
    const update = () => {
        ticking = false;
        header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', () => {
        if (ticking)
            return;
        ticking = true;
        requestAnimationFrame(update);
    }, { passive: true });
    update();
}
function initHeroParallax() {
    if (parallaxReady || !motionOk() || !finePointer())
        return;
    parallaxReady = true;
    const hero = document.querySelector('.hero');
    const visual = document.querySelector('.hero-visual img');
    const rating = document.querySelector('.floating-card--rating');
    const orders = document.querySelector('.floating-card--orders');
    if (!hero || !visual)
        return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
        frame = 0;
        visual.style.transform = `translate3d(${x * 10}px, ${y * 8}px, 0) rotateX(${-y * 3}deg) rotateY(${x * 4}deg)`;
        if (rating)
            rating.style.transform = `translate3d(${x * 18}px, ${y * 14}px, 0)`;
        if (orders)
            orders.style.transform = `translate3d(${-x * 14}px, ${-y * 12}px, 0)`;
    };
    hero.addEventListener('pointermove', (event) => {
        const rect = hero.getBoundingClientRect();
        x = (event.clientX - rect.left) / rect.width - 0.5;
        y = (event.clientY - rect.top) / rect.height - 0.5;
        if (!frame)
            frame = requestAnimationFrame(paint);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
        x = 0;
        y = 0;
        if (!frame)
            frame = requestAnimationFrame(paint);
    }, { passive: true });
}
function initCardTilt() {
    if (!motionOk() || !finePointer())
        return;
    const selectors = '.service-card, .step-card, .benefit, .branch-card, .gallery-item, .review-card, .order-summary-card, .calculator-card, .order-form';
    document.querySelectorAll(selectors).forEach((card) => {
        if (tiltReady.has(card))
            return;
        tiltReady.add(card);
        let rect = card.getBoundingClientRect();
        let frame = 0;
        let rx = 0;
        let ry = 0;
        const paint = () => {
            frame = 0;
            card.style.setProperty('--rx', `${rx}deg`);
            card.style.setProperty('--ry', `${ry}deg`);
        };
        card.addEventListener('pointerenter', () => {
            rect = card.getBoundingClientRect();
            card.classList.add('is-tilting');
        }, { passive: true });
        card.addEventListener('pointermove', (event) => {
            const px = (event.clientX - rect.left) / rect.width - 0.5;
            const py = (event.clientY - rect.top) / rect.height - 0.5;
            ry = px * 4.2;
            rx = -py * 3.4;
            card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
            card.style.setProperty('--my', `${event.clientY - rect.top}px`);
            if (!frame)
                frame = requestAnimationFrame(paint);
        }, { passive: true });
        card.addEventListener('pointerleave', () => {
            rx = 0;
            ry = 0;
            card.classList.remove('is-tilting');
            if (!frame)
                frame = requestAnimationFrame(paint);
        }, { passive: true });
    });
}
function initCounters() {
    if (counterReady)
        return;
    counterReady = true;
    const nodes = Array.from(document.querySelectorAll('[data-count-to]'));
    if (!nodes.length)
        return;
    const run = (node) => {
        if (node.dataset.counted === 'true')
            return;
        node.dataset.counted = 'true';
        const target = Number(node.dataset.countTo || '0');
        const decimals = Number(node.dataset.countDecimals || '0');
        const suffix = node.dataset.countSuffix || '';
        const start = performance.now();
        const duration = 900;
        const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const value = target * eased(progress);
            node.textContent = value.toFixed(decimals) + suffix;
            if (progress < 1)
                requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window) || !motionOk()) {
        nodes.forEach(run);
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting)
                run(entry.target);
        });
    }, { threshold: 0.35 });
    nodes.forEach((node) => observer.observe(node));
}
export function refreshUiMotion() {
    revealIndex = 0;
    document.querySelectorAll('.reveal').forEach((node) => {
        node.style.setProperty('--reveal-delay', `${Math.min(revealIndex * 42, 420)}ms`);
        revealIndex += 1;
    });
    initCardTilt();
}
export function initUiMotion() {
    initSmoothAnchors();
    initRipple();
    initHeaderState();
    initHeroParallax();
    initCounters();
    refreshUiMotion();
}
