import { PLANT_DATABASE } from "../data/plants.data.js";
import { normalizeText } from "../utils/text.utils.js";
import { navigateToPlant } from "./router.js";

/**
 * Scores and sorts matching plants across common name, scientific name, category, and synonyms.
 * @param {string} query
 */
export function searchPlants(query) {
    const term = normalizeText(query);
    if (!term) return [];

    return PLANT_DATABASE
        .map(plant => {
            const searchable = [
                plant.name,
                plant.scientificName,
                plant.category,
                ...plant.synonyms
            ];

            let score = 0;

            searchable.forEach(value => {
                const normalized = normalizeText(value);
                if (normalized === term) {
                    score = Math.max(score, 100);
                } else if (normalized.startsWith(term)) {
                    score = Math.max(score, 75);
                } else if (normalized.includes(term)) {
                    score = Math.max(score, 50);
                } else {
                    const words = normalized.split(" ");
                    if (words.some(word => word.startsWith(term))) {
                        score = Math.max(score, 30);
                    }
                }
            });

            return { ...plant, score };
        })
        .filter(plant => plant.score > 0)
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

/**
 * Finds an exact normalized match on common name, scientific name, or synonym.
 * @param {string} query
 */
export function getExactPlantMatch(query) {
    const term = normalizeText(query);
    return PLANT_DATABASE.find(plant => {
        const searchable = [plant.name, plant.scientificName, ...plant.synonyms];
        return searchable.some(value => normalizeText(value) === term);
    });
}

/**
 * Builds an accessible listbox suggestion button for autocomplete dropdowns.
 * @param {{ id: number, name: string, scientificName: string, category: string, file?: string }} plant
 * @returns {HTMLButtonElement}
 */
export function createSuggestionItem(plant) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "suggestion-item";
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", "false");

    const information = document.createElement("span");
    information.className = "suggestion-information";

    const name = document.createElement("strong");
    name.textContent = plant.name;

    const scientific = document.createElement("small");
    scientific.textContent = plant.scientificName;

    information.append(name, scientific);

    const category = document.createElement("span");
    category.className = "suggestion-category";
    category.textContent = plant.category;

    button.append(information, category);
    button.addEventListener("click", () => navigateToPlant(plant));

    return button;
}
