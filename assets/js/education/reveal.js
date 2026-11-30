// Fade-up on scroll: anything marked data-reveal fades and slides in once, a little after its neighbours.
export function initReveal(root) {
    const nodes = Array.from(root.querySelectorAll('[data-reveal]'));
    if (!nodes.length) return;
    const groups = new Map();
    nodes.forEach((node) => {
        const index = groups.get(node.parentElement) || 0;
        node.style.setProperty('--d', String(Math.min(index, 4)));
        groups.set(node.parentElement, index + 1);
    });
    if (!('IntersectionObserver' in window)) { nodes.forEach(n => n.classList.add('is-in')); return; }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    nodes.forEach(n => observer.observe(n));
}
