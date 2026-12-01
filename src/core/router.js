import { PLANT_DATABASE } from "../data/plants.data.js";
import { PLANT_CATEGORY_GROUPS } from "../data/categories.data.js";
import { normalizeText } from "../utils/text.utils.js";
import { getRootPrefix } from "../utils/image.utils.js";

/**
 * Finds a species entry by numeric catalog ID.
 * @param {number | string} id
 */
export function getPlantById(id) {
    return PLANT_DATABASE.find(plant => plant.id === Number(id));
}

/**
 * Returns a sorted list of unique exact botanical categories.
 * @returns {string[]}
 */
export function getAllCategories() {
    return [...new Set(PLANT_DATABASE.map(plant => plant.category))].sort();
}

/**
 * Looks up a broad category group definition by URL slug.
 * @param {string} slug
 */
export function getGroupBySlug(slug) {
    return PLANT_CATEGORY_GROUPS.find(group => group.slug === slug) || null;
}

/**
 * Checks whether a plant belongs to a given group slug or exact category name.
 * @param {{ category: string }} plant
 * @param {string} groupSlug
 * @returns {boolean}
 */
export function matchesCategoryGroup(plant, groupSlug) {
    if (!groupSlug || groupSlug === "all") return true;
    const group = getGroupBySlug(groupSlug);
    if (!group) {
        return normalizeText(plant.category) === normalizeText(groupSlug);
    }
    return group.categories.includes(plant.category);
}

/**
 * Resolves the relative URL for either a static species article or dynamic template route.
 * @param {{ id: number, file?: string } | null | undefined} plant
 * @returns {string}
 */
export function getPlantURL(plant) {
    const prefix = getRootPrefix();
    if (!plant) return `${prefix}explore.html`;
    const target = plant.file || `plant.html?id=${plant.id}`;
    return `${prefix}${target}`;
}

/**
 * Navigates the browser to the resolved species page.
 * @param {{ id: number, file?: string } | null | undefined} plant
 */
export function navigateToPlant(plant) {
    if (!plant) return;
    window.location.href = getPlantURL(plant);
}
