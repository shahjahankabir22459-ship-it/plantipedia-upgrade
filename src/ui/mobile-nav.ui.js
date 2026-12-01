/**
 * Initializes the responsive mobile hamburger button and collapsible drawer panel.
 */
export function initMobileNav() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;

    const links = navbar.querySelector(".nav-links");
    if (!links || navbar.querySelector(".mobile-menu-toggle")) return;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "mobile-menu-toggle";
    toggle.setAttribute("aria-label", "Open navigation menu");
    toggle.setAttribute("aria-expanded", "false");

    for (let i = 0; i < 3; i += 1) {
        toggle.appendChild(document.createElement("span"));
    }

    const panel = document.createElement("div");
    panel.className = "mobile-menu-panel";

    const clonedLinks = links.cloneNode(true);
    clonedLinks.className = "mobile-menu-links";
    panel.appendChild(clonedLinks);

    navbar.append(toggle, panel);

    const closeMenu = () => {
        panel.classList.remove("open");
        toggle.classList.remove("active");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation menu");
    };

    toggle.addEventListener("click", () => {
        const isOpen = panel.classList.toggle("open");
        toggle.classList.toggle("active", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");

        if (isOpen) {
            navbar.classList.remove("search-open");
            const searchToggle = navbar.querySelector(".nav-search-toggle");
            if (searchToggle) {
                searchToggle.classList.remove("active");
                searchToggle.setAttribute("aria-expanded", "false");
                searchToggle.setAttribute("aria-label", "Search plants");
            }
        }
    });

    clonedLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", event => {
        if (!navbar.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });
}
