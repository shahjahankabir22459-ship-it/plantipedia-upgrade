import { navigateToPlant } from "../core/router.js";
import { searchPlants, getExactPlantMatch, createSuggestionItem } from "../core/search-engine.js";
import { getRootPrefix } from "../utils/image.utils.js";

function buildSearchToggleButton() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "nav-search-toggle";
    button.setAttribute("aria-label", "Search plants");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "nav-search-drawer");

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", "11");
    circle.setAttribute("cy", "11");
    circle.setAttribute("r", "7");
    circle.setAttribute("stroke", "currentColor");
    circle.setAttribute("stroke-width", "2.2");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", "M20 20L16.65 16.65");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2.2");
    path.setAttribute("stroke-linecap", "round");

    svg.append(circle, path);
    button.appendChild(svg);
    return button;
}

function buildCloseButton() {
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "nav-search-close";
    closeBtn.setAttribute("aria-label", "Close search");
    closeBtn.textContent = "✕";
    return closeBtn;
}

function buildNavbarSearchMarkup() {
    const wrapper = document.createElement("div");
    wrapper.className = "nav-search";
    wrapper.id = "nav-search-drawer";

    const form = document.createElement("form");
    form.className = "nav-search-form";
    form.setAttribute("autocomplete", "off");
    form.id = "nav-search-form";

    const input = document.createElement("input");
    input.type = "search";
    input.className = "nav-search-input";
    input.id = "nav-search-input";
    input.placeholder = "Search plants...";
    input.setAttribute("aria-label", "Quick search plants");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", "nav-search-results");
    input.spellcheck = false;

    const button = document.createElement("button");
    button.type = "submit";
    button.textContent = "Go";

    const closeBtn = buildCloseButton();
    form.append(input, button, closeBtn);

    const results = document.createElement("div");
    results.id = "nav-search-results";
    results.className = "nav-search-results";
    results.setAttribute("role", "listbox");
    results.setAttribute("aria-label", "Quick plant suggestions");
    results.hidden = true;

    wrapper.append(form, results);
    return wrapper;
}

/**
 * Initializes the persistent navbar quick-search widget and responsive mobile search toggle.
 */
