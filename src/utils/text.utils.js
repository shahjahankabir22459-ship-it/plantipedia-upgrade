/**
 * Normalizes text for case-insensitive, diacritic-insensitive botanical matching.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeText(value) {
    return String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, " ");
}
