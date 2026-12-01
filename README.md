# 🌺 Plantipedia

[![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-Modular-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B%20Modules-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Species Catalog](https://img.shields.io/badge/Species%20Catalog-107%20Plants-2EA043)](#key-features)

**Plantipedia** is an interactive, dark-botanical online encyclopedia dedicated to exploring the diversity of the plant kingdom. It features **107 cataloged plant species**—combining **41 hand-crafted species articles** with a **dynamic profile template** (`plant.html?id=...`)—alongside weighted autocomplete search, category filtering, sticky pagination, and full Schema.org SEO metadata.

---

## 🌐 Live Demo

👉 **[https://rayaantasnim.github.io/plantipedia-clone/](https://rayaantasnim.github.io/plantipedia-clone/)**

---

## ✨ Key Features

- **Centralized 107-Species Catalog (`src/data/plants.data.js`)**: Unified botanical dataset covering flowering plants, fruit trees, herbs, shrubs, palms, aquatic species, succulents, cacti, and indoor plants with zero broken links.
- **Hybrid Static + Dynamic Routing (`src/core/router.js`)**: Routes 41 species to rich static botanical articles (`plants/*.html`) and the remaining 66 species seamlessly to the dynamic profile renderer (`plant.html?id=...`).
- **Weighted Search & Autocomplete (`src/core/search-engine.js`)**: Instant, diacritic-insensitive search across common names, scientific names, categories, and regional synonyms on both the homepage hero (`#search-input`) and the persistent navbar mini-search (`#nav-search-input`), complete with keyboard arrow navigation.
- **Dedicated Explore Archive (`explore.html`)**: Interactive category group pills, exact botanical category selector, live text filtering, URL query-parameter sync (`?category=`, `?type=`, `?q=`, `?page=`), and sticky 10-per-page pagination.
- **Responsive Mobile Navigation (`src/ui/mobile-nav.ui.js`)**: Glassmorphism top bar with animated hamburger menu toggle and drawer panel below `700px`.
- **Graceful Vector Image Fallbacks (`src/utils/image.utils.js`)**: Automatically replaces missing or unreachable third-party photographs with a crisp inline botanical vector (`assets/vectors/plant-fallback.svg`).
- **Enterprise Modular Architecture & SEO**: Zero inline CSS or JS in HTML documents; modular CSS partials (`styles/`), native ES6+ modules (`src/`), Open Graph / Twitter social cards, canonical links, and Schema.org JSON-LD (`WebSite`, `CollectionPage`, `TechArticle`, `BreadcrumbList`, `FAQPage`).

---

## 🛠️ Tech Stack

- **Markup & SEO**: Semantic HTML5, Open Graph, Twitter Cards, Schema.org JSON-LD
- **Styling**: Modular CSS3 (`@import` layers across `base`, `layout`, `components`, `pages`) with CSS Custom Properties
- **Application Logic**: Vanilla ES6+ JavaScript Modules (`<script type="module">`), `IntersectionObserver`, `URLSearchParams`
- **Local Preview Server**: Node.js + Express (`server.js`)

---

## 🗂️ Repository Directory Architecture

```text
plantipedia-clone/
├── README.md                                  # Project documentation & architecture guide
├── package.json                               # Node project manifest, Express dependency & scripts
├── server.js                                  # Local Express static server on port 3000 with case rewrite
├── index.html                                 # Homepage with hero search, top 3 featured plants & categories
├── explore.html                               # Filterable 107-species catalog with sticky pagination
├── plant.html                                 # Dynamic botanical profile template (?id=...) for 66 species
├── config/
│   └── site.config.js                         # Global site metadata, canonical base URL, page size & fallback path
├── assets/
│   └── vectors/
│       ├── favicon.svg                        # Custom layered botanical emblem SVG favicon
│       └── plant-fallback.svg                 # Crisp botanical SVG fallback for missing/broken species photos
├── styles/
│   ├── main.css                               # Central CSS orchestrator importing all modular style layers
│   ├── base/
│   │   ├── animations.css                     # Keyframes & scroll-reveal entrance animation rules
│   │   ├── reset.css                          # Global box-sizing, typography & base body reset
│   │   └── variables.css                      # Design tokens (botanical dark palette, radii & transitions)
│   ├── layout/
│   │   ├── footer.css                         # Unified multi-column Plantipedia footer styles
│   │   ├── navbar.css                         # Glassmorphism navbar, mini-search bar & mobile drawer styles
│   │   └── sections.css                       # Shared section containers, labels & heading hierarchy
│   ├── components/
│   │   ├── category-card.css                  # Interactive Discover-by-Category card styles & hover states
│   │   ├── infobox.css                        # Botanical profile sidebar infobox & 11 species theme accents
│   │   ├── pagination.css                     # Sticky bottom pagination bar & active page button controls
│   │   ├── plant-card.css                     # Responsive plant grid cards, media frames & CTA links
│   │   └── search-bar.css                     # Hero search input, autocomplete listbox & example chips
│   └── pages/
│       ├── article.css                        # Static & dynamic plant article layout, TOC, fact boxes & Marigold theme
│       ├── explore.css                        # Explore archive hero, filter pills, dropdown & empty-state styles
│       └── home.css                           # Homepage hero banner, intro features, knowledge & mission sections
├── src/
│   ├── main.js                                # ES module entry point bootstrapping all UI controllers on load
│   ├── core/
│   │   ├── router.js                          # Hybrid route resolver, category matching & catalog lookup helpers
│   │   └── search-engine.js                   # Weighted botanical scoring engine & accessible suggestion builder
│   ├── data/
│   │   ├── categories.data.js                 # 6 aligned botanical category groups mapping homepage & explore filters
│   │   └── plants.data.js                     # Centralized 107-species botanical catalog with synonyms & images
│   ├── ui/
│   │   ├── dynamic-plant.ui.js                # Safe DOM renderer for dynamic plant.html?id=... species profiles
│   │   ├── explore-page.ui.js                 # Explore filter state, URL sync, summary & sticky pagination controller
│   │   ├── hero-search.ui.js                  # Homepage hero autocomplete search & quick-try chip handler
│   │   ├── homepage.ui.js                     # Homepage category species counter & image fallback binder
│   │   ├── mobile-nav.ui.js                   # Responsive mobile hamburger toggle & accessible drawer controller
│   │   ├── navbar-search.ui.js                # Persistent navbar quick-search autocomplete across all pages
│   │   ├── plant-card.ui.js                   # Reusable accessible plant card DOM builder & grid renderer
│   │   └── scroll-reveal.ui.js                # IntersectionObserver viewport reveal animations for cards
│   └── utils/
│       ├── image.utils.js                     # Root-depth URL prefixing & idempotent SVG fallback binding
│       └── text.utils.js                      # Unicode NFD diacritic stripping & whitespace text normalizer
└── plants/                                    # 41 dedicated static botanical encyclopedia species articles
    ├── avocado.html                           # Persea americana — botanical profile & cultivation guide
    ├── banana.html                            # Musa acuminata — botanical profile & cultivation guide
    ├── bougainvillea.html                     # Bougainvillea glabra — botanical profile & cultivation guide
    ├── chrysanthemum.html                     # Chrysanthemum × morifolium — botanical profile & cultivation guide
    ├── coconut.html                           # Cocos nucifera — botanical profile & cultivation guide
    ├── cosmos.html                            # Cosmos bipinnatus — botanical profile & cultivation guide
    ├── dahlia.html                            # Dahlia pinnata — botanical profile & cultivation guide
    ├── date-palm.html                         # Phoenix dactylifera — botanical profile & cultivation guide
    ├── dragon-fruit.html                      # Selenicereus undatus — botanical profile & cultivation guide
    ├── geranium.html                          # Pelargonium zonale — botanical profile & cultivation guide
    ├── grape.html                             # Vitis vinifera — botanical profile & cultivation guide
    ├── guava.html                             # Psidium guajava — botanical profile & cultivation guide
    ├── hibiscus.html                          # Hibiscus rosa-sinensis — botanical profile & cultivation guide
    ├── ixora.html                             # Ixora coccinea — botanical profile & cultivation guide
    ├── jackfruit.html                         # Artocarpus heterophyllus — botanical profile & cultivation guide
    ├── jasmine.html                           # Jasminum sambac — botanical profile & cultivation guide
    ├── lavender.html                          # Lavandula angustifolia — botanical profile & cultivation guide
    ├── lemon.html                             # Citrus limon — botanical profile & cultivation guide
    ├── lily.html                              # Lilium candidum — botanical profile & cultivation guide
    ├── lotus.html                             # Nelumbo nucifera — botanical profile & cultivation guide
    ├── lychee.html                            # Litchi chinensis — botanical profile & cultivation guide
    ├── mango.html                             # Mangifera indica — botanical profile & cultivation guide
    ├── marigold.html                          # Tagetes erecta — botanical profile & cultivation guide
    ├── morning-glory.html                     # Ipomoea purpurea — botanical profile & cultivation guide
    ├── orange.html                            # Citrus × sinensis — botanical profile & cultivation guide
    ├── orchid.html                            # Phalaenopsis amabilis — botanical profile & cultivation guide
    ├── pansy.html                             # Viola × wittrockiana — botanical profile & cultivation guide
    ├── papaya.html                            # Carica papaya — botanical profile & cultivation guide
    ├── passion-flower.html                    # Passiflora incarnata — botanical profile & cultivation guide
    ├── periwinkle.html                        # Catharanthus roseus — botanical profile & cultivation guide
    ├── petunia.html                           # Petunia × atkinsiana — botanical profile & cultivation guide
    ├── pineapple.html                         # Ananas comosus — botanical profile & cultivation guide
    ├── pomegranate.html                       # Punica granatum — botanical profile & cultivation guide
    ├── poppy.html                             # Papaver rhoeas — botanical profile & cultivation guide
    ├── rose.html                              # Rosa spp. — botanical profile & cultivation guide
    ├── snapdragon.html                        # Antirrhinum majus — botanical profile & cultivation guide
    ├── sunflower.html                         # Helianthus annuus — botanical profile & cultivation guide
    ├── tulip.html                             # Tulipa gesneriana — botanical profile & cultivation guide
    ├── water-lily.html                        # Nymphaea nouchali — botanical profile & cultivation guide
    ├── watermelon.html                        # Citrullus lanatus — botanical profile & cultivation guide
    └── zinnia.html                            # Zinnia elegans — botanical profile & cultivation guide
```

---

## 🚀 Getting Started / Local Setup

Because Plantipedia uses native ES6+ JavaScript modules (`<script type="module">`), serve the site over HTTP rather than opening files directly with `file://`.

1. **Clone the repository**
   ```bash
   git clone https://github.com/rayaantasnim/plantipedia-clone.git
   cd plantipedia-clone
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the local server**
   ```bash
   npm start
   ```

4. **Open in your browser**
   Visit `http://localhost:3000`.

---

## 🙏 Credits & Acknowledgments

- Original project forked from **[shahjahankabir22459-ship-it/plantipedia-upgrade](https://github.com/shahjahankabir22459-ship-it/plantipedia-upgrade)**.
- Maintained and enhanced by **Rayaan Tasnim** (`rayaantasnim/plantipedia-clone`).
- Botanical photography sourced from Pexels and credited third-party contributors.