export function initNavbarSearch() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;

    let container = navbar.querySelector(".nav-search");
    if (!container) {
        container = buildNavbarSearchMarkup();
        const navLinks = navbar.querySelector(".nav-links");
        if (navLinks && navLinks.nextSibling) {
            navbar.insertBefore(container, navLinks.nextSibling);
        } else {
            navbar.appendChild(container);
        }
    } else if (!container.id) {
        container.id = "nav-search-drawer";
    }

    const form = container.querySelector(".nav-search-form");
    const input = container.querySelector(".nav-search-input");
    const results = container.querySelector(".nav-search-results");
    if (!form || !input || !results) return;

    let closeBtn = container.querySelector(".nav-search-close");
    if (!closeBtn) {
        closeBtn = buildCloseButton();
        form.appendChild(closeBtn);
    }

    let toggleBtn = navbar.querySelector(".nav-search-toggle");
    if (!toggleBtn) {
        toggleBtn = buildSearchToggleButton();
        navbar.insertBefore(toggleBtn, container);
    }

    let matches = [];
    let activeIndex = -1;

    const closeSuggestions = () => {
        results.classList.remove("show");
        results.hidden = true;
        input.setAttribute("aria-expanded", "false");
        activeIndex = -1;
    };

    const openSuggestions = () => {
        results.hidden = false;
        results.classList.add("show");
        input.setAttribute("aria-expanded", "true");
    };

    const collapseMobileSearch = () => {
        navbar.classList.remove("search-open");
        toggleBtn.classList.remove("active");
        toggleBtn.setAttribute("aria-expanded", "false");
        toggleBtn.setAttribute("aria-label", "Search plants");
        closeSuggestions();
    };

    const expandMobileSearch = () => {
        // Close mobile navigation drawer if currently open
        const menuPanel = navbar.querySelector(".mobile-menu-panel");
        const menuToggle = navbar.querySelector(".mobile-menu-toggle");
        if (menuPanel) menuPanel.classList.remove("open");
        if (menuToggle) {
            menuToggle.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation menu");
        }

        navbar.classList.add("search-open");
        toggleBtn.classList.add("active");
        toggleBtn.setAttribute("aria-expanded", "true");
        toggleBtn.setAttribute("aria-label", "Close search");

        window.requestAnimationFrame(() => {
            input.focus();
        });
    };

    toggleBtn.addEventListener("click", () => {
        if (navbar.classList.contains("search-open")) {
            collapseMobileSearch();
        } else {
            expandMobileSearch();
        }
    });

    closeBtn.addEventListener("click", () => {
        collapseMobileSearch();
        toggleBtn.focus();
    });

    const updateActiveItem = items => {
        items.forEach((item, index) => {
            const active = index === activeIndex;
            item.classList.toggle("active", active);
            item.setAttribute("aria-selected", String(active));
        });
        if (items[activeIndex]) {
            items[activeIndex].scrollIntoView({ block: "nearest" });
        }
    };

    const handleInput = () => {
        const query = input.value.trim();
        if (!query) {
            closeSuggestions();
            return;
        }

        matches = searchPlants(query);
        activeIndex = -1;
        results.replaceChildren();

        if (!matches.length) {
            const empty = document.createElement("div");
            empty.className = "suggestion-item";
            const info = document.createElement("span");
            info.className = "suggestion-information";
            const title = document.createElement("strong");
            title.textContent = "No matching plants";
            const hint = document.createElement("small");
            hint.textContent = "Try another common or scientific name";
            info.append(title, hint);
            empty.appendChild(info);
            results.appendChild(empty);
            openSuggestions();
            return;
        }

        matches.forEach(plant => {
            results.appendChild(createSuggestionItem(plant));
        });
        openSuggestions();
    };

    form.addEventListener("submit", event => {
        event.preventDefault();
        const query = input.value.trim();
        if (!query) return;

        const exact = getExactPlantMatch(query);
        if (exact) {
            navigateToPlant(exact);
            return;
        }

        const found = searchPlants(query);
        if (found.length === 1) {
            navigateToPlant(found[0]);
            return;
        }

        if (found.length > 1) {
            window.location.href = `${getRootPrefix()}explore.html?q=${encodeURIComponent(query)}`;
            return;
        }

        handleInput();
    });

    input.addEventListener("input", handleInput);

    input.addEventListener("keydown", event => {
        const items = Array.from(results.querySelectorAll("button.suggestion-item"));
        if (event.key === "ArrowDown") {
            if (!items.length) return;
            event.preventDefault();
            activeIndex = (activeIndex + 1) % items.length;
            updateActiveItem(items);
        } else if (event.key === "ArrowUp") {
            if (!items.length) return;
            event.preventDefault();
            activeIndex = activeIndex <= 0 ? items.length - 1 : activeIndex - 1;
            updateActiveItem(items);
        } else if (event.key === "Enter") {
            if (activeIndex >= 0 && matches[activeIndex]) {
                event.preventDefault();
                navigateToPlant(matches[activeIndex]);
            }
        } else if (event.key === "Escape") {
            if (navbar.classList.contains("search-open")) {
                collapseMobileSearch();
                toggleBtn.focus();
            } else {
                closeSuggestions();
            }
        }
    });

    document.addEventListener("click", event => {
        if (!navbar.contains(event.target)) {
            collapseMobileSearch();
        } else if (!container.contains(event.target) && !toggleBtn.contains(event.target)) {
            closeSuggestions();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && navbar.classList.contains("search-open")) {
            collapseMobileSearch();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth >= 700 && navbar.classList.contains("search-open")) {
            collapseMobileSearch();
        }
    });
}
