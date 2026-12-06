import { getPlantURL } from "../core/router.js";
import { getPlantImage, applyImageFallback } from "../utils/image.utils.js";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Binds subtle cursor-reactive 3D tilt and ambient spotlight coordinates to a plant card.
 * @param {HTMLElement} card
 */
export function bindCardTilt(card) {
    if (!card || card.dataset.tiltBound === "true") return;
    card.dataset.tiltBound = "true";

    const surface = card.querySelector(".plant-card-link");
    if (!surface) return;

    const resetTilt = () => {
        surface.style.removeProperty("--tilt-x");
        surface.style.removeProperty("--tilt-y");
        surface.style.removeProperty("--glow-x");
        surface.style.removeProperty("--glow-y");
    };

    card.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse") return;
        if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

        const rect = surface.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const relX = (event.clientX - rect.left) / rect.width;
        const relY = (event.clientY - rect.top) / rect.height;

        const tiltX = ((0.5 - relY) * 6.5).toFixed(2);
        const tiltY = ((relX - 0.5) * 7.5).toFixed(2);

        surface.style.setProperty("--tilt-x", `${tiltX}deg`);
        surface.style.setProperty("--tilt-y", `${tiltY}deg`);
        surface.style.setProperty("--glow-x", `${(relX * 100).toFixed(1)}%`);
        surface.style.setProperty("--glow-y", `${(relY * 100).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", resetTilt);
    card.addEventListener("pointercancel", resetTilt);
}

/**
 * Binds 3D hover tilt behavior to any static plant cards already in the DOM.
 * @param {ParentNode} [root=document]
 */
export function bindAllCardTilts(root = document) {
    root.querySelectorAll(".plant-card").forEach(card => {
        bindCardTilt(card);
    });
}

/**
 * Generates an accessible, full-card-clickable plant card DOM element with 3D tilt and CTA button.
 * @param {{ id: number, name: string, scientificName: string, category: string, description: string, image?: string, file?: string }} plant
 * @returns {HTMLElement}
 */
export function createPlantCard(plant) {
    const article = document.createElement("article");
    article.className = "plant-card";

    const cardLink = document.createElement("a");
    cardLink.className = "plant-card-link";
    cardLink.href = getPlantURL(plant);

    const imageFrame = document.createElement("div");
    imageFrame.className = "plant-card-image";

    const image = document.createElement("img");
    image.src = getPlantImage(plant);
    image.alt = `${plant.name} (${plant.scientificName})`;
    image.loading = "lazy";
    image.referrerPolicy = "no-referrer";
    applyImageFallback(image);

    imageFrame.appendChild(image);

    const content = document.createElement("div");
    content.className = "plant-card-content";

    const category = document.createElement("span");
    category.className = "plant-type";
    category.textContent = plant.category;

    const heading = document.createElement("h3");
    heading.textContent = plant.name;

    const scientific = document.createElement("p");
    scientific.className = "plant-scientific";
    const scientificName = document.createElement("i");
    scientificName.textContent = plant.scientificName;
    scientific.appendChild(scientificName);

    const description = document.createElement("p");
    description.className = "plant-card-description";
    description.textContent = plant.description;

    const footer = document.createElement("div");
    footer.className = "plant-card-footer";

    const cta = document.createElement("span");
    cta.className = "plant-cta-btn";

    const ctaLabel = document.createElement("span");
    ctaLabel.textContent = "View Botanical Profile";

    const ctaArrow = document.createElement("span");
    ctaArrow.className = "plant-cta-arrow";
    ctaArrow.setAttribute("aria-hidden", "true");
    ctaArrow.textContent = "→";

    cta.append(ctaLabel, ctaArrow);
    footer.appendChild(cta);

    content.append(category, heading, scientific, description, footer);
    cardLink.append(imageFrame, content);
    article.appendChild(cardLink);

    bindCardTilt(article);

    return article;
}

/**
 * Renders an array of plant entries into a card grid container.
 * @param {HTMLElement | null} container
 * @param {Array} plants
 */
export function renderPlantCards(container, plants) {
    if (!container) return;
    container.replaceChildren();
    plants.forEach(plant => {
        container.appendChild(createPlantCard(plant));
    });
}
