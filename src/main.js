import { initNavbarSearch } from "./ui/navbar-search.ui.js";
import { initMobileNav } from "./ui/mobile-nav.ui.js";
import { initHeroSearch } from "./ui/hero-search.ui.js";
import { initExplorePage } from "./ui/explore-page.ui.js";
import { initDynamicPlantPage } from "./ui/dynamic-plant.ui.js";
import { initHomepageEnhancements } from "./ui/homepage.ui.js";
import { initScrollReveal } from "./ui/scroll-reveal.ui.js";

function bootstrapPlantipedia() {
    initNavbarSearch();
    initMobileNav();
    initHeroSearch();
    initExplorePage();
    initDynamicPlantPage();
    initHomepageEnhancements();
    initScrollReveal();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapPlantipedia);
} else {
    bootstrapPlantipedia();
}
