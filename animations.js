(function() {
    // --- Configuration & Constants ---
    const ACCENT_COLOR = getComputedStyle(document.documentElement).getPropertyValue('--color-accent') || '#8A2BE2';
    const SURFACE_COLOR = getComputedStyle(document.documentElement).getPropertyValue('--color-surface') || '#0B0E14';
    const CONTAINER_COLOR = getComputedStyle(document.documentElement).getPropertyValue('--color-surface-container') || '#161A21';
    const NUM_CANVAS_OBJECTS = 12;
    const MOUSE_INTERACTION_RADIUS = 200;
    const MOUSE_REPEL_FORCE = 0.005;
    const MAX_CARD_TILT = 8;
    const BUTTON_MAGNET_STRENGTH = 0.1;
    const PARALLAX_FACTOR = 0.02;
    const SCROLL_PARALLAX_FACTOR = 0.1;

    let mouseX = 0, mouseY = 0;
    let lastHiddenTime = 0;
    let canvas, ctx, canvasObjects = [];
    let animationFrameId;

    // --- Utility Functions ---
    const easeOutExpo = t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

    // --- Canvas Setup & Objects ---
    class CanvasObject {
        constructor() { this.reset(); }
        reset() {
            this.x = Math.random() * window.innerWidth;
            this.y = Math.random() * window.innerHeight;
            this.depth = Math.random();
            this.size = 10 + this.depth * 20;
            this.vx = (Math.random() - 0.5) * (0.5 + this.depth * 0.5);
            this.vy = (Math.random() - 0.5) * (0.5 + this.depth * 0.5);
            this.rotation = Math.random() * Math.PI * 2;
            this.vr = (Math.random() - 0.5) * 0.01;
            this.opacity = 0.2 + this.depth * 0.6;
            this.type = Math.floor(Math.random() * 4);
        }
        update() {
            const dx = mouseX - this.x, dy = mouseY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < MOUSE_INTERACTION_RADIUS) {
                const force = (1 - dist / MOUSE_INTERACTION_RADIUS);
                this.vx -= dx * MOUSE_REPEL_FORCE * force;
                this.vy -= dy * MOUSE_REPEL_FORCE * force;
            }
            this.x += this.vx; this.y += this.vy; this.rotation += this.vr;
            if (this.x < -this.size) this.x = window.innerWidth + this.size;
            if (this.x > window.innerWidth + this.size) this.x = -this.size;
            if (this.y < -this.size) this.y = window.innerHeight + this.size;
            if (this.y > window.innerHeight + this.size) this.y = -this.size;
        }
        draw(ctx) {
            ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(this.rotation); ctx.globalAlpha = this.opacity;
            ctx.fillStyle = CONTAINER_COLOR; ctx.strokeStyle = ACCENT_COLOR; ctx.lineWidth = 1;
            const s = this.size; ctx.beginPath();
            switch (this.type) {
                case 0: ctx.rect(-s / 4, -s / 2, s / 2, s); ctx.moveTo(0, -s / 2 - s / 4); ctx.lineTo(0, -s / 2); ctx.moveTo(0, s / 2); ctx.lineTo(0, s / 2 + s / 4); break;
                case 1: for (let i = 0; i < 6; i++) ctx.lineTo(s * Math.cos(i * Math.PI / 3), s * Math.sin(i * Math.PI / 3)); ctx.closePath(); break;
                case 2: ctx.moveTo(0, -s); ctx.lineTo(s / 2, 0); ctx.lineTo(-s / 2, 0); ctx.closePath(); ctx.moveTo(0, s); ctx.lineTo(0, s * 2); break;
                case 3: ctx.moveTo(0, -s); ctx.lineTo(s * 0.8, s * 0.2); ctx.lineTo(s * 0.3, s); ctx.lineTo(-s * 0.8, s * 0.2); ctx.lineTo(-s * 0.3, -s); ctx.closePath(); break;
            }
            ctx.fill(); ctx.stroke(); ctx.restore();
        }
    }

    function initCanvas() {
        canvas = document.createElement('canvas');
        Object.assign(canvas.style, { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' });
        document.body.appendChild(canvas); ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const resize = () => { canvas.width = window.innerWidth * dpr; canvas.height = window.innerHeight * dpr; ctx.scale(dpr, dpr); };
        resize(); window.addEventListener('resize', resize, { passive: true });
        document.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY; }, { passive: true });
        for (let i = 0; i < NUM_CANVAS_OBJECTS; i++) canvasObjects.push(new CanvasObject());
        animateCanvas();
    }

    function animateCanvas() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = SURFACE_COLOR; ctx.fillRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < canvasObjects.length; i++) {
            for (let j = i + 1; j < canvasObjects.length; j++) {
                const obj1 = canvasObjects[i], obj2 = canvasObjects[j];
                const dx = obj1.x - obj2.x, dy = obj1.y - obj2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < MOUSE_INTERACTION_RADIUS * 0.8) {
                    ctx.globalAlpha = (1 - dist / (MOUSE_INTERACTION_RADIUS * 0.8)) * Math.min(obj1.opacity, obj2.opacity) * 0.5;
                    const gradient = ctx.createLinearGradient(obj1.x, obj1.y, obj2.x, obj2.y);
                    gradient.addColorStop(0, ACCENT_COLOR); gradient.addColorStop(1, 'transparent');
                    ctx.strokeStyle = gradient; ctx.lineWidth = 0.5;
                    ctx.beginPath(); ctx.moveTo(obj1.x, obj1.y); ctx.lineTo(obj2.x, obj2.y); ctx.stroke();
                }
            }
        }
        canvasObjects.forEach(obj => { obj.update(); obj.draw(ctx); });
        animationFrameId = requestAnimationFrame(animateCanvas);
    }

    // --- Scroll-Driven Effects ---
    function handleScroll() {
        const scrollY = window.scrollY;
        canvasObjects.forEach(obj => {
            obj.vy += scrollY * 0.00001 * (obj.depth + 0.5);
            obj.opacity = clamp(0.2 + obj.depth * 0.6 + scrollY * 0.0001, 0.2, 1);
        });
        document.querySelectorAll('[data-parallax-bg]').forEach(el => {
            el.style.transform = `translateY(${scrollY * (parseFloat(el.dataset.parallaxSpeed) || SCROLL_PARALLAX_FACTOR)}px)`;
        });
    }

    function animateCountUp(el) {
        const target = parseInt(el.dataset.target), duration = parseInt(el.dataset.duration || 2000);
        let start = null;
        const step = (timestamp) => {
            if (!start) start = timestamp;
            const progress = Math.min((timestamp - start) / duration, 1);
            el.textContent = Math.floor(easeOutExpo(progress) * target);
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }
    const countUpObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                entry.target.classList.add('counted'); animateCountUp(entry.target);
            }
        });
    }, { threshold: 0.5 });

    // --- Visibility API ---
    function handleVisibilityChange() {
        if (document.hidden) { lastHiddenTime = Date.now(); cancelAnimationFrame(animationFrameId); }
        else {
            const hiddenDuration = Date.now() - lastHiddenTime;
            if (hiddenDuration > 3000) {
                canvasObjects.forEach(obj => {
                    obj.x = window.innerWidth / 2; obj.y = window.innerHeight / 2;
                    obj.vx = (Math.random() - 0.5) * 10; obj.vy = (Math.random() - 0.5) * 10;
                });
                document.querySelectorAll('.count-up.counted').forEach(el => el.classList.remove('counted'));
                countUpObserver.disconnect();
                document.querySelectorAll('.count-up').forEach(el => countUpObserver.observe(el));
                const scrollProgress = document.getElementById('scroll-progress');
                if (scrollProgress) {
                    scrollProgress.style.transition = 'box-shadow 0.3s ease-out';
                    scrollProgress.style.boxShadow = `0 0 15px 5px ${ACCENT_COLOR}`;
                    setTimeout(() => scrollProgress.style.boxShadow = 'none', 500);
                }
            }
            if (hiddenDuration > 30000) {
                const wb = document.createElement('div'); wb.className = 'welcome-back-shimmer';
                Object.assign(wb.style, {
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    background: `radial-gradient(circle at var(--x, 50%) var(--y, 50%), ${ACCENT_COLOR}33 0%, transparent 70%)`,
                    pointerEvents: 'none', zIndex: 9999, opacity: 0, transition: 'opacity 0.5s ease-out'
                });
                document.body.appendChild(wb);
                setTimeout(() => wb.style.opacity = 1, 10);
                setTimeout(() => wb.style.opacity = 0, 1500);
                setTimeout(() => wb.remove(), 2000);
            }
            animateCanvas();
        }
    }

    // --- Interactive Hover Zones ---
    function setupInteractiveElements() {
        document.querySelectorAll('.card').forEach(card => {
            card.addEventListener('mousemove', e => {
                const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
                const rx = (y - r.height / 2) / r.height * -MAX_CARD_TILT, ry = (x - r.width / 2) / r.width * MAX_CARD_TILT;
                card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
            });
            card.addEventListener('mouseleave', () => card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)');
        });
        document.querySelectorAll('button, .magnetic-button').forEach(btn => {
            btn.addEventListener('mousemove', e => {
                const r = btn.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
                btn.style.transform = `translate(${x * BUTTON_MAGNET_STRENGTH}px, ${y * BUTTON_MAGNET_STRENGTH}px)`;
            });
            btn.addEventListener('mouseleave', () => btn.style.transform = 'translate(0, 0)');
        });
        const hero = document.querySelector('.hero-section');
        if (hero) {
            const glow = document.createElement('div');
            Object.assign(glow.style, {
                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                background: `radial-gradient(circle at var(--x, 50%) var(--y, 50%), ${ACCENT_COLOR}33 0%, transparent 70%)`,
                pointerEvents: 'none', opacity: 0.5
            });
            hero.style.position = 'relative'; hero.appendChild(glow);
            hero.addEventListener('mousemove', e => {
                const r = hero.getBoundingClientRect();
                glow.style.setProperty('--x', `${(e.clientX - r.left) / r.width * 100}%`);
                glow.style.setProperty('--y', `${(e.clientY - r.top) / r.height * 100}%`);
            });
        }
        document.querySelectorAll('img, .image-parallax').forEach(img => {
            img.addEventListener('mousemove', e => {
                const r = img.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
                img.style.transform = `translate(${x * -PARALLAX_FACTOR}px, ${y * -PARALLAX_FACTOR}px)`;
            });
            img.addEventListener('mouseleave', () => img.style.transform = 'translate(0, 0)');
        });
    }

    // --- Page Transition Prep ---
    function setupPageTransitions() {
        document.querySelectorAll('a[href]').forEach(link => {
            if (link.hostname === location.hostname) {
                link.addEventListener('click', function(e) {
                    e.preventDefault(); document.body.classList.add('page-exit');
                    setTimeout(() => window.location.href = this.href, 300);
                });
            }
        });
        document.body.classList.add('page-enter');
        window.addEventListener('load', () => setTimeout(() => document.body.classList.remove('page-enter'), 600), { once: true });
    }

    // --- Initialization ---
    document.addEventListener('DOMContentLoaded', () => {
        initCanvas(); setupInteractiveElements(); setupPageTransitions();
        window.addEventListener('scroll', handleScroll, { passive: true }); handleScroll();
        document.querySelectorAll('.count-up').forEach(el => countUpObserver.observe(el));
        document.addEventListener('visibilitychange', handleVisibilityChange);
    });
})();