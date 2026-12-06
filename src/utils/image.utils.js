import { SITE_CONFIG } from "../../config/site.config.js";

/**
 * Resolves the relative prefix to the repository root from the current HTML depth.
 * @returns {string}
 */
export function getRootPrefix() {
    return window.location.pathname.includes("/plants/") ? "../" : "";
}

/**
 * Returns the relative URL to the botanical vector fallback image.
 * @returns {string}
 */
export function getFallbackImageURL() {
    return `${getRootPrefix()}${SITE_CONFIG.fallbackImagePath}`;
}

/**
 * Resolves a plant's primary image URL or falls back to the SVG vector graphic.
 * @param {{ image?: string } | null | undefined} plant
 * @returns {string}
 */
export function getPlantImage(plant) {
    if (plant && typeof plant.image === "string" && plant.image.trim() !== "") {
        return plant.image.trim();
    }
    return getFallbackImageURL();
}

/**
 * Attaches an idempotent error listener that swaps broken images to the fallback SVG.
 * @param {HTMLImageElement | null} img
 */
export function applyImageFallback(img) {
    if (!img) return;
    const fallback = getFallbackImageURL();
    if (!img.getAttribute("src")) {
        img.src = fallback;
    }
    if (img.dataset.fallbackBound === "true") return;
    img.dataset.fallbackBound = "true";

    img.addEventListener("error", () => {
        if (img.dataset.fallbackApplied === "true") return;
        img.dataset.fallbackApplied = "true";
        img.src = fallback;
    });
}

/**
 * Binds graceful image fallbacks to every existing image element on the page.
 */
export function bindAllImageFallbacks() {
    document.querySelectorAll("img").forEach(img => {
        applyImageFallback(img);
    });
}
