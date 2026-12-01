import { PLANT_DATABASE } from "../data/plants.data.js";
import { PLANT_CATEGORY_GROUPS } from "../data/categories.data.js";
import { getPlantById, getPlantURL } from "../core/router.js";
import { getPlantImage, applyImageFallback } from "../utils/image.utils.js";

function renderNotFound(root) {
    const container = document.createElement("section");
    container.className = "article-container";

    const header = document.createElement("header");
    header.className = "article-header";
    const h1 = document.createElement("h1");
    h1.textContent = "Plant Not Found";
    const subtitle = document.createElement("p");
    subtitle.className = "scientific-name";
    subtitle.textContent = "The requested botanical entry could not be found in the Plantipedia database.";
    header.append(h1, subtitle);

    const actions = document.createElement("div");
    actions.className = "article-back-actions";
    const exploreLink = document.createElement("a");
    exploreLink.href = "explore.html";
    exploreLink.className = "article-action-btn";
    exploreLink.textContent = "Browse All 107 Plants →";
    const homeLink = document.createElement("a");
    homeLink.href = "index.html";
    homeLink.className = "article-action-btn";
    homeLink.textContent = "← Back to Home";
    actions.append(exploreLink, homeLink);

    container.append(header, actions);
    root.replaceChildren(container);
}

