/**
 * Animates cards and feature blocks cleanly as they enter the viewport.
 */
export function initScrollReveal() {
    const elements = document.querySelectorAll(
        ".feature, .plant-card, .category-card, .knowledge-card"
    );

    if (!("IntersectionObserver" in window) || !elements.length) return;

    const observer = new IntersectionObserver(
        (entries, observerInstance) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observerInstance.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1 }
    );

    elements.forEach(element => {
        element.classList.add("reveal-on-scroll");
        observer.observe(element);
    });
}
