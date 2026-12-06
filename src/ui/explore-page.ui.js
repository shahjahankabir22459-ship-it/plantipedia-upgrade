import { SITE_CONFIG } from "../../config/site.config.js";
import { PLANT_DATABASE } from "../data/plants.data.js";
import { PLANT_CATEGORY_GROUPS } from "../data/categories.data.js";
import { getGroupBySlug, matchesCategoryGroup } from "../core/router.js";
import { searchPlants } from "../core/search-engine.js";
import { normalizeText } from "../utils/text.utils.js";
import { renderPlantCards } from "./plant-card.ui.js";

const VALID_SORTS = new Set(["default", "az", "za", "featured"]);

function getPageWindow(current, total) {
    if (total <= 7) {
        return Array.from({ length: total }, (_, idx) => idx + 1);
    }
    const pages = [1];
    if (current > 3) pages.push("...");
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);
    for (let i = start; i <= end; i += 1) {
        pages.push(i);
    }
    if (current < total - 2) pages.push("...");
    pages.push(total);
    return pages;
}

/**
 * Initializes the Explore page filtering, sorting, URL synchronization, and sticky pagination.
 */
export function initExplorePage() {
    const grid = document.getElementById("explore-grid");
    if (!grid) return;

    const elements = {
        grid,
        pillsContainer: document.getElementById("category-filter-pills"),
        sortSelect: document.getElementById("explore-sort-select"),
        searchInput: document.getElementById("explore-filter-input"),
        resultsSummary: document.getElementById("explore-results-summary"),
        resetBtn: document.getElementById("explore-reset-btn"),
        paginationBar: document.getElementById("sticky-pagination"),
        paginationInfo: document.getElementById("pagination-info"),
        paginationControls: document.getElementById("pagination-controls")
    };

    const state = {
        group: "all",
        exactCategory: "all",
        sort: "default",
        query: "",
        page: 1
    };

    const pageSize = SITE_CONFIG.pageSize;

    const params = new URLSearchParams(window.location.search);
    const categoryParam = params.get("category");
    const typeParam = params.get("type");
    const sortParam = params.get("sort");
    const queryParam = params.get("q");
    const pageParam = Number(params.get("page"));

    if (categoryParam) state.group = categoryParam;
    if (typeParam) state.exactCategory = typeParam;
    if (sortParam && VALID_SORTS.has(sortParam)) {
        state.sort = sortParam;
    }
    if (queryParam) {
        state.query = queryParam;
        if (elements.searchInput) elements.searchInput.value = queryParam;
    }
    if (Number.isInteger(pageParam) && pageParam > 0) {
        state.page = pageParam;
    }

    if (elements.sortSelect) {
        elements.sortSelect.value = state.sort;
    }

    const hasActiveFilters = () =>
        state.group !== "all" ||
        state.exactCategory !== "all" ||
        state.sort !== "default" ||
        state.query.trim().length > 0;

    const syncClearButton = () => {
        if (!elements.resetBtn) return;
        elements.resetBtn.hidden = !hasActiveFilters();
    };

    const syncURLParams = () => {
        const nextParams = new URLSearchParams();
        if (state.group !== "all") nextParams.set("category", state.group);
        if (state.exactCategory !== "all") nextParams.set("type", state.exactCategory);
        if (state.sort !== "default") nextParams.set("sort", state.sort);
        if (state.query.trim()) nextParams.set("q", state.query.trim());
        if (state.page > 1) nextParams.set("page", String(state.page));

        const queryString = nextParams.toString();
        const nextUrl = queryString ? `${window.location.pathname}?${queryString}` : window.location.pathname;
        window.history.replaceState(null, "", nextUrl);
    };

    const updateActivePill = () => {
        if (!elements.pillsContainer) return;
        elements.pillsContainer.querySelectorAll(".filter-pill").forEach(btn => {
            const isActive = btn.dataset.categoryGroup === state.group;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-pressed", String(isActive));
        });
    };

    const resetAllFilters = () => {
        state.group = "all";
        state.exactCategory = "all";
        state.sort = "default";
        state.query = "";
        state.page = 1;
        if (elements.searchInput) elements.searchInput.value = "";
        if (elements.sortSelect) elements.sortSelect.value = "default";
        updateActivePill();
        render();
    };

    const sortPlants = list => {
        if (state.sort === "az") {
            return [...list].sort((a, b) => a.name.localeCompare(b.name));
        }
        if (state.sort === "za") {
            return [...list].sort((a, b) => b.name.localeCompare(a.name));
        }
        if (state.sort === "featured") {
            return [...list].sort((a, b) => {
                const aHasArticle = a.file ? 1 : 0;
                const bHasArticle = b.file ? 1 : 0;
                if (aHasArticle !== bHasArticle) return bHasArticle - aHasArticle;

                const aFeatured = a.featured ? 1 : 0;
                const bFeatured = b.featured ? 1 : 0;
                if (aFeatured !== bFeatured) return bFeatured - aFeatured;

                return a.name.localeCompare(b.name);
            });
        }
        return list;
    };

    const getFilteredPlants = () => {
        const normalizedQuery = normalizeText(state.query);
        let list = PLANT_DATABASE.filter(plant => {
            const inGroup = matchesCategoryGroup(plant, state.group);
            const inSub =
                state.exactCategory === "all" ||
                normalizeText(plant.category) === normalizeText(state.exactCategory);
            return inGroup && inSub;
        });

        if (normalizedQuery) {
            const scored = searchPlants(normalizedQuery);
            const allowedIds = new Set(list.map(p => p.id));
            list = scored.filter(p => allowedIds.has(p.id));
        }

        return sortPlants(list);
    };

    const renderEmptyState = () => {
        const box = document.createElement("div");
        box.className = "explore-empty-state";

        const heading = document.createElement("h3");
        heading.textContent = "No plants matched your filters";

        const copy = document.createElement("p");
        copy.textContent = "Try adjusting your search keywords or clearing active botanical filters.";

        box.append(heading, copy);

        if (hasActiveFilters()) {
            const clearAction = document.createElement("button");
            clearAction.type = "button";
            clearAction.className = "explore-empty-reset-btn";
            clearAction.textContent = "Clear All Filters";
            clearAction.addEventListener("click", resetAllFilters);
            box.appendChild(clearAction);
        }

        elements.grid.replaceChildren(box);
    };

    const updateSummary = (total, startIndex, count) => {
        if (!elements.resultsSummary) return;
        const groupLabel =
            state.group === "all"
                ? "All Plants"
                : getGroupBySlug(state.group)?.label || state.group;

        if (total === 0) {
            elements.resultsSummary.textContent = `0 plants found in ${groupLabel}`;
            return;
        }

        const from = startIndex + 1;
        const to = startIndex + count;
        elements.resultsSummary.textContent = `Showing ${from}–${to} of ${total} species · ${groupLabel}`;
    };

    const createPageButton = (label, targetPage, disabled, isActive = false) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "pagination-btn";
        if (isActive) button.classList.add("active");
        button.textContent = label;
        button.disabled = disabled;

        if (!disabled && !isActive) {
            button.addEventListener("click", () => {
                state.page = targetPage;
                render();
                const controls = document.querySelector(".explore-controls");
                if (controls) {
                    controls.scrollIntoView({ behavior: "smooth", block: "start" });
                } else {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                }
            });
        }

        return button;
    };

    const renderPagination = (total, totalPages, startIndex, count) => {
        const { paginationBar, paginationInfo, paginationControls } = elements;
        if (!paginationBar || !paginationInfo || !paginationControls) return;

        if (total === 0) {
            paginationBar.hidden = true;
            return;
        }

        paginationBar.hidden = false;
        paginationInfo.textContent = `Page ${state.page} of ${totalPages} • ${startIndex + 1}–${startIndex + count} of ${total}`;

        paginationControls.replaceChildren();

        paginationControls.appendChild(createPageButton("← Prev", state.page - 1, state.page === 1));

        getPageWindow(state.page, totalPages).forEach(entry => {
            if (entry === "...") {
                const span = document.createElement("span");
                span.className = "pagination-ellipsis";
                span.textContent = "...";
                paginationControls.appendChild(span);
            } else {
                paginationControls.appendChild(
                    createPageButton(String(entry), entry, false, entry === state.page)
                );
            }
        });

        paginationControls.appendChild(createPageButton("Next →", state.page + 1, state.page === totalPages));
    };

    const render = () => {
        const filtered = getFilteredPlants();
        const total = filtered.length;
        const totalPages = Math.max(1, Math.ceil(total / pageSize));

        if (state.page > totalPages) {
            state.page = totalPages;
        }

        const startIndex = (state.page - 1) * pageSize;
        const pageItems = filtered.slice(startIndex, startIndex + pageSize);

        syncURLParams();
        syncClearButton();

        if (total === 0) {
            renderEmptyState();
        } else {
            renderPlantCards(elements.grid, pageItems);
        }

        updateSummary(total, startIndex, pageItems.length);
        renderPagination(total, totalPages, startIndex, pageItems.length);
    };

    if (elements.pillsContainer) {
        elements.pillsContainer.replaceChildren();

        const createPill = (slug, label, count) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "filter-pill";
            button.dataset.categoryGroup = slug;

            const labelSpan = document.createElement("span");
            labelSpan.className = "filter-pill-label";
            labelSpan.textContent = label;

            const countBadge = document.createElement("span");
            countBadge.className = "filter-pill-count";
            countBadge.textContent = String(count);

            button.append(labelSpan, countBadge);

            button.addEventListener("click", () => {
                state.group = slug;
                state.exactCategory = "all";
                state.page = 1;
                updateActivePill();
                button.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
                render();
            });

            return button;
        };

        elements.pillsContainer.appendChild(createPill("all", "All Plants", PLANT_DATABASE.length));
        PLANT_CATEGORY_GROUPS.forEach(group => {
            const count = PLANT_DATABASE.filter(plant => matchesCategoryGroup(plant, group.slug)).length;
            elements.pillsContainer.appendChild(createPill(group.slug, group.label, count));
        });
        updateActivePill();
    }

    if (elements.searchInput) {
        elements.searchInput.addEventListener("input", event => {
            state.query = event.target.value;
            state.page = 1;
            render();
        });
    }

    if (elements.sortSelect) {
        elements.sortSelect.addEventListener("change", event => {
            const selected = event.target.value;
            state.sort = VALID_SORTS.has(selected) ? selected : "default";
            state.page = 1;
            render();
        });
    }

    if (elements.resetBtn) {
        elements.resetBtn.addEventListener("click", resetAllFilters);
    }

    render();
}
