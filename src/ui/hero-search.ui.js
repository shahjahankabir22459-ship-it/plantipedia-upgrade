import { navigateToPlant } from "../core/router.js";
import { searchPlants, getExactPlantMatch, createSuggestionItem } from "../core/search-engine.js";

/**
 * Initializes the homepage hero autocomplete search controller and example chips.
 */
export function initHeroSearch() {
    const form = document.getElementById("search-form");
    const input = document.getElementById("search-input");
    const results = document.getElementById("search-results");
    const message = document.getElementById("search-message");

    if (form && input && results) {
        let matches = [];
        let activeIndex = -1;

        const showMessage = text => {
            if (message) message.textContent = text;
        };

        const clearMessage = () => {
            if (message) message.textContent = "";
        };

        const open = () => {
            results.hidden = false;
            results.classList.add("show");
            input.setAttribute("aria-expanded", "true");
        };

        const close = () => {
            results.classList.remove("show");
            results.hidden = true;
            input.setAttribute("aria-expanded", "false");
            activeIndex = -1;
        };

        const renderSuggestions = () => {
            results.replaceChildren();
            matches.forEach(plant => {
                results.appendChild(createSuggestionItem(plant));
            });
            open();
        };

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

        input.addEventListener("input", () => {
            const query = input.value.trim();
            clearMessage();

            if (!query) {
                close();
                return;
            }

            matches = searchPlants(query);
            activeIndex = -1;

            if (matches.length === 0) {
                close();
                showMessage("No plants found. Try another name.");
                return;
            }

            renderSuggestions();
        });

        input.addEventListener("keydown", event => {
            const items = Array.from(results.querySelectorAll(".suggestion-item"));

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
                close();
            }
        });

        form.addEventListener("submit", event => {
            event.preventDefault();
            const query = input.value.trim();

            if (!query) {
                showMessage("Please enter a plant name.");
                return;
            }

            const exact = getExactPlantMatch(query);
            if (exact) {
                navigateToPlant(exact);
                return;
            }

            const found = searchPlants(query);
            if (found.length === 0) {
                showMessage("No matching plants found.");
                close();
                return;
            }

            if (found.length === 1) {
                navigateToPlant(found[0]);
                return;
            }

            matches = found;
            renderSuggestions();
            showMessage(`${found.length} matching plants found. Select one below.`);
        });

        document.addEventListener("click", event => {
            if (!event.target.closest(".search-container")) {
                close();
            }
        });
    }

    initSearchExamples();
}

/**
 * Wires hero quick-try chips to trigger live search filtering.
 */
export function initSearchExamples() {
    document.querySelectorAll(".search-example").forEach(button => {
        button.addEventListener("click", () => {
            const input = document.getElementById("search-input");
            if (!input) return;

            input.value = button.dataset.search || "";
            input.dispatchEvent(new Event("input", { bubbles: true }));
            input.focus();
        });
    });
}