function renderPlantProfile(root, plant) {
    const matchingGroup = PLANT_CATEGORY_GROUPS.find(group => group.categories.includes(plant.category));
    const related = PLANT_DATABASE
        .filter(
            item =>
                item.id !== plant.id &&
                (item.category === plant.category ||
                    (matchingGroup && matchingGroup.categories.includes(item.category)))
        )
        .slice(0, 3);

    const container = document.createElement("div");
    container.className = "article-container";

    // Breadcrumb
    const breadcrumb = document.createElement("nav");
    breadcrumb.className = "article-breadcrumb";
    breadcrumb.setAttribute("aria-label", "Breadcrumb");

    const homeCrumb = document.createElement("a");
    homeCrumb.href = "index.html";
    homeCrumb.textContent = "Home";

    const sep1 = document.createElement("span");
    sep1.textContent = "/";

    const exploreCrumb = document.createElement("a");
    exploreCrumb.href = matchingGroup ? `explore.html?category=${matchingGroup.slug}` : "explore.html";
    exploreCrumb.textContent = matchingGroup ? matchingGroup.label : "Explore Plants";

    const sep2 = document.createElement("span");
    sep2.textContent = "/";

    const currentCrumb = document.createElement("span");
    currentCrumb.textContent = plant.name;

    breadcrumb.append(homeCrumb, sep1, exploreCrumb, sep2, currentCrumb);

    // Header
    const header = document.createElement("header");
    header.className = "article-header";

    const h1 = document.createElement("h1");
    h1.textContent = plant.name;

    const sci = document.createElement("p");
    sci.className = "scientific-name";
    sci.textContent = plant.scientificName;

    const badge = document.createElement("span");
    badge.className = "article-category-badge";
    badge.textContent = plant.category;

    header.append(h1, sci, badge);

    // Layout
    const layout = document.createElement("div");
    layout.className = "article-layout";

    const article = document.createElement("article");
    article.className = "article-content";

    // Section 1: Overview
    const introSection = document.createElement("section");
    introSection.id = "overview";
    const introHeading = document.createElement("h2");
    introHeading.textContent = "Botanical Overview";

    const introP = document.createElement("p");
    introP.textContent = `${plant.name} (${plant.scientificName}) is cataloged in Plantipedia under the ${plant.category} group. ${plant.description}`;

    const figure = document.createElement("figure");
    figure.className = "plant-image";
    const figImg = document.createElement("img");
    figImg.src = getPlantImage(plant);
    figImg.alt = `${plant.name} (${plant.scientificName})`;
    figImg.loading = "lazy";
    applyImageFallback(figImg);
    const figCap = document.createElement("figcaption");
    figCap.textContent = `${plant.name} (${plant.scientificName}) — ${plant.category}`;
    figure.append(figImg, figCap);

    introSection.append(introHeading, introP, figure);

    // Table of Contents
    const toc = document.createElement("nav");
    toc.className = "article-toc";
    toc.setAttribute("aria-label", "Table of contents");
    const tocTitle = document.createElement("h3");
    tocTitle.textContent = "Contents";
    const tocList = document.createElement("ol");
    [
        ["#overview", "Botanical overview"],
        ["#taxonomy", "Naming and classification"],
        ["#synonyms", "Common & regional names"],
        ["#related", "Related plants"]
    ].forEach(([href, label]) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = label;
        li.appendChild(a);
        tocList.appendChild(li);
    });
    toc.append(tocTitle, tocList);

    // Section 2: Taxonomy
    const taxSection = document.createElement("section");
    taxSection.id = "taxonomy";
    const taxHeading = document.createElement("h2");
    taxHeading.textContent = "Naming and Classification";
    const taxList = document.createElement("ul");
    const genus = plant.scientificName.split(" ")[0] || plant.scientificName;
    [
        ["Common Name", plant.name],
        ["Scientific Name", plant.scientificName],
        ["Genus", genus],
        ["Botanical Category", plant.category],
        ["Collection Group", matchingGroup ? matchingGroup.label : plant.category]
    ].forEach(([label, val]) => {
        const li = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;
        li.append(strong, document.createTextNode(val));
        taxList.appendChild(li);
    });

    const factBox = document.createElement("div");
    factBox.className = "fact-box";
    const factLabel = document.createElement("strong");
    factLabel.textContent = "Encyclopedia Note: ";
    factBox.append(
        factLabel,
        document.createTextNode(
            `This profile is dynamically generated from the Plantipedia species registry (Entry #${plant.id}) for ${plant.scientificName}.`
        )
    );
    taxSection.append(taxHeading, taxList, factBox);

    // Section 3: Synonyms
    const synSection = document.createElement("section");
    synSection.id = "synonyms";
    const synHeading = document.createElement("h2");
    synHeading.textContent = "Common & Regional Names";
    const synDesc = document.createElement("p");
    synDesc.textContent = plant.synonyms.length
        ? `${plant.name} is also known by the following common, horticultural, or regional names:`
        : `No additional regional synonyms are currently recorded for ${plant.name}.`;
    synSection.append(synHeading, synDesc);

    if (plant.synonyms.length) {
        const synList = document.createElement("ul");
        synList.className = "synonym-list";
        plant.synonyms.forEach(syn => {
            const li = document.createElement("li");
            li.className = "synonym-chip";
            li.textContent = syn;
            synList.appendChild(li);
        });
        synSection.appendChild(synList);
    }

    // Section 4: Related Plants
    const relSection = document.createElement("section");
    relSection.id = "related";
    const relHeading = document.createElement("h2");
    relHeading.textContent = "Related Plants in This Group";
    const relGrid = document.createElement("div");
    relGrid.className = "related-plants-grid";

    related.forEach(item => {
        const card = document.createElement("a");
        card.className = "related-plant-card";
        card.href = getPlantURL(item);

        const cat = document.createElement("span");
        cat.textContent = item.category;
        const title = document.createElement("strong");
        title.textContent = item.name;
        const sciName = document.createElement("em");
        sciName.textContent = item.scientificName;

        card.append(cat, title, sciName);
        relGrid.appendChild(card);
    });

    const backActions = document.createElement("div");
    backActions.className = "article-back-actions";
    const backExplore = document.createElement("a");
    backExplore.className = "article-action-btn";
    backExplore.href = matchingGroup ? `explore.html?category=${matchingGroup.slug}` : "explore.html";
    backExplore.textContent = "← Explore More Plants";
    backActions.appendChild(backExplore);

    relSection.append(relHeading, relGrid, backActions);

    article.append(introSection, toc, taxSection, synSection, relSection);

    // Infobox Sidebar
    const aside = document.createElement("aside");
    aside.className = "plant-infobox";

    const infoHeading = document.createElement("div");
    infoHeading.className = "plant-info-heading";
    const infoSpan = document.createElement("span");
    infoSpan.textContent = "Botanical Profile";
    const infoH2 = document.createElement("h2");
    infoH2.textContent = plant.name;
    const infoSci = document.createElement("p");
    infoSci.textContent = plant.scientificName;
    infoHeading.append(infoSpan, infoH2, infoSci);

    const infoImageWrap = document.createElement("div");
    infoImageWrap.className = "plant-info-image";
    const infoImg = document.createElement("img");
    infoImg.src = getPlantImage(plant);
    infoImg.alt = `${plant.name} (${plant.scientificName})`;
    infoImg.loading = "lazy";
    applyImageFallback(infoImg);
    infoImageWrap.appendChild(infoImg);

    const details = document.createElement("div");
    details.className = "plant-info-details";
    [
        ["Category", plant.category],
        ["Genus", genus],
        ["Scientific Name", plant.scientificName],
        ["Catalog ID", `#${plant.id}`],
        ["Known Aliases", plant.synonyms.length ? plant.synonyms.slice(0, 3).join(", ") : plant.name],
        ["Collection", matchingGroup ? matchingGroup.label : "Botanical Archive"]
    ].forEach(([label, val]) => {
        const item = document.createElement("div");
        item.className = "info-item";
        const l = document.createElement("span");
        l.textContent = label;
        const v = document.createElement("strong");
        v.textContent = val;
        item.append(l, v);
        details.appendChild(item);
    });

    const infoFooter = document.createElement("div");
    infoFooter.className = "plant-info-footer";
    infoFooter.textContent = "PLANTIPEDIA • PLANT PROFILE";

    aside.append(infoHeading, infoImageWrap, details, infoFooter);

    layout.append(article, aside);
    container.append(breadcrumb, header, layout);
    root.replaceChildren(container);
}

/**
 * Initializes the dynamic species profile renderer on plant.html?id=...
 */
export function initDynamicPlantPage() {
    const root = document.getElementById("dynamic-plant-root");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const plantId = Number(params.get("id"));
    const plant = getPlantById(plantId);

    if (!plant) {
        renderNotFound(root);
        return;
    }

    document.title = `${plant.name} (${plant.scientificName}) | Plantipedia`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
        metaDesc.setAttribute("content", `${plant.name} (${plant.scientificName}) — ${plant.description}`);
    }

    renderPlantProfile(root, plant);
}
