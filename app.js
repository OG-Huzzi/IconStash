// app.js - Main application logic, UI interaction handlers, and virtual grid scroll synchronization.
// Optimizations: Implements true grid virtualization for search/filter results to prevent DOM bloating.
(function () {
  const COLORS = ["#888888", "#888888", "#888888", "#888888", "#888888", "#888888", "#888888", "#888888"];
  const CATEGORY_META = [
    ["Media", "Photography", "M12 5v14M5 12h14", "#888888"],
    ["Communication", "Messaging", "M4 5h16v12H7l-3 3V5Z", "#888888"],
    ["Commerce", "Payments", "M6 6h15l-2 8H8L6 6ZM6 6 5 3H2M9 20h.01M18 20h.01", "#888888"],
    ["Navigation", "Maps", "M3 11 22 2l-9 19-2-8-8-2Z", "#888888"],
    ["Files", "Documents", "M14 2H6a2 2 0 0 0-2 2v16h16V8l-6-6Z", "#888888"],
    ["Editing", "Design", "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z", "#888888"],
    ["Devices", "Hardware", "M4 5h16v11H4V5ZM8 21h8M12 16v5", "#888888"],
    ["Development", "Code", "M8 9 4 12l4 3M16 9l4 3-4 3M14 4l-4 16", "#888888"],
    ["Security", "Privacy", "M12 2 20 6v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4Z", "#888888"],
    ["Health", "Medical", "M20.8 4.6a5.3 5.3 0 0 0-7.5 0L12 5.9l-1.3-1.3a5.3 5.3 0 1 0-7.5 7.5L12 21l8.8-8.9a5.3 5.3 0 0 0 0-7.5Z", "#888888"],
    ["Weather", "Nature", "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z", "#888888"],
    ["Transport", "Travel", "M5 17h14l2-7H3l2 7ZM7 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM17 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z", "#888888"],
    ["Social", "People", "M16 21v-2a4 4 0 0 0-8 0v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.9M2 21v-2a4 4 0 0 1 3-3.9", "#888888"],
    ["Time", "Productivity", "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 6v6l4 2", "#888888"],
    ["Data", "Charts", "M4 19V5M8 19v-8M12 19V7M16 19v-5M20 19V9", "#888888"],
    ["Interface", "Controls", "M4 7h16M4 12h16M4 17h16", "#888888"]
  ];
  const INDEX_FALLBACK = {
    generatedAt: new Date().toISOString(),
    marketingTotal: 134701,
    actualIndexed: 134701,
    libraries: [
      { name: "Lucide", slug: "lucide", count: 1979, color: "#ff2d9b", description: "Beautiful and consistent outline icons", version: "0.468.0", docsUrl: "https://lucide.dev/icons/", npmPackage: "lucide", remotePrefix: "lucide", tier: 1, chunks: 4 },
      { name: "Tabler Icons", slug: "tabler", count: 6324, color: "#00c3ff", description: "Interface icons for product design", version: "3.24.0", docsUrl: "https://tabler.io/icons/icon/", npmPackage: "@tabler/icons", remotePrefix: "tabler", tier: 1, chunks: 13 },
      { name: "Phosphor", slug: "phosphor", count: 9198, color: "#f5ff00", description: "Flexible icons across weights and fills", version: "2.1.0", docsUrl: "https://phosphoricons.com/", npmPackage: "@phosphor-icons/core", remotePrefix: "ph", tier: 2, chunks: 19 },
      { name: "Material Design Icons", slug: "material", count: 14001, color: "#00ff88", description: "Community Material Design icon catalog", version: "7.4.47", docsUrl: "https://pictogrammers.com/library/mdi/icon/", npmPackage: "@mdi/js", remotePrefix: "mdi", tier: 2, chunks: 29 },
      { name: "Remix Icons", slug: "remix", count: 3244, color: "#bf00ff", description: "Neutral symbol system for products and interfaces", version: "4.6.0", docsUrl: "https://remixicon.com/icon/", npmPackage: "remixicon", remotePrefix: "ri", tier: 2, chunks: 7 },
      { name: "Iconoir", slug: "iconoir", count: 2020, color: "#ff6a00", description: "Icons crafted for modern interfaces", version: "7.10.0", docsUrl: "https://iconoir.com/", npmPackage: "iconoir", remotePrefix: "iconoir", tier: 2, chunks: 5 },
      { name: "Heroicons", slug: "heroicons", count: 1297, color: "#00ffd5", description: "Outline and solid icons from Tailwind Labs", version: "2.2.0", docsUrl: "https://heroicons.com/", npmPackage: "heroicons", remotePrefix: "heroicons", tier: 1, chunks: 3 },
      { name: "Bootstrap Icons", slug: "bootstrap", count: 2090, color: "#ff003c", description: "Official Bootstrap SVG icon library", version: "1.11.3", docsUrl: "https://icons.getbootstrap.com/icons/", npmPackage: "bootstrap-icons", remotePrefix: "bi", tier: 2, chunks: 5 },
      { name: "Feather", slug: "feather", count: 286, color: "#ff2d9b", description: "Simply beautiful interface icons", version: "4.29.2", docsUrl: "https://feathericons.com/?query=", npmPackage: "feather-icons", remotePrefix: "feather", tier: 2 },
      { name: "Mingcute", slug: "mingcute", count: 3352, color: "#00c3ff", description: "Clean icons for high quality product work", version: "2.97.0", docsUrl: "https://www.mingcute.com/", npmPackage: "mingcute_icon", remotePrefix: "mingcute", tier: 2, chunks: 7 },
      { name: "Solar Icons", slug: "solar", count: 7410, color: "#f5ff00", description: "A broad icon family with multiple expressive weights", version: "1.0.0", docsUrl: "https://www.figma.com/community/file/1166831539721848736", npmPackage: "solar-icon-set", remotePrefix: "solar", tier: 2, chunks: 15 },
      { name: "Octicons", slug: "octicons", count: 929, color: "#00ff88", description: "GitHub interface iconography", version: "19.13.0", docsUrl: "https://primer.style/foundations/icons/", npmPackage: "@primer/octicons", remotePrefix: "octicon", tier: 2, chunks: 2 },
      { name: "CSS.gg", slug: "cssgg", count: 705, color: "#bf00ff", description: "Minimal icons from the CSS.gg set", version: "2.1.1", docsUrl: "https://css.gg/", npmPackage: "css.gg", remotePrefix: "gg", tier: 2, chunks: 2 },
      { name: "Radix Icons", slug: "radix", count: 345, color: "#ff6a00", description: "Crisp icons by the Radix design system", version: "1.3.2", docsUrl: "https://www.radix-ui.com/icons", npmPackage: "@radix-ui/react-icons", remotePrefix: "radix-icons", tier: 2 },
      { name: "Ant Design Icons", slug: "antdesign", count: 1870, color: "#00ffd5", description: "Ant Design product iconography", version: "5.5.2", docsUrl: "https://ant.design/components/icon", npmPackage: "@ant-design/icons", remotePrefix: "ant-design", tier: 2, chunks: 4 },
      { name: "Fluent UI Icons", slug: "fluent", count: 20170, color: "#ff003c", description: "Microsoft Fluent icon system", version: "2.0.293", docsUrl: "https://github.com/microsoft/fluentui-system-icons", npmPackage: "@fluentui/svg-icons", remotePrefix: "fluent", tier: 3, chunks: 41 },
      { name: "Carbon Icons", slug: "carbon", count: 2644, color: "#ff2d9b", description: "IBM Carbon Design System icons", version: "11.57.0", docsUrl: "https://carbondesignsystem.com/elements/icons/library/", npmPackage: "@carbon/icons", remotePrefix: "carbon", tier: 3, chunks: 6 },
      { name: "Ionicons", slug: "ionicons", count: 2607, color: "#00c3ff", description: "Premium icons for Ionic apps and web interfaces", version: "7.4.0", docsUrl: "https://ionic.io/ionicons", npmPackage: "ionicons", remotePrefix: "ion", tier: 3, chunks: 6 },
      { name: "Eva Icons", slug: "eva", count: 490, color: "#f5ff00", description: "Interface icons by Akveo", version: "1.1.3", docsUrl: "https://akveo.github.io/eva-icons/", npmPackage: "eva-icons", remotePrefix: "eva", tier: 3, chunks: 1 },
      { name: "Boxicons", slug: "boxicons", count: 3389, color: "#00ff88", description: "High quality web icons for common product patterns", version: "2.1.4", docsUrl: "https://boxicons.com/", npmPackage: "boxicons", remotePrefix: "bx,bxs,bxl", tier: 3, chunks: 7 },
      { name: "Material Symbols", slug: "materialsymbols", count: 18547, color: "#64748b", description: "Google Material Symbols icon family", version: "current", docsUrl: "https://fonts.google.com/icons", npmPackage: "material-symbols", remotePrefix: "material-symbols", tier: 4, chunks: 38 },
      { name: "Material Symbols Light", slug: "materialsymbolslight", count: 15969, color: "#94a3b8", description: "Light weight Google Material Symbols collection", version: "current", docsUrl: "https://fonts.google.com/icons", npmPackage: "material-symbols", remotePrefix: "material-symbols-light", tier: 4, chunks: 32 },
      { name: "IconPark Outline", slug: "iconparkoutline", count: 2658, color: "#2563eb", description: "ByteDance IconPark outline symbol library", version: "1.4.2", docsUrl: "https://iconpark.oceanengine.com/official", npmPackage: "@icon-park/svg", remotePrefix: "icon-park-outline", tier: 4, chunks: 6 },
      { name: "IconPark Solid", slug: "iconparksolid", count: 1970, color: "#0f766e", description: "ByteDance IconPark solid icon variants", version: "1.4.2", docsUrl: "https://iconpark.oceanengine.com/official", npmPackage: "@icon-park/svg", remotePrefix: "icon-park-solid", tier: 4, chunks: 4 },
      { name: "Huge Icons", slug: "hugeicons", count: 5115, color: "#7c3aed", description: "Large modern icon family for product interfaces", version: "current", docsUrl: "https://hugeicons.com/icons", npmPackage: "hugeicons", remotePrefix: "hugeicons", tier: 4, chunks: 11 },
      { name: "Pixel Art Icons", slug: "pixelarticons", count: 1099, color: "#db2777", description: "Crisp pixel-style interface icons", version: "2.1.0", docsUrl: "https://pixelarticons.com/", npmPackage: "pixelarticons", remotePrefix: "pixelarticons", tier: 4 },
      { name: "Line MD", slug: "linemd", count: 1279, color: "#0891b2", description: "Animated and static material line icons", version: "3.0.5", docsUrl: "https://icon-sets.iconify.design/line-md/", npmPackage: "line-md", remotePrefix: "line-md", tier: 4, chunks: 3 },
      { name: "Simple Icons", slug: "simpleicons", count: 3714, color: "#111827", description: "Brand and product glyphs from Simple Icons", version: "16.18.0", docsUrl: "https://simpleicons.org/", npmPackage: "simple-icons", remotePrefix: "simple-icons", tier: 4, chunks: 8 }
    ]
  };

  const DB_NAME = "IconStashDB";
  const DB_VERSION = 1;
  const STORE_NAME = "libraries";
  // A cached library used to be served forever, so an upstream library update
  // never reached returning visitors. Entries now expire; the timestamp lives
  // under a separate key so refreshing it never re-serialises the icon array.
  const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
  const CACHE_STAMP_PREFIX = "cached-at:";

  let dbPromise = null;
  function openDatabase() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = (event) => resolve(event.target.result);
      request.onerror = (event) => {
        dbPromise = null;
        reject(event.target.error);
      };
    });
    return dbPromise;
  }

  function idbGet(store, key) {
    return new Promise((resolve) => {
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => resolve(null);
    });
  }

  async function getCachedLibrary(slug) {
    try {
      const db = await openDatabase();
      const transaction = db.transaction(STORE_NAME, "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const [icons, stamp] = await Promise.all([
        idbGet(store, slug),
        idbGet(store, CACHE_STAMP_PREFIX + slug)
      ]);

      if (!Array.isArray(icons) || !icons.length) return null;

      const savedAt = Number(stamp) || 0;
      if (savedAt && Date.now() - savedAt > CACHE_TTL_MS) return null;

      // Entries written before this change have no timestamp. Start their clock
      // now so they expire eventually instead of living forever.
      if (!savedAt) stampLibrary(slug);

      return icons;
    } catch (err) {
      console.warn("IndexedDB read error:", err);
      return null;
    }
  }

  function stampLibrary(slug) {
    openDatabase().then((db) => {
      const transaction = db.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).put(Date.now(), CACHE_STAMP_PREFIX + slug);
    }).catch(() => {});
  }

  async function cacheLibrary(slug, icons) {
    try {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        store.put(icons, slug);
        store.put(Date.now(), CACHE_STAMP_PREFIX + slug);
        transaction.oncomplete = () => resolve();
        transaction.onerror = (event) => reject(event.target.error);
      });
    } catch (err) {
      console.warn("IndexedDB write error:", err);
    }
  }

  const state = {
    icons: new Map(),
    libraries: [],
    loadedLibraries: new Set(),
    loadingLibraries: new Map(),
    foregroundLibraryRequests: new Set(),
    failedLibraries: new Map(),
    selectedLibraries: new Set(),
    librariesExpanded: false,
    selectedIcons: new Set(),
    filteredIcons: [],
    activeStyle: "all",
    activeCategory: "",
    searchQuery: "",
    sort: "relevance",
    previewSize: 24,
    density: "compact",
    selectMode: false,
    compareMode: false,
    focusedIndex: 0,
    currentIconId: "",
    lastFailedSlug: "",
    containerWidth: 0,
    containerHeight: 0,
    lastCalcWidth: 0,
    lastCalcDensity: null,
    lastCalcCols: 0,
    lastStartRow: -1,
    lastEndRow: -1,
    lastRenderedLength: -1,
    route: "#/",
    visibleLimit: 160,
    batchSize: 160,
    renderedCount: 0,
    inlineAdRendered: false,
    gridRenderMode: "",
    searchGroupRows: null,
    searchGroupOffsets: null,
    groupLayoutKey: "",
    prerender: {
      manifest: null,
      active: false,
      mode: "",
      libraryIndex: 0,
      chunkIndex: -1,
      slug: "",
      loading: false,
      initialDomUsed: false,
      prefetchStarted: false,
      chunkCache: new Map()
    },
    mobileChunkBuffers: new Map(),
    backgroundSyncStarted: false,
    collectedIconIds: new Set(),
    customColor: "",
    customStrokeWidth: "0.7",
    custom: {
      gradient: { on: false, projection: "linear", angle: 90, cx: 50, cy: 50, r: 75, stops: [{ c: "#C1DD2D", p: 0 }, { c: "#2563eb", p: 100 }] },
      effects: { flipH: false, flipV: false, rotation: 0, blur: 0, shadowOn: false, shadowOpacity: 40, shadowBlur: 2, shadowX: 0, shadowY: 5, noise: 0, texture: "none", textureOpacity: 30, roundness: "round" },
      motion: { on: false, type: "draw", duration: 2, loop: true, easing: "inout" }
    },
    rowHeight: 88,
    cardMin: 80,
    cols: 8,
    detail: {
      color: "#2563eb",
      strokeWidth: 0.7,
      size: 128,
      bg: "dark",
      bgManual: false,
      format: "svg",
      pngSize: 256,
      qaDownload: 256
    }
  };
  const metaCache = new Map();
  const metaLoadTasks = new Map();

  const els = {};
  let searchTimer = 0;
  let scrollRaf = 0;
  let searchIndexTimer = 0;
  let backgroundFilterTimer = 0;
  let homeRenderTimer = 0;
  let categoryRenderTimer = 0;
  let mobileChunkRenderTimer = 0;
  let detailMetaLoadingId = "";
  let lazyLibraryLoad = null;
  const REQUEST_TIMEOUT_MS = 30000;
  const BACKGROUND_LIBRARY_TIMEOUT_MS = 25000;
  const FOREGROUND_LIBRARY_TIMEOUT_MS = 45000;
  const BACKGROUND_PRELOAD_CONCURRENCY = 6;
  const MOBILE_BACKGROUND_PRELOAD_CONCURRENCY = 4;
  const MOBILE_BACKGROUND_PRELOAD_DELAY_MS = 20;
  const MOBILE_GRID_BATCH_SIZE = 480;
  const MOBILE_SCROLL_PREFETCH_PX = 5200;
  const MOBILE_PRERENDER_PREFETCH_AHEAD = 8;
  const MOBILE_INITIAL_PRERENDER_LIBS = 12;
  const MOBILE_LIBRARY_CHUNK_SIZE = 500;
  const MOBILE_CHUNK_FETCH_ATTEMPTS = 2;
  const MOBILE_CHUNK_RETRY_DELAY_MS = 250;
  const isMobile = window.innerWidth < 768 || /Android|iPhone|iPad/i.test(navigator.userAgent);

  function gridBatchSize() {
    return isMobile ? MOBILE_GRID_BATCH_SIZE : state.batchSize;
  }

  function scrollPrefetchDistance() {
    return isMobile ? MOBILE_SCROLL_PREFETCH_PX : 1800;
  }

  function registerChunkCacheWorker() {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
    navigator.serviceWorker.register("sw.js", { scope: "./" }).catch((error) => {
      console.warn("IconStash chunk cache unavailable:", error);
    });
  }

  function $(id) {
    return document.getElementById(id);
  }

  function ensureCustomizePreviewSection() {
    if ($("customize-section")) return;
    const sortSection = $("sort-select")?.closest(".filter-section");
    if (!sortSection) return;
    sortSection.insertAdjacentHTML("afterend", `
          <section class="filter-section expandable" id="customize-section">
            <button class="filter-header category-toggle" id="customize-toggle" aria-expanded="false">
              <h2>Customize Preview</h2>
              <svg class="chevron" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>
            </button>
            <div class="category-list customize-preview-controls" id="customize-content">
              <div class="customize-field">
                <div>Fill Color</div>
                <div class="customize-color-row">
                  <input type="text" id="cust-color-hex" class="mini-search" placeholder="#ffffff" value="#ffffff" />
                  <button type="button" id="cust-color-btn" class="color-wheel-btn" aria-label="Choose fill color"></button>
                  <input type="color" id="cust-color-wheel" class="hidden-color-input" value="#ffffff" tabindex="-1">
                </div>
              </div>
              <div class="customize-field">
                <div class="customize-stroke-row">
                  <span>Stroke Width</span>
                  <span id="cust-stroke-label">0.7px</span>
                </div>
                <input type="range" id="cust-stroke-slider" class="neon-slider" min="0.1" max="3" step="0.1" value="0.7">
              </div>
              <button id="cust-reset-btn" class="outlined-neon-btn custom-preview-reset">Reset</button>
            </div>
          </section>`);
  }

  function cacheElements() {
    Object.assign(els, {
      html: document.documentElement,
      header: $("main-header"),
      sidebar: $("left-sidebar"),
      sidebarToggle: $("sidebar-toggle"),
      sidebarCollapse: $("sidebar-collapse"),
      logo: $("logo-btn"),
      search: $("main-search"),
      searchShell: $("search-shell"),
      searchClear: $("search-clear"),
      autocomplete: $("search-autocomplete"),
      resultCount: $("result-count"),
      libList: $("lib-list-container"),
      libSearch: $("lib-search"),
      selectedLibsCount: $("selected-libs-count"),
      categoryList: $("category-list-container"),
      categoryToggle: $("category-toggle"),
      styleToggle: $("style-toggle"),
      stylePills: $("style-pills-container"),
      sortSelect: $("sort-select"),
      previewSlider: $("preview-size-slider"),
      previewLabel: $("preview-size-label"),
      clearFilters: $("clear-filters-btn"),
      home: $("homepage-view"),
      gridView: $("grid-view"),
      privacyView: $("privacy-view"),
      termsView: $("terms-view"),
      seoHeader: $("seo-header"),
      seoTitle: $("seo-title"),
      seoDescription: $("seo-description"),
      homeCategories: $("home-categories"),
      featuredLibraries: $("featured-libraries"),
      trendingIcons: $("trending-icons"),
      browseAll: $("browse-all-btn"),
      indexedStat: $("indexed-stat"),
      gridStatus: $("grid-status"),
      loadStatus: $("load-status"),
      gridContainer: $("virtual-grid-container"),
      gridSpacer: $("virtual-grid-spacer"),
      iconGrid: $("icon-grid"),
      loadingMore: $("loading-more"),
      noResults: $("no-results"),
      noResultsText: $("no-results-text"),
      suggestionChips: $("suggestion-chips"),
      libraryError: $("library-error-card"),
      libraryErrorText: $("library-error-text"),
      libraryRetry: $("library-retry-btn"),
      detailPanel: $("detail-panel"),
      advanceToggle: $("dp-advance-toggle"),
      advancePanel: $("advance-panel"),
      advanceClose: $("advance-close"),
      dpClose: $("dp-close"),
      dpTitle: $("dp-title"),
      dpLibraryName: $("dp-library-name"),
      dpPreview: $("dp-preview-box"),
      dpSizeSlider: $("dp-size-slider"),
      dpSizeVal: $("dp-size-val"),
      dpExactSize: $("dp-exact-size"),
      dpStrokeSlider: $("dp-stroke-slider"),
      dpStrokeVal: $("dp-stroke-val"),
      dpColorInput: $("dp-color-input"),
      dpQuickActions: $("dp-quick-actions"),
      qaCopySplit: $("qa-copy-split"),
      qaCopyBtn: $("qa-copy-btn"),
      qaCopyLabel: $("qa-copy-label"),
      qaCopyCaret: $("qa-copy-caret"),
      qaCopyMenu: $("qa-copy-menu"),
      qaDownloadBtn: $("qa-download-btn"),
      qaDownloadLabel: $("qa-download-label"),
      qaDownloadCaret: $("qa-download-caret"),
      qaDownloadMenu: $("qa-download-menu"),
      dpMatches: $("dp-matches"),
      dpCodePreview: $("dp-code-preview"),
      dpCopyCode: $("dp-copy-code"),
      dpInstallCode: $("dp-install-code"),
      dpImportCode: $("dp-import-code"),
      dpDocsLink: $("dp-docs-link"),
      dpLibBadge: $("dp-lib-badge"),
      dpTags: $("dp-tags"),
      dpIconId: $("dp-icon-id"),
      dpShare: $("dp-share"),
      dpCompare: $("dp-compare"),
      dpFavorite: $("dp-favorite"),
      dpDownloadSvg: $("dp-dl-svg"),
      dpDownloadPng: $("dp-dl-png"),
      dpDownloadZip: $("dp-dl-zip"),
      themeToggle: $("theme-toggle"),
      collectionsToggle: $("collections-toggle"),
      collectionBadge: $("collection-badge"),
      collectionsList: $("collections-list"),
      collectionNameInput: $("collection-name-input"),
      collectionCreate: $("collection-create-btn"),
      compareToggle: $("compare-toggle"),
      compareTitle: $("compare-title"),
      compareGrid: $("compare-grid"),
      compareDownload: $("compare-download"),
      shortcutsModal: $("shortcuts-modal"),
      selectMode: $("select-mode-btn"),
      bulkBar: $("bulk-action-bar"),
      bulkNum: $("bulk-num"),
      bulkDownload: $("bulk-download"),
      bulkCollect: $("bulk-collect"),
      bulkClear: $("bulk-clear"),
      bulkColor: $("bulk-color"),
      bulkFormatBtn: $("bulk-format-btn"),
      bulkFormatPopover: $("bulk-format-popover"),
      bulkFormatReset: $("bulk-format-reset"),
      bulkFormatPreset: $("bulk-format-preset"),
      bulkFormatCustomGrid: $("bulk-format-custom-grid"),
      bulkNormSize: $("bulk-norm-size"),
      bulkNormStroke: $("bulk-norm-stroke"),
      bulkNormCap: $("bulk-norm-cap"),
      bulkNormColorWrap: $("bulk-norm-color-wrap"),
      bulkNormCurrentColor: $("bulk-norm-currentcolor"),
      bulkFormatNote: $("bulk-format-note"),
      sitemap: $("sitemap-download"),
      custColorHex: $("cust-color-hex"),
      custColorBtn: $("cust-color-btn"),
      custColorWheel: $("cust-color-wheel"),
      custStrokeLabel: $("cust-stroke-label"),
      custStrokeSlider: $("cust-stroke-slider"),
      custResetBtn: $("cust-reset-btn")
    });
  }

  function request(url, options = {}) {
    const { timeoutMs = REQUEST_TIMEOUT_MS, signal, ...fetchOptions } = options;
    if (!timeoutMs && !signal) return fetch(url, fetchOptions);

    const controller = new AbortController();
    let timedOut = false;
    const abort = () => controller.abort();
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener("abort", abort, { once: true });
    }
    const timer = timeoutMs ? setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs) : 0;

    return fetch(url, { ...fetchOptions, signal: controller.signal }).catch((error) => {
      if (timedOut) throw new Error(`Request timed out after ${timeoutMs}ms: ${url}`);
      throw error;
    }).finally(() => {
      if (timer) clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", abort);
    });
  }

  async function loadIndex() {
    try {
      if (window.__INDEX_DATA__) {
        const data = window.__INDEX_DATA__;
        const index = Array.isArray(data) ? { libraries: data } : data;
        state.libraries = (index.libraries || []).map((lib) => ({ ...lib, loaded: false }));
        if (els.indexedStat) els.indexedStat.dataset.target = String(index.actualIndexed || state.libraries.reduce((total, lib) => total + (lib.count || 0), 0));
        return;
      }
      const response = await request("data/index.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const index = Array.isArray(data) ? { libraries: data } : data;
      state.libraries = (index.libraries || []).map((lib) => ({ ...lib, loaded: false }));
      if (els.indexedStat) els.indexedStat.dataset.target = String(index.actualIndexed || state.libraries.reduce((total, lib) => total + (lib.count || 0), 0));
    } catch (error) {
      state.libraries = INDEX_FALLBACK.libraries.map((lib) => ({ ...lib, loaded: false }));
      if (els.indexedStat) els.indexedStat.dataset.target = String(INDEX_FALLBACK.actualIndexed);
      ui().toast("Using built-in library index fallback", "warning");
    }
  }

  function ui() {
    return window.IconStashUI;
  }

  function iconTools() {
    return window.IconStashIcons;
  }

  function libraryBySlug(slug) {
    return state.libraries.find((lib) => lib.slug === slug);
  }

  function totalLibraryCount() {
    return state.libraries.reduce((total, lib) => total + Number(lib.count || 0), 0);
  }

  function libraryIconSvg(slug) {
    const paths = {
      lucide: '<path d="M12 3 4.5 7.3v8.8L12 21l7.5-4.9V7.3L12 3Z"></path><path d="M8.5 9.5h7M8.5 14.5h7"></path>',
      tabler: '<path d="M4 5h16v14H4z"></path><path d="M8 5v14M16 5v14M4 11h16"></path>',
      phosphor: '<path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M8.6 15.5A6.5 6.5 0 1 1 15.4 15.5c-.9.6-1.4 1.4-1.4 2.5h-4c0-1.1-.5-1.9-1.4-2.5Z"></path>',
      material: '<path d="M12 3a9 9 0 1 0 0 18h1.2a1.8 1.8 0 0 0 1.2-3.1 1.2 1.2 0 0 1 .8-2.1H17a4 4 0 0 0 4-4C21 6.9 17 3 12 3Z"></path><path d="M7.5 10.5h.01M9.5 7.5h.01M13.5 7.5h.01M16.5 10.5h.01"></path>',
      remix: '<path d="M5 5h9a5 5 0 0 1 0 10h-1l4 4h-5l-4-4H5V5Z"></path><path d="M9 9h5a1 1 0 0 1 0 2H9V9Z"></path>',
      iconoir: '<path d="M4 12a8 8 0 0 1 8-8h8v8a8 8 0 0 1-8 8H4v-8Z"></path><path d="M8 12a4 4 0 0 1 4-4h4v4a4 4 0 0 1-4 4H8v-4Z"></path>',
      heroicons: '<path d="M12 3 5 6v6c0 4.3 2.8 7.5 7 9 4.2-1.5 7-4.7 7-9V6l-7-3Z"></path><path d="m9 12 2 2 4-5"></path>',
      bootstrap: '<path d="M8 4h6.5a4 4 0 0 1 1 7.9A4.2 4.2 0 0 1 14 20H8V4Z"></path><path d="M11 7.5h3a1.7 1.7 0 0 1 0 3.5h-3zM11 13h3.4a1.8 1.8 0 0 1 0 3.6H11z"></path>',
      feather: '<path d="M20 4c-7 1-12 5.5-14 14l-2 2 2-2c8.5-2 13-7 14-14Z"></path><path d="M7 17 14 10"></path>',
      mingcute: '<path d="M4 6h16v12H4z"></path><path d="M8 10h8M8 14h5"></path>',
      solar: '<path d="M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M18.4 5.6l1.4-1.4M4.2 19.8l1.4-1.4"></path><circle cx="12" cy="12" r="4"></circle>',
      octicons: '<path d="M12 3a9 9 0 0 0-3 17c.5.1.7-.2.7-.5v-2c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.1 3.1.8.1-.7.4-1.1.7-1.4-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1.1-2.7-.1-.3-.5-1.3.1-2.7 0 0 .9-.3 2.8 1a9.6 9.6 0 0 1 5.2 0c1.9-1.3 2.8-1 2.8-1 .6 1.4.2 2.4.1 2.7.7.7 1.1 1.6 1.1 2.7 0 3.8-2.3 4.7-4.5 4.9.4.3.8 1 .8 2v2.7c0 .3.2.6.8.5A9 9 0 0 0 12 3Z"></path>',
      cssgg: '<path d="M6 5h12l-1 12-5 2-5-2L6 5Z"></path><path d="M9 9h6M9.5 13h5l-.3 2.2-2.2.8-2.2-.8"></path>',
      radix: '<path d="M12 4a4 4 0 1 1 0 8H8V8a4 4 0 0 1 4-4Z"></path><path d="M8 12h4a4 4 0 1 1-4 4v-4Z"></path>',
      antdesign: '<path d="m12 3 9 16h-4l-1.5-3h-7L7 19H3l9-16Z"></path><path d="m10 12h4l-2-4-2 4Z"></path>',
      fluent: '<path d="M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v5H4zM13 14h7v5h-7z"></path>',
      carbon: '<path d="M5 5h14v14H5z"></path><path d="M9 5v14M15 5v14M5 9h14M5 15h14"></path>',
      ionicons: '<circle cx="12" cy="12" r="8"></circle><path d="M18 5.5 20 3M12 8v4l3 2"></path>',
      eva: '<path d="M12 4 4 9l8 11 8-11-8-5Z"></path><path d="M4 9h16M9 9l3 11 3-11"></path>',
      boxicons: '<path d="M5 7 12 3l7 4v10l-7 4-7-4V7Z"></path><path d="m5 7 7 4 7-4M12 11v10"></path>',
      materialsymbols: '<path d="M5 5h14v14H5z"></path><path d="M9 9h6M9 12h6M9 15h4"></path>',
      materialsymbolslight: '<path d="M5 5h14v14H5z"></path><path d="M8 8h8M8 12h8M8 16h5"></path>',
      iconparkoutline: '<path d="M4 7 12 3l8 4v10l-8 4-8-4V7Z"></path><path d="m8 9 4 2 4-2M8 15l4-2 4 2"></path>',
      iconparksolid: '<path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z"></path><path d="M8 9.5 12 12l4-2.5M8 14.5 12 17l4-2.5"></path>',
      hugeicons: '<path d="M5 4v16M19 4v16M5 12h14"></path><path d="M9 8v8M15 8v8"></path>',
      pixelarticons: '<path d="M6 6h12v12H6z"></path><path d="M9 9h2v2H9zM13 9h2v2h-2zM9 13h6v2H9z"></path>',
      linemd: '<path d="M4 7h10a4 4 0 0 1 0 8H8"></path><path d="m8 11-4 4 4 4"></path><path d="M16 7h4M17 11h3M16 15h4"></path>',
      simpleicons: '<circle cx="12" cy="12" r="8"></circle><path d="M8 12h8M12 8v8"></path>',
      default: '<path d="M4 5h16v14H4z"></path><path d="M8 9h8M8 13h8"></path>'
    };
    return `<svg class="lib-icon" viewBox="0 0 24 24" aria-hidden="true">${paths[slug] || paths.default}</svg>`;
  }

  function renderSidebarLibraries() {
    const filter = (els.libSearch.value || "").toLowerCase();
    
    // Check if we can perform in-place DOM updates to prevent scroll resetting & flickering!
    if (!filter) {
      const listContainer = els.libList.querySelector(".lib-collapse-list");
      const allIconsRow = els.libList.querySelector(".all-icons-row");
      if (listContainer && allIconsRow) {
        const isAllIconsActive = state.selectedLibraries.size === 0 && !state.activeCategory;
        allIconsRow.classList.toggle("active", isAllIconsActive);
        
        state.libraries.forEach(lib => {
          const row = listContainer.querySelector(`[data-slug="${lib.slug}"]`);
          if (row) {
            const active = state.selectedLibraries.has(lib.slug);
            const loading = state.loadingLibraries.has(lib.slug);
            const failed = state.failedLibraries.has(lib.slug);
            
            row.classList.toggle("active", active);
            row.classList.toggle("loading", loading);
            
            const check = row.querySelector(".lib-check");
            if (check) check.checked = active;
            
            const countEl = row.querySelector(".lib-count");
            if (countEl) {
              if (loading) {
                if (!countEl.querySelector(".lib-loading-spinner")) {
                  countEl.innerHTML = `<svg class="lib-loading-spinner" viewBox="0 0 24 24" width="12" height="12"><circle class="spinner-path" cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"></circle></svg>`;
                }
              } else if (failed) {
                countEl.textContent = "retry";
              } else {
                countEl.textContent = Number(lib.count || 0).toLocaleString("en-US");
              }
            }
          }
        });
        
        const toggle = els.libList.querySelector(".lib-toggle");
        const libCard = $("lib-card-section");
        if (libCard) {
          libCard.classList.toggle("open", state.librariesExpanded);
        }
        if (toggle) {
          toggle.setAttribute("aria-expanded", state.librariesExpanded);
        }
        
        updateFilterCounters();
        return;
      }
    }

    const allRow = !filter ? `<a class="lib-row all-icons-row ${state.selectedLibraries.size === 0 && !state.activeCategory ? "active" : ""}" href="#/search" data-all-icons="true">
      <span class="lib-badge">${libraryIconSvg("default")}</span>
      <span class="lib-name">All Icons</span>
      <span class="lib-count">${totalLibraryCount().toLocaleString("en-US")}</span>
    </a>` : "";
    const libRows = state.libraries
      .filter((lib) => !filter || `${lib.name} ${lib.slug}`.toLowerCase().includes(filter))
      .map((lib, index) => {
        const active = state.selectedLibraries.has(lib.slug);
        const loading = state.loadingLibraries.has(lib.slug);
        const failed = state.failedLibraries.has(lib.slug);
        
        let countDisplay = Number(lib.count || 0).toLocaleString("en-US");
        if (loading) {
          countDisplay = `<svg class="lib-loading-spinner" viewBox="0 0 24 24" width="12" height="12"><circle class="spinner-path" cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"></circle></svg>`;
        } else if (failed) {
          countDisplay = "retry";
        }
        
        return `<label class="lib-row ${active ? "active" : ""} ${loading ? "loading" : ""}" data-slug="${lib.slug}" style="animation-delay:${Math.min(index * 30, 1000)}ms">
          <span class="lib-badge">${libraryIconSvg(lib.slug)}</span>
          <span class="lib-name">${escapeHtml(lib.name)}</span>
          <span class="lib-count">${countDisplay}</span>
          <input class="lib-check" type="checkbox" value="${lib.slug}" ${active ? "checked" : ""}>
        </label>`;
      }).join("");

    if (filter) {
      els.libList.innerHTML = libRows;
    } else {
      const isExpanded = state.librariesExpanded;
      const toggleHtml = `
        <div class="sidebar-card ${isExpanded ? "open" : ""}" id="lib-card-section" style="margin-top: 10px;">
          <button class="filter-header lib-toggle" id="lib-toggle" aria-expanded="${isExpanded}">
            <h2>Libraries List</h2>
            <svg class="chevron" viewBox="0 0 24 24" style="width: 13px; height: 13px; transition: transform 200ms ease; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;"><path d="m6 9 6 6 6-6"/></svg>
          </button>
          <div class="card-content lib-collapse-list" id="lib-collapse-list">
            ${libRows}
          </div>
        </div>
      `;
      els.libList.innerHTML = `
        ${allRow}
        ${toggleHtml}
      `;
    }
    updateFilterCounters();
  }

  function libraryListExpandedHeight() {
    return "280px";
  }

  function isAllIconsGroupedMode() {
    return state.selectedLibraries.size === 0 &&
      !state.searchQuery &&
      !state.activeCategory &&
      (!state.activeStyle || state.activeStyle === "all");
  }

  function isGroupedSearchMode() {
    return (!state.sort || state.sort === "relevance") && state.filteredIcons.length > 0;
  }

  function groupSearchResultsByLibrary() {
    if (!isGroupedSearchMode()) {
      state.searchGroupRows = null;
      return;
    }
    if (state.filteredIcons.length >= 2) {
      const buckets = new Map();
      for (const icon of state.filteredIcons) {
        let bucket = buckets.get(icon.librarySlug);
        if (!bucket) {
          bucket = [];
          buckets.set(icon.librarySlug, bucket);
        }
        bucket.push(icon);
      }
      const grouped = [];
      for (const lib of state.libraries) {
        const bucket = buckets.get(lib.slug);
        if (bucket) {
          grouped.push(...bucket);
          buckets.delete(lib.slug);
        }
      }
      for (const bucket of buckets.values()) grouped.push(...bucket);
      state.filteredIcons = grouped;
    }
    state.searchGroupRows = null;
    state.groupLayoutKey = "";
  }

  function buildGroupedSearchLayout() {
    const key = `${state.cols}x${state.rowHeight}`;
    if (state.searchGroupRows && state.groupLayoutKey === key) return;
    const cols = Math.max(1, state.cols || 8);
    const icons = state.filteredIcons;
    const rows = [];
    const offsets = [0];
    let index = 0;
    while (index < icons.length) {
      const slug = icons[index].librarySlug;
      let end = index;
      while (end < icons.length && icons[end].librarySlug === slug) end += 1;
      const count = end - index;
      rows.push({ type: "header", slug, start: index, count });
      offsets.push(offsets[offsets.length - 1] + state.rowHeight);
      let emitted = 0;
      while (emitted < count) {
        const take = Math.min(cols, count - emitted);
        rows.push({ type: "cards", start: index + emitted, count: take });
        offsets.push(offsets[offsets.length - 1] + state.rowHeight);
        emitted += take;
      }
      index = end;
    }
    state.searchGroupRows = rows;
    state.searchGroupOffsets = offsets;
    state.groupLayoutKey = key;
  }

  function groupedRowAtOffset(offset) {
    const offsets = state.searchGroupOffsets;
    let lo = 0;
    let hi = state.searchGroupRows.length - 1;
    let found = 0;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (offsets[mid] <= offset) {
        found = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return found;
  }

  function groupedRowTopForIcon(iconIndex) {
    const rows = state.searchGroupRows;
    if (!rows) return null;
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      if (row.type === "cards" && iconIndex >= row.start && iconIndex < row.start + row.count) {
        return state.searchGroupOffsets[i];
      }
    }
    return null;
  }

  function sortAllIconsByLibrary() {
    const order = new Map(state.libraries.map((lib, index) => [lib.slug, index]));
    state.filteredIcons.sort((a, b) => {
      const libDelta = (order.get(a.librarySlug) ?? 9999) - (order.get(b.librarySlug) ?? 9999);
      if (libDelta) return libDelta;
      return a.name.localeCompare(b.name);
    });
  }

  function renderCategories() {
    const counts = new Map();
    for (const icon of state.icons.values()) {
      counts.set(icon.category, (counts.get(icon.category) || 0) + 1);
    }
    els.categoryList.innerHTML = CATEGORY_META.map(([name, , , color]) => {
      const active = state.activeCategory === name;
      return `<button class="category-item ${active ? "active" : ""}" data-category="${escapeHtml(name)}">
        <span class="category-dot" style="background:${color};color:${color}"></span>
        <span>${escapeHtml(name)}</span>
        <span class="category-count">${Number(counts.get(name) || 0).toLocaleString("en-US")}</span>
      </button>`;
    }).join("");
  }

  function scheduleCategoriesRender() {
    clearTimeout(categoryRenderTimer);
    categoryRenderTimer = setTimeout(() => {
      categoryRenderTimer = 0;
      renderCategories();
    }, 180);
  }

  function renderHome() {
    // Skip re-rendering if content is already pre-rendered and we have no new data
    const isPrerendered = document.documentElement.hasAttribute("data-prerendered");
    const hasIcons = state.icons.size > 0;
    if (isPrerendered && !hasIcons) return;
    els.homeCategories.innerHTML = CATEGORY_META.map(([name, sub, path, color], index) => `
      <article class="category-card" data-home-category="${escapeHtml(name)}" style="background:linear-gradient(135deg, ${color}18, transparent 60%), var(--glass-2);animation-delay:${index * 35}ms">
        <svg viewBox="0 0 24 24" style="color:${color}"><path d="${path}"></path></svg>
        <h3>${escapeHtml(name)}</h3>
        <p>${escapeHtml(sub)}</p>
      </article>
    `).join("");
    els.featuredLibraries.innerHTML = state.libraries.slice(0, 8).map((lib, index) => `
      <article class="lib-card" data-home-library="${lib.slug}" style="animation-delay:${index * 35}ms">
        <span class="lib-card-mark">${libraryIconSvg(lib.slug)}</span>
        <h3>${escapeHtml(lib.name)}</h3>
        <p>${Number(lib.count || 0).toLocaleString("en-US")} icons - ${escapeHtml(lib.description || "")}</p>
      </article>
    `).join("");
    const trending = Array.from(state.icons.values()).sort((a, b) => a.name.localeCompare(b.name)).slice(0, 24);
    if (trending.length) {
      els.trendingIcons.innerHTML = trending.map((icon) => `
        <button class="trend-card" data-icon-id="${icon.id}">
          ${iconTools().renderSVG(icon)}
          <span>${escapeHtml(icon.name)}</span>
        </button>
      `).join("");
      renderMarquee(trending);
    }
  }

  function renderMarquee(source) {
    const icons = source.length ? source.slice(0, 20) : Array.from(state.icons.values()).slice(0, 20);
    const row = icons.concat(icons).map((icon) => `<span class="mq-icon">${iconTools().renderSVG(icon)}</span>`).join("");
    const m1 = $("marquee-1");
    const m2 = $("marquee-2");
    if (m1) m1.innerHTML = row;
    if (m2) m2.innerHTML = icons.slice().reverse().concat(icons).map((icon) => `<span class="mq-icon">${iconTools().renderSVG(icon)}</span>`).join("");
  }

  async function loadPrerenderManifest() {
    try {
      if (window.__PRERENDER_MANIFEST__) {
        state.prerender.manifest = window.__PRERENDER_MANIFEST__;
        scheduleInitialPrerenderPrefetch();
        return;
      }
      const response = await request("data/prerender/manifest.json");
      if (!response.ok) return;
      state.prerender.manifest = await response.json();
      scheduleInitialPrerenderPrefetch();
    } catch (_error) {
      state.prerender.manifest = null;
    }
  }

  function scheduleIdleTask(callback, timeout = 1200) {
    if ("requestIdleCallback" in window) {
      requestIdleCallback(callback, { timeout });
    } else {
      setTimeout(callback, 0);
    }
  }

  function prefetchPrerenderChunk(slug, chunkIndex) {
    const manifest = state.prerender.manifest;
    if (!manifest?.libraries?.length) return Promise.resolve("");
    const lib = prerenderLibraryBySlug(slug);
    if (!lib || chunkIndex < 0 || chunkIndex >= lib.chunks) return Promise.resolve("");
    const key = `${slug}_${chunkIndex}`;
    const cached = state.prerender.chunkCache.get(key);
    if (cached) return Promise.resolve(cached);

    const inline = inlinePrerenderChunk(slug, chunkIndex);
    if (inline) {
      state.prerender.chunkCache.set(key, inline);
      return Promise.resolve(inline);
    }

    const task = (async () => {
      try {
        const response = await request("data/prerender/libraries/" + encodeURIComponent(slug) + "/chunk-" + chunkIndex + ".html");
        if (response.ok) {
          const text = await response.text();
          state.prerender.chunkCache.set(key, text);
          return text;
        }
      } catch (_) {}
      state.prerender.chunkCache.delete(key);
      return "";
    })();
    state.prerender.chunkCache.set(key, task);
    return task;
  }

  function runPrerenderPrefetchQueue(jobs, options = {}) {
    const seen = new Set();
    const queue = jobs.filter(([slug, chunkIndex]) => {
      const key = `${slug}_${chunkIndex}`;
      if (seen.has(key) || state.prerender.chunkCache.has(key)) return false;
      seen.add(key);
      return true;
    });
    const pump = () => {
      const job = queue.shift();
      if (!job) return;
      prefetchPrerenderChunk(job[0], job[1]).finally(() => {
        if (!queue.length) return;
        if (options.eager) setTimeout(pump, 0);
        else scheduleIdleTask(pump, options.timeout || 1200);
      });
    };
    const concurrency = Math.max(1, Math.min(Number(options.concurrency || 1), queue.length || 1));
    for (let index = 0; index < concurrency; index += 1) {
      if (options.eager) setTimeout(pump, 0);
      else scheduleIdleTask(pump, options.timeout || 1200);
    }
  }

  function scheduleInitialPrerenderPrefetch() {
    const manifest = state.prerender.manifest;
    if (!manifest?.libraries?.length || state.prerender.prefetchStarted) return;
    state.prerender.prefetchStarted = true;

    const jobs = [];
    const firstLib = manifest.libraries[0];
    if (firstLib) {
      jobs.push([firstLib.slug, 0]);
      const firstLibWarmCount = Math.min(firstLib.chunks, isMobile ? MOBILE_PRERENDER_PREFETCH_AHEAD : 4);
      for (let chunkIndex = 1; chunkIndex < firstLibWarmCount; chunkIndex += 1) {
        jobs.push([firstLib.slug, chunkIndex]);
      }
    }
    manifest.libraries.slice(1, isMobile ? MOBILE_INITIAL_PRERENDER_LIBS : 8).forEach((lib) => {
      jobs.push([lib.slug, 0]);
    });
    runPrerenderPrefetchQueue(jobs, { timeout: isMobile ? 500 : 1800, concurrency: isMobile ? 2 : 1 });
  }

  function prerenderLibraryBySlug(slug) {
    return state.prerender.manifest?.libraries?.find((lib) => lib.slug === slug) || null;
  }

  function shouldUsePrerenderBrowse() {
    if (state.selectedLibraries.size === 1) {
      const slug = Array.from(state.selectedLibraries)[0];
      if (state.loadedLibraries.has(slug)) return false;
    }
    return Boolean(state.prerender.manifest) &&
      !state.searchQuery &&
      !state.activeCategory &&
      (!state.activeStyle || state.activeStyle === "all") &&
      (!state.sort || state.sort === "relevance");
  }

  function resetPrerenderGrid() {
    state.prerender.initialDomUsed = true;
    if (!state.prerender.active) return;
    state.prerender.active = false;
    state.prerender.mode = "";
    state.prerender.slug = "";
    state.prerender.chunkIndex = -1;
    state.prerender.loading = false;
  }

  function setGridCountLabel(label, count) {
    const val = Number(count || 0);
    ui().animateNumber(els.resultCount, val);
    if (els.resultCount) {
      els.resultCount.classList.toggle("hidden", val === 0 || state.route === "#/" || state.route === "#");
    }
    if (state.searchQuery) {
      els.gridStatus.textContent = `Search results: ${val.toLocaleString("en-US")} icons`;
    } else {
      els.gridStatus.textContent = `All icons: ${val.toLocaleString("en-US")}`;
    }
    updateFilterCounters();
  }

  function inlinePrerenderChunk(slug, chunkIndex) {
    const firstSlug = state.prerender.manifest?.libraries?.[0]?.slug;
    if (chunkIndex !== 0 || slug !== firstSlug) return "";
    const template = $("prerender-all-initial");
    return template ? template.innerHTML.trim() : "";
  }

  async function showPrerenderedGrid(options = {}) {
    if (els.iconGrid) {
      els.iconGrid.style.position = "";
      els.iconGrid.style.top = "";
      els.iconGrid.style.left = "";
      els.iconGrid.style.right = "";
      els.iconGrid.style.transform = "";
    }
    if (els.gridSpacer) {
      els.gridSpacer.style.height = "0px";
    }

    const manifest = state.prerender.manifest;
    if (!manifest?.libraries?.length) return false;
    const mode = options.mode || "all";
    const lib = mode === "library" ? prerenderLibraryBySlug(options.slug) : manifest.libraries[0];
    if (!lib) return false;

    // Check if we can reuse the initial DOM prerender
    const isInitialDomPrerender = mode === "all" && !state.prerender.initialDomUsed && els.iconGrid.querySelector(".icon-card");
    let html = "";
    if (isInitialDomPrerender) {
      html = els.iconGrid.innerHTML;
    } else {
      html = await fetchPrerenderChunk(lib.slug, 0);
      if (!html) return false;
    }

    state.prerender.initialDomUsed = true;
    state.prerender.active = true;
    state.prerender.mode = mode;
    state.prerender.slug = lib.slug;
    state.prerender.libraryIndex = Math.max(0, manifest.libraries.findIndex((item) => item.slug === lib.slug));
    state.prerender.chunkIndex = 0;
    state.prerender.loading = false;
    state.filteredIcons = [];
    state.renderedCount = 0;
    state.inlineAdRendered = false;
    if (options.resetScroll) els.gridContainer.scrollTop = 0;

    if (!isInitialDomPrerender) {
      els.iconGrid.innerHTML = html;
    }

    els.loadingMore.classList.add("hidden");
    els.noResults.classList.add("hidden");
    const label = mode === "library" ? lib.name : "All icons";
    const count = mode === "library" ? lib.count : (manifest.totalCount || totalLibraryCount());
    setGridCountLabel(label, count);
    updateSeoForRoute();

    // Sync the favorites hearts to show active heart states instantly
    syncPrerenderFavoriteButtons();

    prefetchNextChunks(lib.slug, 0);

    checkViewportFill();

    return true;
  }

  async function appendNextPrerenderChunk() {
    const manifest = state.prerender.manifest;
    if (!state.prerender.active || state.prerender.loading || !manifest?.libraries?.length) return false;
    let libIndex = state.prerender.libraryIndex;
    let lib = manifest.libraries[libIndex];
    if (!lib) return false;
    let nextChunk = state.prerender.chunkIndex + 1;
    if (nextChunk >= lib.chunks) {
      if (state.prerender.mode === "library") return false;
      libIndex += 1;
      lib = manifest.libraries[libIndex];
      if (!lib) return false;
      nextChunk = 0;
    }
    state.prerender.loading = true;
    els.loadingMore.classList.remove("hidden");
    let success = false;
    try {
      const html = await fetchPrerenderChunk(lib.slug, nextChunk);
      if (html) {
        els.iconGrid.insertAdjacentHTML("beforeend", html);
        state.prerender.libraryIndex = libIndex;
        state.prerender.slug = lib.slug;
        state.prerender.chunkIndex = nextChunk;
        
        // Sync favorite states on the newly appended chunk nodes
        syncPrerenderFavoriteButtons();
        prefetchNextChunks(lib.slug, nextChunk);
        success = true;
      }
    } finally {
      state.prerender.loading = false;
      els.loadingMore.classList.add("hidden");
      if (success) {
        checkViewportFill();
      }
    }
    return success;
  }

  function updateCollectedIconIds() {
    const allCollections = window.IconStashCollections ? window.IconStashCollections.all() : [];
    state.collectedIconIds = new Set(allCollections.flatMap(col => col.icons));
  }

  function syncPrerenderFavoriteButtons() {
    updateCollectedIconIds();
    const collectedIds = state.collectedIconIds;
    const btns = els.iconGrid.querySelectorAll(".card-favorite-btn");
    btns.forEach(btn => {
      const id = btn.dataset.favoriteId;
      const isCollected = collectedIds.has(id);
      const hasCollected = btn.classList.contains("collected");
      if (isCollected !== hasCollected) {
        btn.classList.toggle("collected", isCollected);
        const svg = btn.querySelector("svg");
        if (svg) {
          svg.setAttribute("fill", isCollected ? "currentColor" : "none");
        }
      }
    });
  }

  async function fetchPrerenderChunk(slug, chunkIndex) {
    const lib = prerenderLibraryBySlug(slug);
    if (!lib || chunkIndex < 0 || chunkIndex >= lib.chunks) return "";
    return await prefetchPrerenderChunk(slug, chunkIndex);
  }

  function prefetchNextChunks(slug, chunkIndex) {
    const manifest = state.prerender.manifest;
    if (!manifest?.libraries?.length) return;
    
    let libIndex = manifest.libraries.findIndex((l) => l.slug === slug);
    if (libIndex === -1) return;
    
    let currentLib = manifest.libraries[libIndex];
    let prefetchedCount = 0;
    let tempLibIndex = libIndex;
    let tempChunkIndex = chunkIndex;
    let tempLib = currentLib;
    const jobs = [];
    
    const prefetchAhead = isMobile ? MOBILE_PRERENDER_PREFETCH_AHEAD : 3;
    while (prefetchedCount < prefetchAhead) {
      tempChunkIndex += 1;
      if (tempChunkIndex >= tempLib.chunks) {
        if (state.prerender.mode === "library") break;
        tempLibIndex += 1;
        tempLib = manifest.libraries[tempLibIndex];
        if (!tempLib) break;
        tempChunkIndex = 0;
      }
      jobs.push([tempLib.slug, tempChunkIndex]);
      prefetchedCount++;
    }
    runPrerenderPrefetchQueue(jobs, { eager: true, concurrency: isMobile ? 2 : 1 });
  }

  function getPrerenderChunkSync(slug, chunkIndex) {
    const inline = inlinePrerenderChunk(slug, chunkIndex);
    if (inline) return inline;
    const key = `${slug}_${chunkIndex}`;
    const cached = state.prerender.chunkCache.get(key);
    if (typeof cached === "string") return cached;
    return "";
  }

  function checkViewportFill() {
    if (els.gridView.classList.contains("hidden")) return;
    const container = els.gridContainer;
    if (!container) return;
    
    let nearBottom = container.scrollTop + container.clientHeight > container.scrollHeight - scrollPrefetchDistance();
    if (!nearBottom) return;

    if (state.prerender.active) {
      if (state.prerender.loading) return;
      const manifest = state.prerender.manifest;
      if (!manifest?.libraries?.length) return;
      
      while (nearBottom && !state.prerender.loading) {
        let libIndex = state.prerender.libraryIndex;
        let lib = manifest.libraries[libIndex];
        if (!lib) break;
        
        let nextChunk = state.prerender.chunkIndex + 1;
        if (nextChunk >= lib.chunks) {
          if (state.prerender.mode === "library") break;
          libIndex += 1;
          lib = manifest.libraries[libIndex];
          if (!lib) break;
          nextChunk = 0;
        }
        
        const cachedHtml = getPrerenderChunkSync(lib.slug, nextChunk);
        if (cachedHtml) {
          els.iconGrid.insertAdjacentHTML("beforeend", cachedHtml);
          state.prerender.libraryIndex = libIndex;
          state.prerender.slug = lib.slug;
          state.prerender.chunkIndex = nextChunk;
          
          syncPrerenderFavoriteButtons();
          prefetchNextChunks(lib.slug, nextChunk);
          
          nearBottom = container.scrollTop + container.clientHeight > container.scrollHeight - scrollPrefetchDistance();
        } else {
          appendNextPrerenderChunk();
          break;
        }
      }
    } else {
      while (nearBottom) {
        if (state.visibleLimit < state.filteredIcons.length) {
          state.visibleLimit = Math.min(state.filteredIcons.length, state.visibleLimit + gridBatchSize());
          
          const start = state.renderedCount;
          const end = Math.min(state.visibleLimit, state.filteredIcons.length);
          const parts = [];
          const allCollections = window.IconStashCollections.all();
          const collectedIds = new Set(allCollections.flatMap(col => col.icons));
          for (let index = start; index < end; index += 1) {
            if (isAllIconsGroupedMode() && shouldRenderLibraryHeader(index)) {
              parts.push(renderLibraryHeader(state.filteredIcons[index]));
            }
            parts.push(renderCard(state.filteredIcons[index], index, collectedIds));
          }
          if (parts.length) els.iconGrid.insertAdjacentHTML("beforeend", parts.join(""));
          state.renderedCount = end;
          
          nearBottom = container.scrollTop + container.clientHeight > container.scrollHeight - scrollPrefetchDistance();
        } else if (canLazyLoadBrowseLibrary() && !lazyLibraryLoad) {
          loadNextLibraryForBrowse();
          break;
        } else {
          break;
        }
      }
      els.loadingMore.classList.add("hidden");
    }
  }

  function iconSlugFromId(id) {
    const value = String(id || "");
    return state.libraries
      .map((lib) => lib.slug)
      .sort((a, b) => b.length - a.length)
      .find((slug) => value === slug || value.startsWith(slug + "-")) || "";
  }
  function iconFromPrerenderCard(card) {
    if (!card) return null;
    const id = card.dataset.id || "";
    const slug = card.dataset.library || iconSlugFromId(id);
    const lib = libraryBySlug(slug) || prerenderLibraryBySlug(slug) || { slug, name: slug, version: "" };
    const svg = card.querySelector("svg");
    if (!id || !slug || !svg) return null;
    const label = (svg.getAttribute("aria-label") || "").replace(/\s+icon$/i, "").trim();
    const rawName = id.startsWith(slug + "-") ? id.slice(slug.length + 1) : id;
    const name = label || rawName.replace(/[-_]+/g, " ");
    const viewBox = svg.getAttribute("viewBox") || "0 0 24 24";
    const [, , width = 24, height = 24] = viewBox.split(/\s+/).map(Number);
    const style = svg.getAttribute("fill") && svg.getAttribute("fill") !== "none" ? "fill" : deriveStyle(name, slug);
    const [category, subCategory] = categorize(name);
    return completeIcon({
      id,
      name,
      library: lib.name || slug,
      librarySlug: slug,
      libraryVersion: lib.version || "",
      style,
      tags: tagsFor(name, category, subCategory, lib),
      category,
      subCategory,
      svgPath: svg.innerHTML,
      viewBox,
      width: Number(width) || 24,
      height: Number(height) || 24,
      strokeWidth: Number(svg.getAttribute("stroke-width")) || 2
    }, lib, 0);
  }

  function hydratePrerenderIcon(card) {
    const icon = iconFromPrerenderCard(card);
    if (!icon) return null;
    if (!state.icons.has(icon.id)) state.icons.set(icon.id, icon);
    return state.icons.get(icon.id) || icon;
  }

  function warmLibraryAfterPrerenderClick(slug, id) {
    if (!slug || state.loadedLibraries.has(slug) || state.loadingLibraries.has(slug)) return;
    loadLibrary(slug).then(() => {
      const hydrated = state.icons.get(id);
      if (hydrated && state.currentIconId === id && !els.detailPanel.classList.contains("closed")) {
        renderDetailWithMeta(hydrated);
      }
    });
  }

  function nextUnloadedLibrary() {
    return state.libraries.find((lib) => !state.loadedLibraries.has(lib.slug) && !state.failedLibraries.has(lib.slug));
  }

  function canLazyLoadBrowseLibrary() {
    if (els.gridView.classList.contains("hidden")) return false;
    if (state.selectedLibraries.size > 0) return false;
    return Boolean(nextUnloadedLibrary());
  }

  async function ensureInitialBrowseLibrary() {
    if (state.loadedLibraries.size || state.loadingLibraries.size) return;
    const lib = nextUnloadedLibrary();
    if (!lib) return;
    ui().createSkeletonRows(els.iconGrid, 2, Math.max(4, state.cols || 8));
    await loadLibrary(lib.slug);
    renderHome();
  }

  async function loadNextLibraryForBrowse() {
    if (!canLazyLoadBrowseLibrary()) return null;
    if (lazyLibraryLoad) return lazyLibraryLoad;
    const lib = nextUnloadedLibrary();
    if (!lib) return null;
    const previousVisibleLimit = state.visibleLimit;
    const previousResultCount = state.filteredIcons.length;
    els.loadingMore.classList.remove("hidden");
    lazyLibraryLoad = (async () => {
      await loadLibrary(lib.slug);
      if (!els.gridView.classList.contains("hidden") && state.selectedLibraries.size === 0) {
        applyFilters({ preserveLimit: true });
        const batchSize = gridBatchSize();
        const nextLimit = Math.max(previousVisibleLimit + batchSize, previousResultCount + batchSize);
        state.visibleLimit = Math.min(state.filteredIcons.length, nextLimit);
        updateVirtualScroll(true);
      }
      renderHome();
      generateSitemap();
      if (!nextUnloadedLibrary()) {
        els.loadStatus.textContent = `All ${state.libraries.reduce((total, item) => total + Number(item.count || 0), 0).toLocaleString("en-US")} icons are available`;
        setTimeout(() => {
          if (els.loadStatus.textContent.startsWith("All ")) els.loadStatus.textContent = "";
        }, 2500);
      }
      return lib.slug;
    })().finally(() => {
      lazyLibraryLoad = null;
      els.loadingMore.classList.add("hidden");
    });
    return lazyLibraryLoad;
  }

  function mobileChunkCount(lib) {
    return Number(lib?.chunks || 0);
  }

  function shouldUseMobileChunkedLibrary(lib) {
    return mobileChunkCount(lib) > 0;
  }

  function mergedMobileChunkBuffer(slug) {
    return (state.mobileChunkBuffers.get(slug) || []).flatMap((chunk) => chunk || []);
  }

  function shouldShowMobileChunkProgress(slug) {
    return state.selectedLibraries.size === 1 &&
      state.selectedLibraries.has(slug) &&
      !els.gridView.classList.contains("hidden");
  }

  function showMobileLibrarySkeleton(slug) {
    const lib = libraryBySlug(slug);
    if (!shouldUseMobileChunkedLibrary(lib) || !shouldShowMobileChunkProgress(slug)) return;
    state.filteredIcons = [];
    state.visibleLimit = gridBatchSize();
    state.renderedCount = 0;
    state.inlineAdRendered = false;
    els.noResults.classList.add("hidden");
    ui().createSkeletonRows(els.iconGrid, 3, Math.max(4, state.cols || 8));
    renderMobileChunkProgress(slug);
  }

  function renderMobileChunkProgress(slug) {
    if (!shouldShowMobileChunkProgress(slug)) return;
    clearTimeout(mobileChunkRenderTimer);
    mobileChunkRenderTimer = setTimeout(() => {
      mobileChunkRenderTimer = 0;
      if (!shouldShowMobileChunkProgress(slug)) return;
      const icons = mergedMobileChunkBuffer(slug);
      if (!icons.length) return;
      const filters = {
        librarySlugs: state.selectedLibraries,
        style: state.activeStyle,
        category: state.activeCategory,
        query: state.searchQuery,
        sort: state.sort
      };
      state.filteredIcons = window.IconStashSearch.filterAndSort(icons, filters);
      const batchSize = gridBatchSize();
      state.visibleLimit = Math.max(batchSize, Math.min(state.visibleLimit || batchSize, state.filteredIcons.length));
      state.renderedCount = 0;
      state.inlineAdRendered = false;
      updateSeoForRoute();
      updateCounts();
      buildRows();
      updateVirtualScroll(true);
      els.noResults.classList.add("hidden");
    }, 50);
  }

  async function loadLibrary(slug, options = {}) {
    if (state.loadedLibraries.has(slug)) return Array.from(state.icons.values()).filter((icon) => icon.librarySlug === slug);
    const lib = libraryBySlug(slug);
    if (state.loadingLibraries.has(slug)) {
      if (!options.isBackground) {
        state.foregroundLibraryRequests.add(slug);
        showMobileLibrarySkeleton(slug);
      }
      return state.loadingLibraries.get(slug);
    }
    if (!lib) return [];
    if (!options.isBackground) state.foregroundLibraryRequests.add(slug);
    const task = (async () => {
      setLibraryLoading(slug, true);
      if (!options.isBackground) showMobileLibrarySkeleton(slug);
      try {
        const timeoutMs = options.timeoutMs || (options.isBackground ? BACKGROUND_LIBRARY_TIMEOUT_MS : FOREGROUND_LIBRARY_TIMEOUT_MS);
        const useMobileChunks = shouldUseMobileChunkedLibrary(lib);
        let icons = await getCachedLibrary(slug);
        let fromCache = false;

        if (icons && icons.length > 0) {
          fromCache = true;
        } else {
          if (useMobileChunks) {
            try {
              icons = await loadMobileChunkedLibrary(lib, {
                timeoutMs,
                onChunk: (chunkIcons) => {
                  for (const icon of chunkIcons) state.icons.set(icon.id, icon);
                  if (shouldShowMobileChunkProgress(slug)) {
                    renderMobileChunkProgress(slug);
                  }
                }
              });
            } catch (chunkError) {
              state.mobileChunkBuffers.delete(slug);
              if (options.isBackground && !state.foregroundLibraryRequests.has(slug)) throw chunkError;
              console.warn(`Mobile chunks failed for ${lib.name}; falling back to full JSON.`, chunkError);
              icons = await loadLocalLibrary(lib, { timeoutMs: options.isBackground ? FOREGROUND_LIBRARY_TIMEOUT_MS : timeoutMs });
            }
          } else {
            icons = await loadLocalLibrary(lib, { timeoutMs });
          }
          icons = enrichVariants(icons);
        }

        for (const icon of icons) {
          state.icons.set(icon.id, icon);
        }
        state.loadedLibraries.add(slug);
        state.failedLibraries.delete(slug);
        lib.loaded = true;
        scheduleCategoriesRender();
        scheduleSearchIndex();

        // Refresh currently active comparison and matches
        if (state.currentIconId) {
          const icon = state.icons.get(state.currentIconId);
          if (icon) {
            if (els.detailPanel && !els.detailPanel.classList.contains("hidden")) {
              renderMatches(icon);
            }
            const compModal = document.getElementById("compare-modal");
            if (compModal && !compModal.classList.contains("hidden")) {
              renderCompare(icon);
            }
          }
        }

        // Apply filters in background to include newly loaded icons in the search grid
        scheduleBackgroundFilter(slug);

        // Cache in IndexedDB asynchronously if we loaded it from network/JSON
        if (!fromCache) {
          cacheLibrary(slug, icons).catch((err) => console.warn(`Failed to cache ${slug} in IndexedDB:`, err));
        }

        return icons;
      } catch (error) {
        state.mobileChunkBuffers.delete(slug);
        state.failedLibraries.set(slug, error);
        state.lastFailedSlug = slug;
        if (!options.isBackground) {
          showLibraryError(slug, error);
          ui().toast(`Failed to load ${lib.name}`, "error");
        } else {
          console.error(`Background load failed for ${lib.name}:`, error);
        }
        return [];
      } finally {
        state.loadingLibraries.delete(slug);
        state.foregroundLibraryRequests.delete(slug);
        setLibraryLoading(slug, false);
      }
    })();
    state.loadingLibraries.set(slug, task);
    return task;
  }

  function triggerBackgroundSync() {
    if (state.backgroundSyncStarted) return;
    state.backgroundSyncStarted = true;
    
    // Set initial loadStatus when sync starts
    const loadedCount = state.loadedLibraries.size;
    const totalCount = state.libraries.length;
    els.loadStatus.textContent = `Syncing libraries: ${loadedCount}/${totalCount} loaded...`;
    
    loadAllLibrariesInBackground();
  }

  function sanitizeQuery(query) {
    if (!query) return "";
    // Strip all HTML tags completely
    let sanitized = query.replace(/<[^>]*>/g, "");
    // Strip JavaScript (e.g. javascript:, script tags)
    sanitized = sanitized.replace(/javascript:/gi, "");
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
    // Remove all special characters except letters, numbers, spaces, hyphens, and underscores
    sanitized = sanitized.replace(/[^a-zA-Z0-9\s\-_]/g, "");
    // Limit query length to maximum 100 characters
    return sanitized.slice(0, 100);
  }

  function getQueryParam(queryString, param) {
    const params = new URLSearchParams(queryString);
    return params.get(param) || "";
  }

  let backgroundSyncInFlight = false;

  async function loadAllLibrariesInBackground() {
    backgroundSyncInFlight = true;
    try {
      // Let the first paint settle briefly, then warm all libraries in parallel.
      await new Promise((resolve) => setTimeout(resolve, isMobile ? 250 : 120));

      const prioritySlug = slugForInitialRoute() || (state.selectedLibraries.size === 1 ? Array.from(state.selectedLibraries)[0] : "");
      if (prioritySlug && !state.loadedLibraries.has(prioritySlug)) {
        try {
          await loadLibrary(prioritySlug, { isBackground: true, timeoutMs: BACKGROUND_LIBRARY_TIMEOUT_MS });
        } catch (e) {
          console.error(`Priority background load error for ${prioritySlug}:`, e);
        }
      }

      // Prioritize loading based on tiers (Tiers 1 & 2 first, followed by 3 & 4)
      const priorityList = state.libraries
        .filter((lib) => !state.loadedLibraries.has(lib.slug) && !state.loadingLibraries.has(lib.slug))
        .sort((a, b) => (a.tier || 4) - (b.tier || 4));

      let cursor = 0;
      const workerCount = Math.min(isMobile ? MOBILE_BACKGROUND_PRELOAD_CONCURRENCY : BACKGROUND_PRELOAD_CONCURRENCY, priorityList.length);
      const preloadNext = async () => {
        while (cursor < priorityList.length) {
          const lib = priorityList[cursor];
          cursor += 1;
          if (!lib || state.loadedLibraries.has(lib.slug) || state.loadingLibraries.has(lib.slug)) continue;
          try {
            await loadLibrary(lib.slug, { isBackground: true, timeoutMs: BACKGROUND_LIBRARY_TIMEOUT_MS });
            await new Promise((resolve) => setTimeout(resolve, MOBILE_BACKGROUND_PRELOAD_DELAY_MS));
          } catch (e) {
            console.error(`Background load error for ${lib.slug}:`, e);
          }
        }
      };

      await Promise.all(Array.from({ length: workerCount }, preloadNext));
      finishBackgroundSyncStatus();
    } finally {
      backgroundSyncInFlight = false;
      scheduleSearchIndex(true);
    }
  }

  function finishBackgroundSyncStatus() {
    const loadedCount = state.loadedLibraries.size;
    const totalCount = state.libraries.length;
    const failedCount = state.failedLibraries.size;
    if (!els.loadStatus) return;
    if (loadedCount >= totalCount) {
      els.loadStatus.textContent = `All ${totalLibraryCount().toLocaleString("en-US")} icons are available`;
      setTimeout(() => {
        if (els.loadStatus.textContent.includes("available")) els.loadStatus.textContent = "";
      }, 2500);
    } else if (failedCount) {
      els.loadStatus.textContent = `${loadedCount}/${totalCount} libraries loaded. ${failedCount} need retry.`;
    } else {
      els.loadStatus.textContent = "";
    }
  }

  async function loadLocalLibrary(lib, options = {}) {
    const response = await request(`data/${lib.slug}.json`, { timeoutMs: options.timeoutMs || FOREGROUND_LIBRARY_TIMEOUT_MS });
    if (!response.ok) throw new Error(`Local JSON HTTP ${response.status}`);
    const data = await response.json();
    if (Array.isArray(data)) return data.map((icon, index) => completeIcon(icon, lib, index));
    return normalizeIconifySet(lib, data);
  }

  async function loadLibraryMeta(slug) {
    return {};
  }

  function mergeIconMeta(icon, meta) {
    return icon;
  }

  async function ensureIconMeta(icon) {
    return icon;
  }

  async function loadMobileChunkedLibrary(lib, options = {}) {
    const chunkCount = mobileChunkCount(lib);
    const buffer = Array.from({ length: chunkCount });
    state.mobileChunkBuffers.set(lib.slug, buffer);

    // 1. Fetch the first chunk (chunk 1) immediately in the foreground
    const firstChunkUrl = `data/${lib.slug}-1.json`;
    const response = await requestMobileChunk(firstChunkUrl, options.timeoutMs || FOREGROUND_LIBRARY_TIMEOUT_MS);
    const data = await response.json();
    const firstChunkIcons = Array.isArray(data)
      ? data.map((icon, index) => completeIcon(icon, lib, index))
      : normalizeIconifySet(lib, data);
    buffer[0] = firstChunkIcons;

    if (typeof options.onChunk === "function") {
      options.onChunk(firstChunkIcons, 0);
    }

    // 2. If there are remaining chunks, load them asynchronously in the background
    if (chunkCount > 1) {
      const remainingIndices = Array.from({ length: chunkCount - 1 }, (_, i) => i + 1);

      (async () => {
        for (const chunkIndex of remainingIndices) {
          const chunkNumber = chunkIndex + 1;
          const chunkUrl = `data/${lib.slug}-${chunkNumber}.json`;
          try {
            const res = await requestMobileChunk(chunkUrl, BACKGROUND_LIBRARY_TIMEOUT_MS);
            const rawData = await res.json();
            const chunkIcons = Array.isArray(rawData)
              ? rawData.map((icon, idx) => completeIcon(icon, lib, (chunkIndex * MOBILE_LIBRARY_CHUNK_SIZE) + idx))
              : normalizeIconifySet(lib, rawData);
            buffer[chunkIndex] = chunkIcons;

            if (typeof options.onChunk === "function") {
              options.onChunk(chunkIcons, chunkIndex);
            }
          } catch (err) {
            console.warn(`Failed to load background chunk ${chunkNumber} for ${lib.slug}:`, err);
          }

          // Yield briefly between chunks so UI and input remain responsive
          await new Promise((resolve) => setTimeout(resolve, 16));
        }

        // Clean up mobile chunk buffers once all chunks have completed loading
        state.mobileChunkBuffers.delete(lib.slug);

        // Cache the fully merged library icons array in IndexedDB!
        const fullIcons = buffer.flat();
        cacheLibrary(lib.slug, fullIcons).catch((err) => console.warn(`Failed to cache ${lib.slug} in IndexedDB:`, err));
      })();
    } else {
      // If only 1 chunk, clean up immediately
      state.mobileChunkBuffers.delete(lib.slug);
    }

    return firstChunkIcons;
  }

  async function requestMobileChunk(chunkUrl, timeoutMs) {
    let lastError = null;
    for (let attempt = 1; attempt <= MOBILE_CHUNK_FETCH_ATTEMPTS; attempt += 1) {
      try {
        const response = await request(chunkUrl, { timeoutMs });
        if (response.ok) return response;
        lastError = new Error(`Local JSON chunk HTTP ${response.status}: ${chunkUrl}`);
      } catch (error) {
        lastError = error;
      }
      if (attempt < MOBILE_CHUNK_FETCH_ATTEMPTS) {
        await new Promise((resolve) => setTimeout(resolve, MOBILE_CHUNK_RETRY_DELAY_MS * attempt));
      }
    }
    throw lastError || new Error(`Local JSON chunk failed: ${chunkUrl}`);
  }

  function completeIcon(icon, lib, index) {
    const [category, subCategory] = icon.category ? [icon.category, icon.subCategory || "Controls"] : categorize(icon.name);
    return {
      id: icon.id || `${lib.slug}-${icon.name}`,
      name: icon.name || icon.id,
      nameVariants: icon.nameVariants || tagsFor(icon.name, category, subCategory, lib).slice(0, 8),
      library: icon.library || lib.name,
      librarySlug: icon.librarySlug || lib.slug,
      libraryVersion: icon.libraryVersion || lib.version,
      style: icon.style || deriveStyle(icon.name, lib.remotePrefix || lib.slug),
      tags: icon.tags || tagsFor(icon.name, category, subCategory, lib),
      category,
      subCategory,
      // No indexed library ships a `svgContent` field — every set uses
      // `svgPath` — so only keep the field that actually carries markup.
      svgPath: icon.svgPath || icon.svgContent || "",
      viewBox: icon.viewBox || `0 0 ${icon.width || 24} ${icon.height || 24}`,
      width: icon.width || 24,
      height: icon.height || 24,
      strokeWidth: icon.strokeWidth ?? 2,
      hasVariants: Boolean(icon.hasVariants),
      variantIds: icon.variantIds || [],
      docsUrl: icon.docsUrl || `${lib.docsUrl || ""}${encodeURIComponent(icon.name || "")}`,
      npmPackage: icon.npmPackage || lib.npmPackage,
      jsxImport: icon.jsxImport || `import { ${pascal(icon.name)} } from '${lib.npmPackage || lib.slug}'`,
      // No real per-icon popularity or release date exists in the upstream data,
      // so we do not invent one. Sorting falls back to name/library order.
      popularity: Number(icon.popularity) || 0,
      dateAdded: icon.dateAdded || ""
    };
  }

  function normalizeIconifySet(lib, data, prefixOverride) {
    const prefix = prefixOverride || data.prefix || lib.remotePrefix || lib.slug;
    const defaults = { width: data.width || 24, height: data.height || 24, left: data.left || 0, top: data.top || 0 };
    const entries = [];
    for (const [name, raw] of Object.entries(data.icons || {})) {
      entries.push([name, { ...defaults, ...raw }]);
    }
    for (const [name, alias] of Object.entries(data.aliases || {})) {
      const parent = data.icons?.[alias.parent];
      if (parent?.body) entries.push([name, { ...defaults, ...parent, ...alias, body: parent.body }]);
    }
    return entries.filter(([, raw]) => raw.body).map(([rawName, raw], index) => {
      const name = rawName.replace(/^(baseline|outline|round|sharp|twotone)-/, "").replace(/_(24|20|16|12)$/, "");
      const [category, subCategory] = categorize(name);
      const id = `${lib.slug}-${rawName}`.replace(/[^a-zA-Z0-9_-]/g, "-").toLowerCase();
      return completeIcon({
        id,
        name,
        nameVariants: tagsFor(name, category, subCategory, lib).slice(0, 8),
        library: lib.name,
        librarySlug: lib.slug,
        libraryVersion: lib.version,
        style: deriveStyle(rawName, prefix),
        tags: tagsFor(name, category, subCategory, lib),
        category,
        subCategory,
        svgPath: raw.body,
        viewBox: `${raw.left || 0} ${raw.top || 0} ${raw.width || defaults.width} ${raw.height || defaults.height}`,
        width: raw.width || defaults.width,
        height: raw.height || defaults.height,
        strokeWidth: deriveStyle(rawName, prefix) === "thin" ? 1 : 2
      }, lib, index);
    });
  }

  function enrichVariants(icons) {
    const groups = new Map();
    for (const icon of icons) {
      const base = window.IconStashSearch.baseName(icon.name);
      const list = groups.get(base) || [];
      list.push(icon.id);
      groups.set(base, list);
    }
    for (const icon of icons) {
      const list = groups.get(window.IconStashSearch.baseName(icon.name)) || [];
      icon.hasVariants = list.length > 1;
      icon.variantIds = list.slice(0, 14);
    }
    return icons;
  }

  function setLibraryLoading(slug, loading) {
    const row = els.libList.querySelector(`[data-slug="${CSS.escape(slug)}"]`);
    if (row) {
      row.classList.toggle("loading", loading);
      const countEl = row.querySelector(".lib-count");
      if (countEl) {
        if (loading) {
          countEl.innerHTML = `<svg class="lib-loading-spinner" viewBox="0 0 24 24" width="12" height="12"><circle class="spinner-path" cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"></circle></svg>`;
        } else {
          const lib = libraryBySlug(slug);
          const failed = state.failedLibraries.has(slug);
          if (failed) {
            countEl.textContent = "retry";
          } else {
            countEl.textContent = Number(lib?.count || 0).toLocaleString("en-US");
          }
        }
      }
    }
    
    // Elegant background sync text
    const loadedCount = state.loadedLibraries.size;
    const totalCount = state.libraries.length;
    if (loadedCount < totalCount) {
      if (state.backgroundSyncStarted) {
        els.loadStatus.textContent = `Syncing libraries: ${loadedCount}/${totalCount} loaded...`;
      } else {
        els.loadStatus.textContent = "";
      }
    } else {
      els.loadStatus.textContent = `All ${totalLibraryCount().toLocaleString("en-US")} icons are available`;
      setTimeout(() => {
        if (els.loadStatus.textContent.includes("available")) els.loadStatus.textContent = "";
      }, 2500);
    }
  }

  function showLibraryError(slug, error) {
    els.libraryError.classList.remove("hidden");
    els.libraryErrorText.textContent = `${libraryBySlug(slug)?.name || slug}: ${error.message || error}`;
  }

  function hideLibraryError() {
    els.libraryError.classList.add("hidden");
  }

  function scheduleSearchIndex(immediate = false) {
    clearTimeout(searchIndexTimer);
    if (!immediate && backgroundSyncInFlight && !state.searchQuery) {
      // Avoid rebuilding the search worker index 28 times while background libraries stream;
      // rebuild periodically or as soon as streaming completes / user searches.
      searchIndexTimer = setTimeout(() => {
        searchIndexTimer = 0;
        window.IconStashSearch.buildSearchIndex(Array.from(state.icons.values()));
      }, 1500);
      return;
    }
    searchIndexTimer = setTimeout(() => {
      searchIndexTimer = 0;
      const build = () => window.IconStashSearch.buildSearchIndex(Array.from(state.icons.values()));
      if (immediate) build();
      else if ("requestIdleCallback" in window) requestIdleCallback(build, { timeout: 900 });
      else setTimeout(build, 0);
    }, immediate ? 20 : 240);
  }

  function scheduleBackgroundFilter(slug) {
    clearTimeout(backgroundFilterTimer);
    backgroundFilterTimer = setTimeout(() => {
      backgroundFilterTimer = 0;
      const isViewingLoadedLib = slug && state.selectedLibraries.has(slug);
      
      if (state.prerender.active) {
        if (isViewingLoadedLib && !els.gridView.classList.contains("hidden")) {
          // Transition seamlessly from prerendered grid to dynamic in-memory virtual grid!
          const currentCount = els.iconGrid.querySelectorAll(".icon-card").length;
          state.visibleLimit = Math.max(gridBatchSize(), currentCount);
          applyFilters({ preserveLimit: true });
        } else {
          updateCounts();
        }
        return;
      }
      
      const hasSearch = Boolean(state.searchQuery);
      const hasCategory = Boolean(state.activeCategory);
      
      if (!els.gridView.classList.contains("hidden") && (hasSearch || hasCategory || isViewingLoadedLib)) {
        applyFilters({ preserveLimit: true });
      } else {
        updateCounts();
      }
    }, 180);
  }

  function scheduleHomeRender() {
    clearTimeout(homeRenderTimer);
    homeRenderTimer = setTimeout(() => {
      homeRenderTimer = 0;
      renderHome();
    }, 320);
  }

  let currentSearchSessionId = 0;

  function applyFilters(options = {}) {
    const sessionId = ++currentSearchSessionId;

    if (searchIndexTimer) {
      clearTimeout(searchIndexTimer);
      searchIndexTimer = 0;
      window.IconStashSearch.buildSearchIndex(Array.from(state.icons.values()));
    }

    resetPrerenderGrid();
    const filters = {
      librarySlugs: state.selectedLibraries,
      style: state.activeStyle,
      category: state.activeCategory,
      query: state.searchQuery,
      sort: state.sort
    };

    const limit = 0; // Return all matching results (no cap)

    const searchTask = options.sourceIcons
      ? Promise.resolve(window.IconStashSearch.filterAndSort(options.sourceIcons, filters))
      : window.IconStashSearch.searchIcons(filters.query, {
        filters: filters,
        limit: limit
      });

    return searchTask.then((results) => {
      if (sessionId !== currentSearchSessionId) return;

      state.filteredIcons = results;

      if (isAllIconsGroupedMode()) sortAllIconsByLibrary();
      groupSearchResultsByLibrary();
      const batchSize = gridBatchSize();
      if (!options.preserveLimit) {
        state.visibleLimit = batchSize;
      } else {
        state.visibleLimit = Math.max(batchSize, Math.min(state.visibleLimit, state.filteredIcons.length));
      }
      state.renderedCount = 0;
      state.inlineAdRendered = false;
      updateSeoForRoute();
      updateCounts();
      buildRows();
      if (options.resetScroll) els.gridContainer.scrollTop = 0;
      updateVirtualScroll(true);
      checkViewportFill();
      renderSuggestions();

      if (state.filteredIcons.length === 0) {
        els.noResults.classList.remove("hidden");
        els.noResultsText.textContent = state.searchQuery ? `No icons found for "${state.searchQuery}".` : "No icons found.";
      } else {
        els.noResults.classList.add("hidden");
      }
    }).catch((err) => {
      console.error("Search worker failed:", err);
    });
  }

  function updateCounts() {
    const count = displayedCount();
    ui().animateNumber(els.resultCount, count);
    if (els.resultCount) {
      els.resultCount.classList.toggle("hidden", count === 0 || state.route === "#/" || state.route === "#");
    }
    if (state.searchQuery) {
      els.gridStatus.textContent = `Search results: ${count.toLocaleString("en-US")} icons`;
    } else {
      els.gridStatus.textContent = `All icons: ${count.toLocaleString("en-US")}`;
    }
    updateFilterCounters();
  }

  function displayedCount() {
    const hasQuery = Boolean(state.searchQuery);
    const hasStyle = state.activeStyle && state.activeStyle !== "all";
    const hasCategory = Boolean(state.activeCategory);
    if (!hasQuery && !hasStyle && !hasCategory && state.selectedLibraries.size === 1) {
      const slug = Array.from(state.selectedLibraries)[0];
      return Number(libraryBySlug(slug)?.count || state.filteredIcons.length);
    }
    if (!hasQuery && !hasStyle && !hasCategory && state.selectedLibraries.size === 0) {
      return state.libraries.reduce((total, lib) => total + Number(lib.count || 0), 0) || state.filteredIcons.length;
    }
    return state.filteredIcons.length;
  }

  function updateFilterCounters() {
    if (!els.selectedLibsCount) return;
    els.selectedLibsCount.textContent = state.selectedLibraries.size ? `${state.selectedLibraries.size} selected` : "All";
  }

  function buildRows() {
    els.gridSpacer.style.height = "0px";
  }

  function measureContainer() {
    if (!els.gridContainer) return;
    state.containerWidth = els.gridContainer.clientWidth;
    state.containerHeight = els.gridContainer.clientHeight;
    const inset = Math.max(0, els.gridContainer.offsetWidth - els.gridContainer.clientWidth);
    els.gridView?.style.setProperty("--grid-right-inset", `${inset}px`);
  }

  function calculateGrid() {
    const width = Math.max(280, (state.containerWidth || els.gridContainer.clientWidth) - 12);
    if (width === state.lastCalcWidth && state.density === state.lastCalcDensity && state.cols === state.lastCalcCols) {
      return;
    }
    if (state.density === "compact") {
      state.cardMin = 60;
      state.rowHeight = 68;
    } else if (state.density === "comfortable") {
      state.cardMin = 100;
      state.rowHeight = 118;
    } else {
      state.cardMin = 80;
      state.rowHeight = 88;
    }
    const newCols = Math.max(1, Math.floor((width + 8) / (state.cardMin + 8)));
    if (newCols !== state.cols || state.density !== state.lastCalcDensity) {
      els.iconGrid.classList.remove("density-compact", "density-default", "density-comfortable");
      els.iconGrid.classList.add(`density-${state.density}`, "incremental-grid");
      els.iconGrid.style.setProperty("--cols", newCols);
      document.documentElement.style.setProperty("--card-row-height", `${state.rowHeight}px`);
    }
    state.cols = newCols;
    state.lastCalcWidth = width;
    state.lastCalcDensity = state.density;
    state.lastCalcCols = newCols;
  }

  const svgCache = new Map();
  function getIconSVGNode(icon) {
    let cached = svgCache.get(icon.id);
    if (!cached) {
      const markup = iconTools().renderSVG(icon);
      const temp = document.createElement("div");
      temp.innerHTML = markup;
      cached = temp.firstElementChild;
      if (cached) {
        svgCache.set(icon.id, cached);
      }
    }
    return cached ? cached.cloneNode(true) : null;
  }

  function createCardElement(icon, visualIndex) {
    const selected = state.selectedIcons.has(icon.id);
    const focused = state.filteredIcons[state.focusedIndex]?.id === icon.id;
    const delay = isMobile ? 0 : Math.min(400, visualIndex * 15);
    const isCollected = state.collectedIconIds.has(icon.id);
    const fillAttr = isCollected ? 'fill="currentColor"' : 'fill="none"';
    const collectedClass = isCollected ? "collected" : "";

    const article = document.createElement("article");
    article.className = `icon-card ${selected ? "selected" : ""} ${focused ? "focused" : ""}`;
    article.dataset.id = icon.id;
    article.tabIndex = 0;
    if (delay > 0) {
      article.style.animationDelay = `${delay}ms`;
    }
    
    article.innerHTML = `
      <button class="card-favorite-btn ${collectedClass}" data-favorite-id="${icon.id}" aria-label="Add to collection" title="Add to collection">
        <svg viewBox="0 0 24 24" ${fillAttr} stroke="currentColor" stroke-width="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
        </svg>
      </button>
      <div class="icon-wrap"></div>
      ${state.density === "comfortable" ? `<div class="card-name">${escapeHtml(icon.name)}</div>` : ""}
      ${selected ? '<span class="select-check"><svg viewBox="0 0 24 24"><path d="m20 6-11 11-5-5"></path></svg></span>' : ""}
    `;
    
    const iconWrap = article.children[1];
    const svgNode = getIconSVGNode(icon);
    if (svgNode) {
      svgNode.dataset.renderedIconId = icon.id;
      iconWrap.appendChild(svgNode);
    }
    
    return article;
  }

  function updateCardElement(cardEl, icon, visualIndex) {
    const selected = state.selectedIcons.has(icon.id);
    const focused = state.filteredIcons[state.focusedIndex]?.id === icon.id;
    const isCollected = state.collectedIconIds.has(icon.id);

    if (cardEl.dataset.id !== icon.id) {
      cardEl.dataset.id = icon.id;
    }
    
    const classList = cardEl.classList;
    if (selected) {
      if (!classList.contains("selected")) classList.add("selected");
    } else {
      if (classList.contains("selected")) classList.remove("selected");
    }
    
    if (focused) {
      if (!classList.contains("focused")) classList.add("focused");
    } else {
      if (classList.contains("focused")) classList.remove("focused");
    }

    const favBtn = cardEl.firstElementChild;
    if (favBtn) {
      if (favBtn.dataset.favoriteId !== icon.id) {
        favBtn.dataset.favoriteId = icon.id;
      }
      const favClassList = favBtn.classList;
      if (isCollected) {
        if (!favClassList.contains("collected")) favClassList.add("collected");
      } else {
        if (favClassList.contains("collected")) favClassList.remove("collected");
      }
      
      const favSvg = favBtn.firstElementChild;
      if (favSvg) {
        const fillVal = isCollected ? "currentColor" : "none";
        if (favSvg.getAttribute("fill") !== fillVal) {
          favSvg.setAttribute("fill", fillVal);
        }
      }
    }

    const iconWrap = cardEl.children[1];
    if (iconWrap) {
      const innerSvg = iconWrap.firstElementChild;
      if (!innerSvg || innerSvg.dataset.renderedIconId !== icon.id) {
        iconWrap.innerHTML = "";
        const svgNode = getIconSVGNode(icon);
        if (svgNode) {
          svgNode.dataset.renderedIconId = icon.id;
          iconWrap.appendChild(svgNode);
        }
      }
    }

    if (state.density === "comfortable") {
      let nameEl = cardEl.children[2];
      if (!nameEl || !nameEl.classList.contains("card-name")) {
        nameEl = cardEl.querySelector(".card-name");
        if (!nameEl) {
          nameEl = document.createElement("div");
          nameEl.className = "card-name";
          cardEl.appendChild(nameEl);
        }
      }
      if (nameEl.textContent !== icon.name) {
        nameEl.textContent = icon.name;
      }
    } else {
      const nameEl = cardEl.querySelector(".card-name");
      if (nameEl) nameEl.remove();
    }

    const checkEl = cardEl.querySelector(".select-check");
    if (selected) {
      if (!checkEl) {
        const span = document.createElement("span");
        span.className = "select-check";
        span.innerHTML = '<svg viewBox="0 0 24 24"><path d="m20 6-11 11-5-5"></path></svg>';
        cardEl.appendChild(span);
      }
    } else {
      if (checkEl) checkEl.remove();
    }
  }

  function updateVirtualScroll(force = false) {
    if (!force && scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;

      const totalCount = state.filteredIcons.length;
      if (!totalCount) {
        els.iconGrid.innerHTML = "";
        els.iconGrid.style.transform = "";
        els.gridSpacer.style.height = "0px";
        els.loadingMore.classList.add("hidden");
        state.renderedCount = 0;
        state.inlineAdRendered = false;
        state.lastStartRow = -1;
        state.lastEndRow = -1;
        state.lastRenderedLength = -1;
        return;
      }

      if (state.prerender.active) {
        els.iconGrid.style.position = "";
        els.iconGrid.style.transform = "";
        els.gridSpacer.style.height = "0px";
        return;
      }

      const usingGroups = isGroupedSearchMode();
      const modeKey = usingGroups ? "grouped" : "flat";
      const hasForeignChildren = Array.from(els.iconGrid.children).some((child) => !child.classList.contains("icon-card") && !child.classList.contains("library-break"));
      if (state.gridRenderMode !== modeKey || (!usingGroups && hasForeignChildren)) {
        els.iconGrid.replaceChildren();
        els.iconGrid.classList.remove("grouped-virtual");
        state.gridRenderMode = modeKey;
        state.lastStartRow = -1;
        state.lastEndRow = -1;
        state.lastRenderedLength = -1;
      }

      calculateGrid();
      const cols = state.cols;
      const rowHeight = state.rowHeight;

      const scrollTop = els.gridContainer.scrollTop;
      let containerHeight = state.containerHeight;
      if (!containerHeight) {
        containerHeight = els.gridContainer.clientHeight;
        if (containerHeight > 0) state.containerHeight = containerHeight;
      }

      if (usingGroups) {
        buildGroupedSearchLayout();
        const rows = state.searchGroupRows;
        const offsets = state.searchGroupOffsets;
        const startRow = groupedRowAtOffset(Math.max(0, scrollTop - rowHeight * 4));
        const endRow = groupedRowAtOffset(scrollTop + containerHeight + rowHeight * 4);

        if (!force &&
            startRow === state.lastStartRow &&
            endRow === state.lastEndRow &&
            totalCount === state.lastRenderedLength) {
          return;
        }

        els.iconGrid.classList.add("grouped-virtual");
        els.iconGrid.style.position = "absolute";
        els.iconGrid.style.top = "0";
        els.iconGrid.style.left = "0";
        els.iconGrid.style.right = "0";
        els.iconGrid.style.transform = `translateY(${offsets[startRow]}px)`;
        els.gridSpacer.style.height = `${offsets[offsets.length - 1]}px`;

        if (!state.collectedIconIds || state.collectedIconIds.size === 0) {
          updateCollectedIconIds();
        }

        const slots = [];
        for (let r = startRow; r <= endRow; r += 1) {
          const row = rows[r];
          if (row.type === "header") {
            slots.push(row);
          } else {
            for (let k = 0; k < row.count; k += 1) slots.push({ iconIndex: row.start + k });
          }
        }

        const children = els.iconGrid.children;
        while (children.length > slots.length) {
          els.iconGrid.lastElementChild.remove();
        }

        for (let i = 0; i < slots.length; i += 1) {
          const slot = slots[i];
          const existing = children[i] || null;
          if (slot.type === "header") {
            const slotKey = `hdr:${slot.slug}`;
            if (existing && existing.dataset && existing.dataset.slotKey === slotKey) continue;
            const headerEl = createHeaderElement(slot);
            if (existing) els.iconGrid.replaceChild(headerEl, existing);
            else els.iconGrid.appendChild(headerEl);
          } else {
            const icon = state.filteredIcons[slot.iconIndex];
            if (existing && existing.classList && existing.classList.contains("icon-card")) {
              updateCardElement(existing, icon, slot.iconIndex);
            } else {
              const cardEl = createCardElement(icon, slot.iconIndex);
              if (existing) els.iconGrid.replaceChild(cardEl, existing);
              else els.iconGrid.appendChild(cardEl);
            }
          }
        }

        state.renderedCount = totalCount;
        els.loadingMore.classList.add("hidden");
        state.lastStartRow = startRow;
        state.lastEndRow = endRow;
        state.lastRenderedLength = totalCount;
        return;
      }

      const totalRows = Math.ceil(totalCount / cols);

      const startRow = Math.max(0, Math.floor(scrollTop / rowHeight) - 6);
      const endRow = Math.min(totalRows, Math.ceil((scrollTop + containerHeight) / rowHeight) + 6);

      const nearBottom = (scrollTop + containerHeight) > (totalRows * rowHeight) - scrollPrefetchDistance();
      if (nearBottom) {
        loadNextLibraryForBrowse();
      }

      if (!force && 
          startRow === state.lastStartRow && 
          endRow === state.lastEndRow && 
          totalCount === state.lastRenderedLength) {
        return;
      }
      
      const start = startRow * cols;
      const end = Math.min(totalCount, endRow * cols);
      
      els.iconGrid.style.position = "absolute";
      els.iconGrid.style.top = "0";
      els.iconGrid.style.left = "0";
      els.iconGrid.style.right = "0";
      els.iconGrid.style.transform = `translateY(${startRow * rowHeight}px)`;
      
      els.gridSpacer.style.height = `${totalRows * rowHeight}px`;
      
      if (!state.collectedIconIds || state.collectedIconIds.size === 0) {
        updateCollectedIconIds();
      }
      
      const neededCount = end - start;
      const children = els.iconGrid.children;
      
      while (children.length > neededCount) {
        els.iconGrid.lastElementChild.remove();
      }
      
      for (let i = children.length; i < neededCount; i++) {
        const visualIndex = start + i;
        const icon = state.filteredIcons[visualIndex];
        const newCard = createCardElement(icon, visualIndex);
        els.iconGrid.appendChild(newCard);
      }
      
      for (let i = 0; i < children.length; i++) {
        const visualIndex = start + i;
        const icon = state.filteredIcons[visualIndex];
        updateCardElement(children[i], icon, visualIndex);
      }
      
      state.renderedCount = end;
      els.loadingMore.classList.add("hidden");
      
      state.lastStartRow = startRow;
      state.lastEndRow = endRow;
      state.lastRenderedLength = totalCount;
    });
  }

  function shouldRenderLibraryHeader(index) {
    const icon = state.filteredIcons[index];
    if (!icon) return false;
    const previous = state.filteredIcons[index - 1];
    return index === 0 || !previous || previous.librarySlug !== icon.librarySlug;
  }

  function renderLibraryHeader(icon, matchCount) {
    const lib = libraryBySlug(icon.librarySlug) || { name: icon.library, slug: icon.librarySlug, count: 0 };
    const shown = Number(matchCount != null ? matchCount : (lib.count || 0));
    return `<div class="library-break" data-library-break="${escapeHtml(lib.slug)}">
      <span class="lib-badge">${libraryIconSvg(lib.slug)}</span>
      <div>
        <h2>${escapeHtml(lib.name)}</h2>
        <p>${shown.toLocaleString("en-US")} icons</p>
      </div>
    </div>`;
  }

  function createHeaderElement(row) {
    const template = document.createElement("template");
    template.innerHTML = renderLibraryHeader(state.filteredIcons[row.start], row.count);
    const node = template.content.firstElementChild;
    node.dataset.slotKey = `hdr:${row.slug}`;
    return node;
  }

  function renderCard(icon, visualIndex, collectedIds) {
    const selected = state.selectedIcons.has(icon.id);
    const focused = state.filteredIcons[state.focusedIndex]?.id === icon.id;
    const delay = isMobile ? 0 : Math.min(400, visualIndex * 15);
    
    const set = collectedIds || new Set(window.IconStashCollections.all().flatMap(col => col.icons));
    const isCollected = set.has(icon.id);
    const fillAttr = isCollected ? 'fill="currentColor"' : 'fill="none"';
    const collectedClass = isCollected ? "collected" : "";

    return `<article class="icon-card ${selected ? "selected" : ""} ${focused ? "focused" : ""}" data-id="${icon.id}" tabindex="0" style="animation-delay:${delay}ms">
      <button class="card-favorite-btn ${collectedClass}" data-favorite-id="${icon.id}" aria-label="Add to collection" title="Add to collection">
        <svg viewBox="0 0 24 24" ${fillAttr} stroke="currentColor" stroke-width="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
        </svg>
      </button>
      <div class="icon-wrap" style="width:${state.previewSize}px;height:${state.previewSize}px">${iconTools().renderSVG(icon)}</div>
      ${state.density === "comfortable" ? `<div class="card-name">${escapeHtml(icon.name)}</div>` : ""}
      ${selected ? '<span class="select-check"><svg viewBox="0 0 24 24"><path d="m20 6-11 11-5-5"></path></svg></span>' : ""}
    </article>`;
  }

  function renderSuggestions() {
    if (!state.searchQuery) {
      els.suggestionChips.innerHTML = "";
      return;
    }
    const words = ["camera", "arrow", "user", "chart", "download", "lock"];
    els.suggestionChips.innerHTML = words.map((word, index) => `<button class="style-pill suggestion-chip" style="animation-delay:${index * 50}ms" data-suggest="${word}">${word}</button>`).join("");
  }

  function setRouteView(view) {
    const showHome = view === "home";
    const showGrid = view === "grid";
    const showPrivacy = view === "privacy";
    const showTerms = view === "terms";

    els.home.classList.toggle("hidden", !showHome);
    els.home.classList.toggle("active", showHome);
    els.gridView.classList.toggle("hidden", !showGrid);
    els.gridView.classList.toggle("active", showGrid);
    
    if (els.privacyView) {
      els.privacyView.classList.toggle("hidden", !showPrivacy);
      els.privacyView.classList.toggle("active", showPrivacy);
    }
    if (els.termsView) {
      els.termsView.classList.toggle("hidden", !showTerms);
      els.termsView.classList.toggle("active", showTerms);
    }

    if (els.resultCount) {
      const count = displayedCount();
      els.resultCount.classList.toggle("hidden", !showGrid || count === 0);
    }
    if (showGrid) {
      measureContainer();
    }
  }

  async function handleRoute() {
    state.route = window.location.hash || "#/";
    const hash = state.route;
    
    const hashParts = hash.split("?");
    const basePath = hashParts[0];
    const queryString = hashParts[1] || "";

    // Parse and sanitize query parameters strictly (CRITICAL SECURITY REQUIREMENT)
    const urlQuery = getQueryParam(queryString, "query");
    const sanitized = sanitizeQuery(urlQuery);
    if (sanitized) {
      if (sanitized !== state.searchQuery) {
        state.searchQuery = sanitized;
        els.search.value = sanitized;
        els.searchClear.classList.remove("hidden");
        triggerBackgroundSync();
      }
    } else if (basePath === "#/search" && state.searchQuery) {
      // Clear search query if URL hash says #/search but has no query parameter
      state.searchQuery = "";
      els.search.value = "";
      els.searchClear.classList.add("hidden");
    }

    // Auto-start sync if deep-linking into category, icon, or search with active query on page load
    if (hash.startsWith("#/category/") || hash.startsWith("#/icon/") || state.searchQuery) {
      triggerBackgroundSync();
    }
    
    els.autocomplete.classList.add("hidden");
    hideLibraryError();
    if (basePath === "#/" || basePath === "#") {
      setRouteView("home");
      closeDetail(false);
      updateSeoHome();
      return;
    }
    if (basePath === "#/privacy" || basePath === "#/legal/privacy") {
      setRouteView("privacy");
      closeDetail(false);
      updateSeoPrivacy();
      return;
    }
    if (basePath === "#/terms" || basePath === "#/legal/terms") {
      setRouteView("terms");
      closeDetail(false);
      updateSeoTerms();
      return;
    }
    setRouteView("grid");
    if (basePath === "#/search" || basePath === "#/all" || basePath === "#/icons") {
      state.selectedLibraries.clear();
      state.activeCategory = "";
      renderSidebarLibraries();
      if (shouldUsePrerenderBrowse() && await showPrerenderedGrid({ mode: "all", resetScroll: true })) {
        closeDetail(false);
        renderCategories();
        return;
      }
      await ensureInitialBrowseLibrary();
      applyFilters({ resetScroll: true });
      ensureDesktopDetail();
    } else if (basePath.startsWith("#/library/")) {
      const slug = decodeURIComponent(basePath.split("/")[2] || "");
      state.selectedLibraries = new Set([slug]);
      state.activeCategory = "";
      renderSidebarLibraries();
      if (shouldUsePrerenderBrowse() && await showPrerenderedGrid({ mode: "library", slug, resetScroll: true })) {
        closeDetail(false);
        renderCategories();
        return;
      }
      await loadLibrary(slug);
      applyFilters({ resetScroll: true });
      ensureDesktopDetail();
    } else if (basePath.startsWith("#/category/")) {
      state.selectedLibraries.clear();
      state.activeCategory = decodeURIComponent(basePath.split("/")[2] || "").replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
      renderSidebarLibraries();
      await ensureInitialBrowseLibrary();
      applyFilters({ resetScroll: true });
      ensureDesktopDetail();
    } else if (basePath.startsWith("#/icon/")) {
      const id = decodeURIComponent(basePath.split("/")[2] || "");
      await openIconRoute(id);
    } else if (basePath.startsWith("#/collections")) {
      setRouteView("grid");
      applyFilters();
      ensureDesktopDetail();
      renderCollections();
      ui().openModal("collections-modal");
    } else {
      applyFilters({ resetScroll: true });
      ensureDesktopDetail();
    }
    renderCategories();
    updateNavActiveState();
  }

  function normalizeStartupRoute() {
    const editorIconId = editorIntentFromLocation();
    if (editorIconId && !currentRouteHash().startsWith("#/icon/")) {
      history.replaceState(null, "", `${location.pathname}${location.search}#/icon/${encodeURIComponent(editorIconId)}`);
      return;
    }
    // A fresh visit lands straight in the icon workspace, not the marketing
    // homepage. The homepage stays reachable at #/ via the top-left logo.
    // Only the JS default changes: index.html still ships with the home view
    // active in its raw HTML, so its title/canonical/OG/JSON-LD are untouched
    // for crawlers and no-JS clients.
    if (!window.location.hash || window.location.hash === "#") {
      history.replaceState(null, "", `${location.pathname}${location.search}#/search`);
    }
  }

  function currentRouteHash() {
    return window.location.hash || "#/";
  }

  function cleanIconRouteId(value) {
    const decoded = decodeURIComponent(String(value || "").trim());
    return decoded.replace(/[^a-zA-Z0-9_-]/g, "");
  }

  function readStoredEditorIntent() {
    const keys = ["iconstash-open-editor", "iconstash-editor-icon", "openEditorIcon"];
    const stores = [];
    try {
      stores.push(window.sessionStorage);
    } catch (_error) {
      // Storage can be unavailable in private browsing or strict browser modes.
    }
    try {
      stores.push(window.localStorage);
    } catch (_error) {
      // Storage can be unavailable in private browsing or strict browser modes.
    }
    for (const store of stores) {
      try {
        for (const key of keys) {
          const raw = store.getItem(key);
          if (!raw) continue;
          const parsed = raw.startsWith("{") ? JSON.parse(raw) : raw;
          const id = cleanIconRouteId(parsed.iconId || parsed.id || parsed);
          if (id) {
            keys.forEach((item) => store.removeItem(item));
            return id;
          }
        }
      } catch (_error) {
        // Ignore malformed intent data and continue app startup.
      }
    }
    return "";
  }

  function editorIntentFromLocation() {
    const hash = currentRouteHash();
    const [basePath, hashQuery = ""] = hash.split("?");
    if (basePath.startsWith("#/icon/")) return cleanIconRouteId(basePath.split("/")[2] || "");
    const searchParams = new URLSearchParams(window.location.search || "");
    const hashParams = new URLSearchParams(hashQuery);
    const id = searchParams.get("icon") ||
      searchParams.get("iconId") ||
      searchParams.get("editor") ||
      searchParams.get("openEditor") ||
      hashParams.get("icon") ||
      hashParams.get("iconId") ||
      hashParams.get("editor") ||
      hashParams.get("openEditor") ||
      readStoredEditorIntent();
    return cleanIconRouteId(id);
  }

  function slugForInitialRoute() {
    const hash = currentRouteHash();
    if (hash.startsWith("#/library/")) return decodeURIComponent(hash.split("/")[2] || "");
    if (hash.startsWith("#/icon/")) return decodeURIComponent(hash.split("/")[2] || "").split("-")[0];
    if (hash === "#/search" || hash === "#/all" || hash === "#/icons") return state.libraries[0]?.slug || "";
    return "";
  }

  async function prepareInitialIconsForRoute() {
    const hash = currentRouteHash();
    if (shouldUsePrerenderBrowse() && (hash === "#/search" || hash === "#/all" || hash === "#/icons" || hash.startsWith("#/library/"))) return;
    const slug = slugForInitialRoute();
    if (!slug || state.loadedLibraries.has(slug)) return;
    ui().createSkeletonRows(els.iconGrid, 3, Math.max(4, state.cols || 8));
    await loadLibrary(slug);
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function openIconRoute(id) {
    const iconId = cleanIconRouteId(id);
    if (!iconId) {
      showNotFound(id);
      return false;
    }

    const slug = iconSlugFromId(iconId) || iconId.split("-")[0];
    const lib = libraryBySlug(slug);
    if (!lib) {
      await ensureInitialBrowseLibrary();
      applyFilters({ resetScroll: true });
      showNotFound(iconId);
      return false;
    }

    state.selectedLibraries = new Set([slug]);
    state.activeCategory = "";
    state.activeStyle = "all";
    state.searchQuery = "";
    els.search.value = "";
    els.searchClear.classList.add("hidden");
    renderSidebarLibraries();
    renderCategories();

    if (!state.loadedLibraries.has(slug)) {
      ui().createSkeletonRows(els.iconGrid, 3, Math.max(4, state.cols || 8));
      await loadLibrary(slug, { timeoutMs: FOREGROUND_LIBRARY_TIMEOUT_MS });
    }

    let icon = state.icons.get(iconId);
    for (let attempt = 0; !icon && attempt < 4; attempt += 1) {
      await wait(125 * (attempt + 1));
      icon = state.icons.get(iconId);
    }

    clearTimeout(backgroundFilterTimer);
    backgroundFilterTimer = 0;
    await applyFilters({ resetScroll: true, sourceIcons: Array.from(state.icons.values()) });
    const index = state.filteredIcons.findIndex((entry) => entry.id === iconId);
    if (index >= 0 && index >= state.visibleLimit) {
      state.visibleLimit = Math.min(state.filteredIcons.length, index + gridBatchSize());
      updateVirtualScroll(true);
    }

    if (!icon) {
      showNotFound(iconId);
      return false;
    }

    state.currentIconId = iconId;
    openDetail(iconId);
    return true;
  }

  function updateSeoHome() {
    document.title = "IconStash - 134,000+ Icons | SVG & PNG Command Center";
    setMeta("description", "Search, compare, customize, copy, and download 134,000+ premium SVG & PNG icons with custom resolution PNG downloads and zip packs.");
    setCanonical("#/");
    removeJsonLd();
  }

  function updateSeoPrivacy() {
    document.title = "Privacy Policy - IconStash";
    setMeta("description", "Privacy Policy for IconStash. We respect your privacy and do not collect any personal data.");
    setCanonical(window.location.hash || "#/legal/privacy");
    removeJsonLd();
  }

  function updateSeoTerms() {
    document.title = "Terms of Service - IconStash";
    setMeta("description", "Terms of Service for IconStash. Usage guidelines, warranties, and company contact details.");
    setCanonical(window.location.hash || "#/legal/terms");
    removeJsonLd();
  }

  function updateSeoForRoute() {
    const hash = window.location.hash || "#/";
    if (hash.startsWith("#/library/")) {
      const slug = decodeURIComponent(hash.split("/")[2] || "");
      const lib = libraryBySlug(slug);
      if (lib) {
        els.seoHeader.classList.remove("hidden");
        els.seoTitle.textContent = `${lib.name} Icons`;
        els.seoDescription.textContent = `${lib.description}. ${Number(lib.count || 0).toLocaleString("en-US")} indexed records, version ${lib.version}.`;
        document.title = `${lib.name} Icons - SVG & PNG Download | IconStash`;
        setMeta("description", `Browse, customize, copy, and download ${lib.name} SVG & PNG icons in IconStash.`);
        setCanonical(hash);
      }
    } else if (hash.startsWith("#/category/")) {
      els.seoHeader.classList.remove("hidden");
      els.seoTitle.textContent = `${state.activeCategory || "Category"} Icons`;
      els.seoDescription.textContent = `Filtered icon results for ${state.activeCategory || "this category"}.`;
      document.title = `${state.activeCategory || "Category"} Icons - SVG & PNG Download | IconStash`;
      setMeta("description", `Browse, export, and download ${state.activeCategory || "category"} SVG & PNG icons in IconStash.`);
      setCanonical(hash);
    } else {
      els.seoHeader.classList.add("hidden");
    }
  }

  function updateSeoIcon(icon) {
    document.title = `${icon.name} Icon - SVG & PNG Download | IconStash`;
    setMeta("description", `Download the ${icon.name} icon from ${icon.library}. Copy SVG, JSX, HTML, CSS, custom PNG, or multi-resolution ZIP packs from IconStash.`);
    setMeta("og:title", `${icon.name} Icon - ${icon.library}`);
    setMeta("og:description", `SVG & PNG download for ${icon.name} from ${icon.library}. Customize size, color, and download premium PNG or ZIP files.`);
    setCanonical(`#/icon/${icon.id}`);
    removeJsonLd();
    const script = document.createElement("script");
    script.id = "icon-jsonld";
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ImageObject",
      name: `${icon.name} icon`,
      creator: icon.library,
      encodingFormat: "image/svg+xml",
      contentUrl: `${location.origin}${location.pathname}#/icon/${icon.id}`
    });
    document.head.appendChild(script);
  }

  function setMeta(name, content) {
    const selector = name.startsWith("og:") ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    const meta = document.querySelector(selector);
    if (meta) meta.setAttribute("content", content);
  }

  function setCanonical(hash) {
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = `${location.origin}${location.pathname}${hash}`;
  }

  function removeJsonLd() {
    $("icon-jsonld")?.remove();
  }

  function openDetail(id) {
    const icon = state.icons.get(id);
    if (!icon) {
      showNotFound(id);
      return;
    }
    els.autocomplete.classList.add("hidden");
    state.currentIconId = id;
    const index = state.filteredIcons.findIndex((entry) => entry.id === id);
    if (index >= 0) state.focusedIndex = index;

    if (state.customColor) {
      state.detail.color = state.customColor;
    }
    if (state.customStrokeWidth) {
      state.detail.strokeWidth = Number(state.customStrokeWidth) || 0.7;
    }

    els.detailPanel.classList.remove("closed");
    $("detail-backdrop")?.classList.add("open");
    renderDetailWithMeta(icon, { updateSeo: true });
    updateFocusedCard();
    syncGridToDetailPanel();
  }

  function openGridDetail(id) {
    const icon = state.icons.get(id);
    if (!icon) return;
    els.autocomplete.classList.add("hidden");
    state.currentIconId = id;
    const index = state.filteredIcons.findIndex((entry) => entry.id === id);
    if (index >= 0) state.focusedIndex = index;

    if (state.customColor) {
      state.detail.color = state.customColor;
    }
    if (state.customStrokeWidth) {
      state.detail.strokeWidth = Number(state.customStrokeWidth) || 0.7;
    }

    els.detailPanel.classList.remove("closed");
    $("detail-backdrop")?.classList.add("open");
    renderDetailWithMeta(icon);
    updateFocusedCard();
    syncGridToDetailPanel();
  }

  function syncGridToDetailPanel() {
    requestAnimationFrame(() => {
      measureContainer();
      calculateGrid();
      if (!state.prerender.active) updateVirtualScroll(true);
    });
  }

  function updateFocusedCard() {
    ui().qsa(".icon-card.focused", els.iconGrid).forEach((card) => card.classList.remove("focused"));
    const card = els.iconGrid.querySelector(`[data-id="${CSS.escape(state.currentIconId)}"]`);
    if (card) card.classList.add("focused");
  }

  function ensureDesktopDetail() {
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    if (els.gridView.classList.contains("hidden")) return;
    if (state.prerender.active) return;
    
    if (!els.detailPanel.classList.contains("closed")) {
      updateFocusedCard();
    }
  }

  async function showAllIcons() {
    state.selectedLibraries.clear();
    state.activeCategory = "";
    state.activeStyle = "all";
    state.searchQuery = "";
    els.search.value = "";
    els.searchClear.classList.add("hidden");
    ui().qsa(".style-pill", els.stylePills).forEach((pill) => pill.classList.toggle("active", pill.dataset.style === "all"));
    renderSidebarLibraries();
    renderCategories();
    setRouteView("grid");
    document.body.classList.remove("sidebar-open");
    if (location.hash !== "#/search") history.replaceState(null, "", "#/search");
    if (shouldUsePrerenderBrowse() && await showPrerenderedGrid({ mode: "all", resetScroll: true })) {
      closeDetail(false);
      return;
    }
    await ensureInitialBrowseLibrary();
    applyFilters({ resetScroll: true });
    ensureDesktopDetail();
  }

  function showNotFound(id) {
    setRouteView("grid");
    els.noResults.classList.remove("hidden");
    els.noResultsText.textContent = `Icon not found: ${id}`;
    els.suggestionChips.innerHTML = '<button class="style-pill suggestion-chip" data-suggest="camera">camera</button><button class="style-pill suggestion-chip" data-suggest="arrow">arrow</button>';
  }

  function closeDetail(routeHome = true) {
    els.detailPanel.classList.add("closed");
    $("detail-backdrop")?.classList.remove("open");
    setAdvanceMode(false);
    state.currentIconId = "";
    detailMetaLoadingId = "";
    if (routeHome && window.location.hash.startsWith("#/icon/")) history.replaceState(null, "", "#/search");
    syncGridToDetailPanel();
  }

  function setAdvanceMode(on) {
    if (!els.advancePanel) return;
    if (on && window.innerWidth < 1024) return;
    els.advancePanel.classList.toggle("open", on);
    if (els.advanceToggle) {
      els.advanceToggle.classList.toggle("active", on);
      els.advanceToggle.setAttribute("aria-pressed", String(on));
    }
    syncGridToDetailPanel();
  }

  async function renderDetailWithMeta(icon, options = {}) {
    if (!icon) return;
    renderDetail(icon, { metaLoading: false });
    if (options.updateSeo) updateSeoIcon(icon);
  }

  function renderDetail(icon, options = {}) {
    if (options.metaLoading) detailMetaLoadingId = icon.id;
    else if (detailMetaLoadingId === icon.id) detailMetaLoadingId = "";
    els.dpTitle.textContent = "Customize";
    els.dpLibraryName.textContent = `${icon.library} / ${icon.name}`;
    refreshDetailPreview(icon);
    setPreviewBackground(state.detail.bgManual ? state.detail.bg : (document.documentElement.dataset.theme === "light" ? "light" : "dark"));
    els.dpSizeSlider.value = state.detail.size;
    els.dpExactSize.value = state.detail.size;
    els.dpSizeVal.textContent = `${state.detail.size}px`;
    els.dpStrokeSlider.value = state.detail.strokeWidth;
    els.dpStrokeVal.textContent = `${state.detail.strokeWidth}px`;
    els.dpColorInput.value = state.detail.color;
    els.dpIconId.textContent = icon.id;
    els.dpLibBadge.textContent = `${icon.library} ${icon.libraryVersion || ""}`.trim();
    els.dpTags.innerHTML = (icon.tags || []).slice(0, 14).map((tag) => `<button class="tag-chip" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join("");
    els.dpInstallCode.textContent = options.metaLoading ? "Loading metadata..." : `npm install ${icon.npmPackage || icon.librarySlug}`;
    els.dpImportCode.textContent = options.metaLoading ? "Loading metadata..." : (icon.jsxImport || `import { ${pascal(icon.name)} } from '${icon.npmPackage || icon.librarySlug}'`);
    els.dpDocsLink.href = icon.docsUrl || "#";
    ui().qsa(".size-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.size) === (state.detail.pngSize || 256));
    });
    if (options.metaLoading) {
      els.dpMatches.innerHTML = '<span class="muted">Loading metadata...</span>';
      renderCodePreview();
    } else {
      renderMatches(icon);
      renderCodePreview();
    }
    syncQuickActions();
  }

  const QA_FORMAT_LABELS = {
    svg: "SVG",
    xml: "XML",
    jsx: "JSX",
    vue: "Vue",
    svelte: "Svelte",
    angular: "Angular",
    html: "HTML img",
    css: "CSS bg",
    base64: "Base64"
  };

  function syncQuickActions() {
    if (els.qaCopyLabel) {
      els.qaCopyLabel.textContent = `Copy ${QA_FORMAT_LABELS[state.detail.format] || "SVG"}`;
    }
    if (els.qaDownloadLabel) {
      els.qaDownloadLabel.textContent = `PNG ${state.detail.qaDownload || 256}`;
    }
    ui().qsa("#qa-copy-menu .qa-menu-item").forEach((item) => {
      item.classList.toggle("active", item.dataset.copyFmt === state.detail.format);
    });
    ui().qsa("#qa-download-menu .qa-menu-item").forEach((item) => {
      item.classList.toggle("active", state.detail.qaDownload === Number(item.dataset.dlSize));
    });
    const colorDot = document.getElementById("qa-color-dot");
    if (colorDot) colorDot.style.background = state.detail.color;
  }

  function closeQaMenus() {
    [els.qaCopyMenu, els.qaDownloadMenu].forEach((menu) => menu && menu.classList.add("hidden"));
    if (els.qaCopyCaret) els.qaCopyCaret.setAttribute("aria-expanded", "false");
    if (els.qaDownloadCaret) els.qaDownloadCaret.setAttribute("aria-expanded", "false");
  }

  function toggleQaMenu(menu, caret) {
    const willOpen = menu.classList.contains("hidden");
    closeQaMenus();
    menu.classList.toggle("hidden", !willOpen);
    caret.setAttribute("aria-expanded", String(willOpen));
  }

  function flashQaSuccess(split, labelSpan, message) {
    if (!labelSpan) return;
    const previous = labelSpan.textContent;
    labelSpan.textContent = message;
    if (split) split.classList.add("qa-success");
    setTimeout(() => {
      labelSpan.textContent = previous;
      if (split) split.classList.remove("qa-success");
    }, 1200);
  }

  async function copyQuickFormat(format) {
    const icon = state.icons.get(state.currentIconId);
    if (!icon) return;
    const text = iconTools().formatCode(icon, format, detailRenderOptions());
    await iconTools().copyText(text);
    flashQaSuccess(els.qaCopySplit || els.qaCopyBtn.closest(".qa-split"), els.qaCopyLabel, "Copied!");
    ui().toast(`Copied as ${QA_FORMAT_LABELS[format] || "SVG"}`, "success");
  }

  async function quickDownload(kind) {
    const icon = state.icons.get(state.currentIconId);
    if (!icon) return;
    await downloadPng(icon, Number(kind) || 256);
  }

  function detailRenderOptions(extra = {}) {
    return {
      color: state.detail.color,
      strokeWidth: state.detail.strokeWidth,
      size: state.detail.size,
      gradient: state.custom.gradient,
      effects: state.custom.effects,
      motion: state.custom.motion,
      ...extra
    };
  }

  function clampNum(value, min, max) {
    const n = Number(value);
    return Number.isNaN(n) ? min : Math.min(max, Math.max(min, n));
  }

  const CUSTOM_STORAGE_KEY = "iconstash-custom";

  function customDefaults() {
    return {
      gradient: { on: false, projection: "linear", angle: 90, cx: 50, cy: 50, r: 75, stops: [{ c: "#C1DD2D", p: 0 }, { c: "#2563eb", p: 100 }] },
      effects: { flipH: false, flipV: false, rotation: 0, blur: 0, shadowOn: false, shadowOpacity: 40, shadowBlur: 2, shadowX: 0, shadowY: 5, noise: 0, texture: "none", textureOpacity: 30, roundness: "round" },
      motion: { on: false, type: "draw", duration: 2, loop: true, easing: "inout" }
    };
  }

  function saveCustomization() {
    try { localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(state.custom)); } catch (error) { /* storage unavailable */ }
  }

  function loadCustomization() {
    try {
      const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      const defaults = customDefaults();
      ["gradient", "effects", "motion"].forEach((key) => {
        if (saved[key] && typeof saved[key] === "object") state.custom[key] = { ...defaults[key], ...saved[key] };
      });
      if (!["none", "paper", "concrete", "marble", "wood", "metal"].includes(state.custom.effects.texture)) {
        // Unknown textures (e.g. the old "fabric") migrate to none.
        state.custom.effects.texture = "none";
      }
      if (!Array.isArray(state.custom.gradient.stops) || state.custom.gradient.stops.length < 2) {
        state.custom.gradient.stops = defaults.gradient.stops;
      }
    } catch (error) { /* corrupted saved state */ }
  }

  // Wood and metal are real materials that supply their own colour. While one
  // is active, every colour control is switched off so it cannot tint them.
  function syncTextureColorState() {
    const locked = iconTools().textureUsesMaterial(state.custom.effects.texture);
    const note = $("texture-note");
    if (note) note.hidden = !locked;

    ["dp-color-input", "cust-color-hex", "cust-color-btn", "cust-color-wheel"].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.disabled = locked;
      el.setAttribute("aria-disabled", String(locked));
    });

    const qaColor = $("qa-color-btn");
    if (qaColor) {
      qaColor.classList.toggle("is-disabled", locked);
      qaColor.setAttribute("aria-disabled", String(locked));
    }
    ui().qsa("#fill-mode-row .format-btn").forEach((btn) => {
      btn.disabled = locked;
      btn.setAttribute("aria-disabled", String(locked));
    });
    const gradControls = $("gradient-controls");
    if (gradControls) {
      gradControls.classList.toggle("is-disabled", locked);
      gradControls.querySelectorAll("input, button").forEach((el) => { el.disabled = locked; });
    }
    const custField = $("customize-content")?.querySelector(".customize-field");
    if (custField) custField.classList.toggle("is-disabled", locked);
  }

  function afterCustomChange() {
    syncTextureColorState();
    if (state.custom.effects.shadowOn && state.custom.effects.shadowOpacity > 0 && state.detail.bg === "dark") {
      setPreviewBackground("light");
    }
    refreshDetailPreview();
    renderCodePreview();
    saveCustomization();
  }

  function updateGradientPreview() {
    const strip = $("grad-preview");
    if (!strip) return;
    const g = state.custom.gradient;
    const stopsCss = g.stops.map((stop) => `${stop.c} ${clampNum(stop.p, 0, 100)}%`).join(", ");
    strip.style.background = g.projection === "radial"
      ? `radial-gradient(circle at ${clampNum(g.cx, 0, 100)}% ${clampNum(g.cy, 0, 100)}%, ${stopsCss})`
      : `linear-gradient(${clampNum(g.angle, 0, 360)}deg, ${stopsCss})`;
  }

  function renderGradientStops() {
    const wrap = $("gradient-stops");
    if (!wrap) return;
    wrap.innerHTML = state.custom.gradient.stops.map((stop, index) => `
      <div class="grad-stop-row">
        <input type="color" value="${escapeHtml(stop.c)}" data-stop-idx="${index}" aria-label="Stop ${index + 1} color" title="Stop color">
        <input type="number" class="grad-stop-pos" min="0" max="100" value="${clampNum(stop.p, 0, 100)}" data-stop-pos="${index}" aria-label="Stop ${index + 1} position %" title="Stop position %">
        ${state.custom.gradient.stops.length > 2 ? `<button type="button" class="grad-remove" data-stop-del="${index}" title="Remove stop">&times;</button>` : `<span class="grad-remove-spacer"></span>`}
      </div>`).join("");
  }

  function setCustomControl(id, value, format) {
    const el = document.getElementById(id);
    if (el) el.value = value;
    const out = document.getElementById(`${id}-val`);
    if (!out) return;
    out.textContent = format ? format(value) : value;
  }

  function bindCustomSlider(id, apply, format) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", () => {
      apply(Number(el.value));
      const out = document.getElementById(`${id}-val`);
      if (out && format) out.textContent = format(el.value);
      afterCustomChange();
    });
  }

  const ROUNDNESS_NAMES = ["Soft", "Round", "Medium", "Sharp"];
  const roundnessFromSlider = (v) => ROUNDNESS_NAMES[clampNum(v, 0, 3)] || "round";

  function syncCustomizationUi() {
    const c = state.custom;
    ui().qsa("#fill-mode-row .format-btn").forEach((node) => node.classList.toggle("active", (node.dataset.fillMode === "gradient") === c.gradient.on));
    $("gradient-controls").classList.toggle("hidden", !c.gradient.on);
    ui().qsa("[data-projection]").forEach((node) => node.classList.toggle("active", node.dataset.projection === c.gradient.projection));
    $("grad-radial-rows").classList.toggle("hidden", c.gradient.projection !== "radial");
    setCustomControl("grad-angle", c.gradient.angle, (v) => `${v}°`);
    setCustomControl("grad-cx", c.gradient.cx);
    setCustomControl("grad-cy", c.gradient.cy);
    setCustomControl("grad-r", c.gradient.r);
    renderGradientStops();
    updateGradientPreview();

    ui().qsa("[data-flip]").forEach((node) => node.classList.toggle("active", node.dataset.flip === "h" ? c.effects.flipH : c.effects.flipV));
    $("fx-shadow-toggle").classList.toggle("active", c.effects.shadowOn);
    $("fx-shadow-controls").classList.toggle("hidden", !c.effects.shadowOn);
    setCustomControl("fx-rot", c.effects.rotation, (v) => `${v}°`);
    setCustomControl("fx-blur", c.effects.blur, (v) => `${Number(v).toFixed(1)}px`);
    setCustomControl("fx-noise", c.effects.noise, (v) => `${v}`);
    setCustomControl("fx-sh-op", c.effects.shadowOpacity, (v) => `${v}`);
    setCustomControl("fx-sh-blur", c.effects.shadowBlur, (v) => `${v}`);
    setCustomControl("fx-sh-x", c.effects.shadowX, (v) => `${v}`);
    setCustomControl("fx-sh-y", c.effects.shadowY, (v) => `${v}`);

    ui().qsa("[data-texture]").forEach((node) => node.classList.toggle("active", node.dataset.texture === (c.effects.texture || "none")));
    setCustomControl("tex-op", c.effects.textureOpacity ?? 30, (v) => `${v}`);
    const roundIdx = Math.max(0, ROUNDNESS_NAMES.indexOf(c.effects.roundness || "round"));
    setCustomControl("fx-round", roundIdx === -1 ? 1 : roundIdx, (v) => roundnessFromSlider(v));

    ui().qsa("[data-anim]").forEach((node) => node.classList.toggle("active", node.dataset.anim === (c.motion.on ? c.motion.type : "off")));
    setCustomControl("anim-dur", c.motion.duration, (v) => `${Number(v).toFixed(1)}s`);
    $("anim-loop").classList.toggle("active", c.motion.loop);
    ui().qsa("[data-ease]").forEach((node) => node.classList.toggle("active", node.dataset.ease === c.motion.easing));
    syncTextureColorState();
  }

  function resetCustomization() {
    state.custom = customDefaults();
    saveCustomization();
    syncCustomizationUi();
    afterCustomChange();
    ui().toast("Custom styles reset", "success");
  }

  function bindCustomSliderSafe(id, apply, format) {
    bindCustomSlider(id, apply, format);
  }
  function bindCustomizationEvents() {
    ui().qsa("#fill-mode-row .format-btn").forEach((btn) => btn.addEventListener("click", () => {
      state.custom.gradient.on = btn.dataset.fillMode === "gradient";
      ui().qsa("#fill-mode-row .format-btn").forEach((node) => node.classList.toggle("active", node === btn));
      $("gradient-controls").classList.toggle("hidden", !state.custom.gradient.on);
      afterCustomChange();
    }));

    ui().qsa("[data-projection]").forEach((btn) => btn.addEventListener("click", () => {
      state.custom.gradient.projection = btn.dataset.projection;
      ui().qsa("[data-projection]").forEach((node) => node.classList.toggle("active", node === btn));
      $("grad-radial-rows").classList.toggle("hidden", btn.dataset.projection !== "radial");
      updateGradientPreview();
      afterCustomChange();
    }));

    bindCustomSlider("grad-angle", (v) => { state.custom.gradient.angle = v; }, (v) => `${v}°`);
    bindCustomSlider("grad-cx", (v) => { state.custom.gradient.cx = v; }, (v) => `${v}`);
    bindCustomSlider("grad-cy", (v) => { state.custom.gradient.cy = v; }, (v) => `${v}`);
    bindCustomSlider("grad-r", (v) => { state.custom.gradient.r = v; }, (v) => `${v}`);
    bindCustomSlider("fx-rot", (v) => { state.custom.effects.rotation = v; }, (v) => `${v}°`);
    bindCustomSlider("fx-blur", (v) => { state.custom.effects.blur = v; }, (v) => `${Number(v).toFixed(1)}px`);
    bindCustomSlider("fx-noise", (v) => { state.custom.effects.noise = v; }, (v) => `${v}`);
    bindCustomSlider("fx-sh-op", (v) => { state.custom.effects.shadowOpacity = v; }, (v) => `${v}`);
    bindCustomSlider("fx-sh-blur", (v) => { state.custom.effects.shadowBlur = v; }, (v) => `${v}`);
    bindCustomSlider("fx-sh-x", (v) => { state.custom.effects.shadowX = v; }, (v) => `${v}`);
    bindCustomSlider("fx-sh-y", (v) => { state.custom.effects.shadowY = v; }, (v) => `${v}`);
    bindCustomSlider("anim-dur", (v) => { state.custom.motion.duration = v; }, (v) => `${Number(v).toFixed(1)}s`);
    bindCustomSlider("tex-op", (v) => { state.custom.effects.textureOpacity = v; }, (v) => `${v}`);

    ui().qsa("[data-texture]").forEach((btn) => btn.addEventListener("click", () => {
      state.custom.effects.texture = btn.dataset.texture;
      ui().qsa("[data-texture]").forEach((node) => node.classList.toggle("active", node === btn));
      afterCustomChange();
    }));

    bindCustomSlider("fx-round", (v) => { state.custom.effects.roundness = roundnessFromSlider(v); }, (v) => roundnessFromSlider(v));

    $("grad-add-stop").addEventListener("click", () => {
      const stops = state.custom.gradient.stops;
      if (stops.length >= 5) {
        ui().toast("Maximum 5 gradient stops", "info");
        return;
      }
      let insertAt = stops.length;
      let largestGap = -1;
      for (let i = 0; i < stops.length - 1; i += 1) {
        const gap = stops[i + 1].p - stops[i].p;
        if (gap > largestGap) {
          largestGap = gap;
          insertAt = i + 1;
        }
      }
      stops.splice(insertAt, 0, { c: stops[0].c, p: Math.round((stops[insertAt - 1].p + stops[insertAt].p) / 2) });
      renderGradientStops();
      updateGradientPreview();
      afterCustomChange();
    });

    $("gradient-stops").addEventListener("input", (event) => {
      const colorIdx = event.target.dataset.stopIdx;
      if (colorIdx != null) {
        state.custom.gradient.stops[Number(colorIdx)].c = event.target.value;
        updateGradientPreview();
        afterCustomChange();
        return;
      }
      const posIdx = event.target.dataset.stopPos;
      if (posIdx != null) {
        state.custom.gradient.stops[Number(posIdx)].p = clampNum(event.target.value, 0, 100);
        updateGradientPreview();
        afterCustomChange();
      }
    });

    $("gradient-stops").addEventListener("click", (event) => {
      const del = event.target.closest("[data-stop-del]");
      if (!del || state.custom.gradient.stops.length <= 2) return;
      state.custom.gradient.stops.splice(Number(del.dataset.stopDel), 1);
      renderGradientStops();
      updateGradientPreview();
      afterCustomChange();
    });

    ui().qsa("[data-flip]").forEach((btn) => btn.addEventListener("click", () => {
      if (btn.dataset.flip === "h") state.custom.effects.flipH = !state.custom.effects.flipH;
      else state.custom.effects.flipV = !state.custom.effects.flipV;
      btn.classList.toggle("active");
      afterCustomChange();
    }));

    $("fx-shadow-toggle").addEventListener("click", () => {
      state.custom.effects.shadowOn = !state.custom.effects.shadowOn;
      $("fx-shadow-toggle").classList.toggle("active", state.custom.effects.shadowOn);
      $("fx-shadow-controls").classList.toggle("hidden", !state.custom.effects.shadowOn);
      afterCustomChange();
    });

    ui().qsa("[data-anim]").forEach((btn) => btn.addEventListener("click", () => {
      const type = btn.dataset.anim;
      state.custom.motion.on = type !== "off";
      if (type !== "off") state.custom.motion.type = type;
      ui().qsa("[data-anim]").forEach((node) => node.classList.toggle("active", node === btn));
      afterCustomChange();
    }));

    $("anim-loop").addEventListener("click", () => {
      state.custom.motion.loop = !state.custom.motion.loop;
      $("anim-loop").classList.toggle("active", state.custom.motion.loop);
      afterCustomChange();
    });

    ui().qsa("[data-ease]").forEach((btn) => btn.addEventListener("click", () => {
      state.custom.motion.easing = btn.dataset.ease;
      ui().qsa("[data-ease]").forEach((node) => node.classList.toggle("active", node === btn));
      afterCustomChange();
    }));

    $("fx-reset").addEventListener("click", resetCustomization);

    syncCustomizationUi();
  }

  function renderMatches(icon) {
    const base = window.IconStashSearch.baseName(icon.name);
    const matches = Array.from(state.icons.values())
      .filter((candidate) => candidate.id !== icon.id && window.IconStashSearch.baseName(candidate.name) === base)
      .slice(0, 8);
    els.dpMatches.innerHTML = matches.length ? matches.map((candidate, index) => `
      <div class="match-card-wrapper" style="display: flex; flex-direction: column; gap: 4px; align-items: center; min-width: 0;">
        <button class="match-card" data-icon-id="${candidate.id}" title="${escapeHtml(candidate.library)}" style="animation-delay:${index * 40}ms; width: 100%; margin: 0;">
          ${iconTools().renderSVG(candidate, { title: candidate.library })}
        </button>
        <span style="color: var(--text-muted); font-size: 11px; text-align: center; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; width: 100%;" title="${escapeHtml(candidate.library)}">${escapeHtml(candidate.library)}</span>
      </div>
    `).join("") : '<span class="muted">No similar icons in other libraries.</span>';
  }

  function highlightCode(code, format) {
    if (!code) return "";
    let escaped = escapeHtml(code);
    
    if (format === "jsx" || format === "svelte" || format === "angular" || format === "css" || format === "vue") {
      escaped = escaped.replace(/(['"])(.*?)\1/g, '<span class="code-str">$1$2$1</span>');
      escaped = escaped.replace(/(\/\/.*)/g, '<span class="code-cmt">$1</span>');
      escaped = escaped.replace(/(&lt;!--.*?--&gt;)/g, '<span class="code-cmt">$1</span>');
      escaped = escaped.replace(/\b(import|from|export|let|const|class|return|default|template|script)\b/g, '<span class="code-kw">$1</span>');
    } else {
      escaped = escaped.replace(/(&lt;!--.*?--&gt;)/g, '<span class="code-cmt">$1</span>');
      escaped = escaped.replace(/(&quot;.*?&quot;)/g, '<span class="code-str">$1</span>');
      escaped = escaped.replace(/(&#39;.*?&#39;)/g, '<span class="code-str">$1</span>');
      escaped = escaped.replace(/\b(svg|path|rect|circle|g|xmlns|viewBox|width|height|fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|style|class|role|aria-label)\b/g, '<span class="code-kw">$1</span>');
    }
    return escaped;
  }

  function renderCodePreview() {
    const icon = state.icons.get(state.currentIconId);
    if (!icon) return;
    els.dpCopyCode.disabled = false;
    const rawCode = iconTools().formatCode(icon, state.detail.format, detailRenderOptions());
    els.dpCodePreview.innerHTML = highlightCode(rawCode, state.detail.format);
  }

  function refreshDetailPreview(icon = state.icons.get(state.currentIconId)) {
    if (!icon || !els.dpPreview) return;
    els.dpPreview.innerHTML = iconTools().renderSVG(icon, detailRenderOptions());
    const svg = els.dpPreview.querySelector("svg");
    if (svg) {
      svg.style.width = `${state.detail.size}px`;
      svg.style.height = `${state.detail.size}px`;
      // Wood / metal render with their own material colour; never re-apply
      // the chosen colour on top of the rendered SVG.
      if (!iconTools().textureUsesMaterial(state.custom.effects.texture)) {
        svg.style.color = state.detail.color;
      }
      svg.setAttribute("stroke-width", String(state.detail.strokeWidth));
    }
  }

  function setDetailColor(color) {
    state.detail.color = color;
    if (els.dpColorInput.value !== color) els.dpColorInput.value = color;
    refreshDetailPreview();
    renderCodePreview();
    syncQuickActions();
    applyCustomColorEverywhere(color);
  }

  function applyCustomColorEverywhere(color) {
    state.customColor = color;
    [els.iconGrid, els.trendingIcons].forEach((container) => {
      if (!container) return;
      container.style.setProperty("--custom-icon-color", color);
      container.classList.add("customized-preview-color");
    });
    if (els.custColorHex) els.custColorHex.value = color;
    if (els.custColorWheel) els.custColorWheel.value = color;
  }

  function setDetailSize(size) {
    state.detail.size = Math.max(16, Math.min(512, Number(size) || 128));
    els.dpSizeSlider.value = state.detail.size;
    els.dpExactSize.value = state.detail.size;
    els.dpSizeVal.textContent = `${state.detail.size}px`;
    refreshDetailPreview();
    renderCodePreview();
  }

  function setDetailStroke(width) {
    const next = Math.max(0.1, Math.min(3, Number(width) || 0.7));
    state.detail.strokeWidth = Math.round(next * 10) / 10;
    els.dpStrokeSlider.value = state.detail.strokeWidth;
    els.dpStrokeVal.textContent = `${state.detail.strokeWidth}px`;
    refreshDetailPreview();
    renderCodePreview();
  }

  function setPreviewBackground(type) {
    state.detail.bg = type;
    ui().qsa(".bg-toggle").forEach((button) => button.classList.toggle("active", button.dataset.bg === type));
    if (type === "light") {
      els.dpPreview.style.setProperty("background", "#ffffff", "important");
    } else if (type === "checkered") {
      const bgStyle = els.dpPreview.style;
      bgStyle.setProperty("background-color", "#e5e5f7", "important");
      bgStyle.setProperty("background-image", "linear-gradient(45deg,#bbb 25%,transparent 25%),linear-gradient(-45deg,#bbb 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#bbb 75%),linear-gradient(-45deg,transparent 75%,#bbb 75%)", "important");
      bgStyle.setProperty("background-size", "20px 20px", "important");
      bgStyle.setProperty("background-position", "0 0,0 10px,10px -10px,-10px 0", "important");
    } else {
      els.dpPreview.style.setProperty("background", "#0a0a0a", "important");
    }
  }

  async function copyCurrentCode(button) {
    const text = els.dpCodePreview.textContent;
    await iconTools().copyText(text);
    ui().successButton(button || els.dpCopyCode, state.detail.format === "svg" ? "Copied!" : "Copied!");
    ui().toast("Copied to clipboard", "success");
  }

  async function copyIconSvg(icon, button) {
    await iconTools().copyText(iconTools().renderSVG(icon, detailRenderOptions()));
    ui().successButton(button, "Copied");
    ui().toast("SVG copied", "success");
  }

  async function downloadPng(icon, size = 512) {
    ui().toast(`Generating ${size}px PNG`, "info");
    await iconTools().exportPNG(icon, size, detailRenderOptions());
    ui().toast("PNG downloaded", "success");
  }

  async function downloadZip(icons, options = {}) {
    if (!icons.length) return;
    ui().toast(`Packaging ${Math.min(icons.length, 200)} icons`, "info");
    await iconTools().exportZIP(icons, { ...detailRenderOptions(), ...options });
    ui().toast("ZIP downloaded", "success");
  }

  function renderCollections() {
    const collections = window.IconStashCollections.all();
    els.collectionBadge.textContent = String(window.IconStashCollections.count());
    els.collectionBadge.classList.toggle("hidden", window.IconStashCollections.count() === 0);
    els.collectionsList.innerHTML = collections.map((collection) => {
      const previews = collection.icons.map((id) => state.icons.get(id)).filter(Boolean);
      return `<article class="collection-row" data-collection-id="${collection.id}">
        <div class="collection-row-info">
          <h3 class="collection-name-title">${escapeHtml(collection.name)}</h3>
          <p class="muted">${collection.icons.length} icons</p>
          <div class="collection-preview">${previews.map((icon) => `
            <span class="mini-icon">
              ${iconTools().renderSVG(icon)}
              <button class="remove-mini-icon-btn" data-icon-id="${icon.id}" title="Remove from collection">&times;</button>
            </span>
          `).join("")}</div>
        </div>
        <div class="collection-actions-group">
          <div class="actions-primary">
            <button class="glass-btn text-btn" data-collection-action="rename">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></svg>
              <span>Rename</span>
            </button>
            <button class="gradient-btn text-btn" data-collection-action="zip">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              <span>Download ZIP</span>
            </button>
            <button class="gradient-btn text-btn" data-collection-action="png-zip">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              <span>Download PNG ZIP</span>
            </button>
            ${collection.id !== "favorites" ? `
            <button class="glass-btn delete-btn" data-collection-action="delete" title="Delete Collection">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>
            </button>` : ""}
          </div>
          <div class="actions-exports">
            <span class="export-label">Developer Exports</span>
            <div class="export-buttons">
              <button class="glass-btn mini-export-btn" data-collection-action="react" title="Export React JSX components">React JSX</button>
              <button class="glass-btn mini-export-btn" data-collection-action="vue" title="Export Vue component snippets">Vue</button>
              <button class="glass-btn mini-export-btn" data-collection-action="sprite" title="Export SVG Symbol Sprite">SVG Sprite</button>
              <button class="glass-btn mini-export-btn" data-collection-action="css" title="Export CSS mask-image sprite">CSS Sprite</button>
              <button class="glass-btn mini-export-btn" data-collection-action="json" title="Export JSON list of icon data">JSON list</button>
            </div>
          </div>
        </div>
      </article>`;
    }).join("");
  }

  function renderCompare(icon) {
    const toolbar = document.querySelector(".compare-toolbar");
    if (toolbar) toolbar.style.display = "flex";
    
    const base = window.IconStashSearch.baseName(icon.name);
    const matches = Array.from(state.icons.values()).filter((candidate) => window.IconStashSearch.baseName(candidate.name) === base).slice(0, 80);
    els.compareTitle.textContent = `${icon.name} - across ${matches.length} libraries`;
    els.compareGrid.innerHTML = matches.map((candidate) => `<button class="compare-item" data-icon-id="${candidate.id}" title="${escapeHtml(candidate.library)}">
      ${iconTools().renderSVG(candidate, { color: state.detail.color, strokeWidth: state.detail.strokeWidth, gradient: state.custom.gradient, title: candidate.library })}
      <span>${escapeHtml(candidate.library)}<br>${escapeHtml(candidate.style)}</span>
    </button>`).join("");
    els.compareDownload.onclick = () => downloadZip(matches);
    ui().openModal("compare-modal");
  }

  function renderComparePlaceholder() {
    const toolbar = document.querySelector(".compare-toolbar");
    if (toolbar) toolbar.style.display = "none";
    
    els.compareTitle.textContent = "Compare Mode";
    els.compareGrid.innerHTML = `
      <div class="compare-placeholder-card">
        <div class="placeholder-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3H3v4M21 7V3h-4M3 17v4h4M17 21h4v-4M8 8l8 8M16 8l-8 8"/></svg>
        </div>
        <h3>Audit & Compare Across Libraries</h3>
        <p class="placeholder-desc">Compare Mode lets you cross-examine the exact same icon across all 80+ loaded icon libraries (e.g. Lucide, Feather, FontAwesome, etc.) in real-time. Customize stroke weights, colors, compare layouts, and download the full matching bundle in one click.</p>
        
        <div class="placeholder-steps">
          <div class="placeholder-step">
            <span class="step-badge">1</span>
            <div>
              <h4>Select an Icon</h4>
              <p>Close this modal and click any icon card in the main grid to view its details.</p>
            </div>
          </div>
          <div class="placeholder-step">
            <span class="step-badge">2</span>
            <div>
              <h4>Click Compare Mode</h4>
              <p>With the icon open, click the Compare Mode button (crosshair) in the top-right header.</p>
            </div>
          </div>
          <div class="placeholder-step">
            <span class="step-badge">3</span>
            <div>
              <h4>Audit and Download</h4>
              <p>Customize stroke widths, check contrast, and download all matching styles at once.</p>
            </div>
          </div>
        </div>
        
        <button class="gradient-btn close-compare-btn" id="close-compare-placeholder">Start Browsing Icons</button>
      </div>
    `;
    
    // Bind the start browsing button
    const closeBtn = document.getElementById("close-compare-placeholder");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        ui().closeModals();
      });
    }
    
    ui().openModal("compare-modal");
  }

  function updateBulkBar() {
    const count = state.selectedIcons.size;
    els.bulkBar.classList.toggle("hidden", count === 0);
    ui().animateNumber(els.bulkNum, count, 300);
  }

  function toggleSelect(id) {
    if (state.selectedIcons.has(id)) state.selectedIcons.delete(id);
    else state.selectedIcons.add(id);
    updateBulkBar();
    if (!state.prerender.active) updateVirtualScroll(true);
  }

  function focusRelative(delta) {
    if (!state.filteredIcons.length) return;
    state.focusedIndex = Math.max(0, Math.min(state.filteredIcons.length - 1, state.focusedIndex + delta));
    let targetTop;
    const groupedTop = isGroupedSearchMode() ? groupedRowTopForIcon(state.focusedIndex) : null;
    if (groupedTop != null) {
      targetTop = groupedTop;
    } else {
      const row = Math.floor(state.focusedIndex / state.cols);
      targetTop = row * (state.rowHeight + 8);
    }
    if (targetTop < els.gridContainer.scrollTop || targetTop > els.gridContainer.scrollTop + els.gridContainer.clientHeight - state.rowHeight) {
      els.gridContainer.scrollTo({ top: Math.max(0, targetTop - state.rowHeight), behavior: "smooth" });
    }
    updateVirtualScroll(true);
    // Move real DOM focus, not just the highlight ring, so the card is announced
    // by screen readers and Tab continues from the right place.
    const icon = state.filteredIcons[state.focusedIndex];
    if (icon) {
      const card = els.iconGrid.querySelector(`[data-id="${CSS.escape(icon.id)}"]`);
      if (card) card.focus({ preventScroll: true });
    }
  }

  function focusedIcon() {
    return state.filteredIcons[state.focusedIndex] || state.filteredIcons[0];
  }

  function showCollectionSelector(anchor, iconIds, onComplete) {
    const ids = Array.isArray(iconIds) ? iconIds : [iconIds];
    if (ids.length === 0) return;

    // Remove any existing popovers
    const existing = document.querySelector(".collection-popover");
    if (existing) existing.remove();

    // Create the popover element
    const popover = document.createElement("div");
    popover.className = "collection-popover glass-panel";
    
    const collections = window.IconStashCollections.all();
    
    let html = `<div class="popover-header">Add to Collection</div>`;
    
    collections.forEach(col => {
      const hasAll = ids.every(id => col.icons.includes(id));
      const statusIcon = hasAll ? "âœ“" : "";
      html += `
        <button class="popover-item" data-id="${col.id}">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" class="popover-folder-icon"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
          <span class="col-name">${escapeHtml(col.name)}</span>
          <span class="col-check">${statusIcon}</span>
        </button>
      `;
    });
    
    html += `
      <div class="popover-divider"></div>
      <button class="popover-item create-new">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        <span>Create New Folder</span>
      </button>
    `;
    
    popover.innerHTML = html;
    document.body.appendChild(popover);
    
    const rect = anchor.getBoundingClientRect();
    const popoverWidth = 200;
    
    let top = rect.bottom + window.scrollY + 6;
    let left = rect.left + window.scrollX + (rect.width / 2) - (popoverWidth / 2);
    
    if (left < 10) left = 10;
    if (left + popoverWidth > window.innerWidth - 10) {
      left = window.innerWidth - popoverWidth - 10;
    }
    
    // Position check: if it goes below screen height, place it above
    const popoverHeight = 160; // approximate
    if (rect.bottom + popoverHeight > window.innerHeight && rect.top - popoverHeight > 0) {
      top = rect.top + window.scrollY - popoverHeight - 6;
    }
    
    popover.style.top = `${top}px`;
    popover.style.left = `${left}px`;
    popover.style.width = `${popoverWidth}px`;
    
    popover.querySelectorAll(".popover-item").forEach(item => {
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        if (item.classList.contains("create-new")) {
          const name = prompt("Enter new folder name:");
          if (name && name.trim()) {
            const col = window.IconStashCollections.create(name);
            window.IconStashCollections.addIcons(col.id, ids);
            ui().toast(`Created "${col.name}" & added ${ids.length} icon(s)`, "success");
            renderCollections();
            if (onComplete) onComplete(col.id);
            popover.remove();
          }
        } else {
          const colId = item.dataset.id;
          const col = window.IconStashCollections.getCollection(colId);
          if (col) {
            window.IconStashCollections.addIcons(colId, ids);
            ui().toast(`Added ${ids.length} icon(s) to "${col.name}"`, "success");
            renderCollections();
            if (onComplete) onComplete(colId);
            popover.remove();
          }
        }
      });
    });
    
    popover.addEventListener("click", (e) => e.stopPropagation());
    
    const closePopover = () => {
      popover.remove();
      document.removeEventListener("click", closePopover);
      window.removeEventListener("scroll", closePopover, true);
    };
    
    setTimeout(() => {
      document.addEventListener("click", closePopover);
      window.addEventListener("scroll", closePopover, true);
    }, 10);
  }

  function debounce(fn, delay) {
    let timer;
    return function(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function updateNavActiveState() {
    const isCompare = els.compareToggle?.classList.contains("active");
    const isCollections = document.getElementById("collections-modal") && !document.getElementById("collections-modal").classList.contains("hidden");
    
    const iconsBtn = document.getElementById("nav-icons-btn");
    const compareBtn = els.compareToggle;
    const favsBtn = els.collectionsToggle;
    
    if (iconsBtn) iconsBtn.classList.remove("active");
    if (compareBtn) compareBtn.classList.remove("active");
    if (favsBtn) favsBtn.classList.remove("active");
    
    if (isCompare) {
      if (compareBtn) compareBtn.classList.add("active");
    } else if (isCollections) {
      if (favsBtn) favsBtn.classList.add("active");
    } else {
      if (iconsBtn) iconsBtn.classList.add("active");
    }
  }

  // ===== Draw your own icon =====
  const DRAW_DRAFT_KEY = "iconstash-draw-draft";
  const DRAW_GRID_MODES = ["lines", "dots", "off"];
  const draw = {
    tool: "pen",
    paths: [],
    color: "#C1DD2D",
    strokeWidth: 2,
    gridMode: "lines",
    fillMode: false,
    snap: false,
    pngSize: 256,
    showRef: false,
    refIconId: "",
    active: null,
    beforeSnapshot: null,
    eraseChanged: false,
    undoStack: [],
    redoStack: [],
    draftLoaded: false
  };

  function drawRound(value) {
    return Math.round(value * 100) / 100;
  }

  function drawPointFromEvent(event) {
    const canvas = $("draw-canvas");
    const rect = canvas.getBoundingClientRect();
    let x = ((event.clientX - rect.left) / rect.width) * 24;
    let y = ((event.clientY - rect.top) / rect.height) * 24;
    if (draw.snap) {
      x = Math.round(x * 2) / 2;
      y = Math.round(y * 2) / 2;
    }
    return {
      x: drawRound(Math.min(24, Math.max(0, x))),
      y: drawRound(Math.min(24, Math.max(0, y)))
    };
  }

  function drawPushUndo(snapshot) {
    draw.undoStack.push(snapshot);
    if (draw.undoStack.length > 80) draw.undoStack.shift();
    draw.redoStack.length = 0;
  }

  function drawSnapshot() {
    return JSON.stringify(draw.paths);
  }

  function drawSimplify(points, tolerance) {
    if (points.length <= 2) return points.slice();
    const sqSegDist = (p, a, b) => {
      let x = a.x, y = a.y, dx = b.x - x, dy = b.y - y;
      if (dx !== 0 || dy !== 0) {
        const t = ((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy);
        if (t > 1) { x = b.x; y = b.y; }
        else if (t > 0) { x += dx * t; y += dy * t; }
      }
      dx = p.x - x; dy = p.y - y;
      return dx * dx + dy * dy;
    };
    const tolSq = tolerance * tolerance;
    const keep = new Array(points.length).fill(false);
    keep[0] = true;
    keep[points.length - 1] = true;
    const stack = [[0, points.length - 1]];
    while (stack.length) {
      const range = stack.pop();
      const first = range[0], last = range[1];
      let maxDist = -1, index = -1;
      for (let i = first + 1; i < last; i += 1) {
        const dist = sqSegDist(points[i], points[first], points[last]);
        if (dist > maxDist) { maxDist = dist; index = i; }
      }
      if (maxDist > tolSq && index > 0) {
        keep[index] = true;
        stack.push([first, index], [index, last]);
      }
    }
    return points.filter((_, i) => keep[i]);
  }

  function drawPointsToSmoothPath(points) {
    const r = drawRound;
    if (points.length === 1) return "M " + r(points[0].x) + " " + r(points[0].y) + " L " + r(points[0].x + 0.01) + " " + r(points[0].y);
    if (points.length === 2) return "M " + r(points[0].x) + " " + r(points[0].y) + " L " + r(points[1].x) + " " + r(points[1].y);
    let d = "M " + r(points[0].x) + " " + r(points[0].y);
    for (let i = 0; i < points.length - 1; i += 1) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      d += " C " + r(c1x) + " " + r(c1y) + ", " + r(c2x) + " " + r(c2y) + ", " + r(p2.x) + " " + r(p2.y);
    }
    return d;
  }

  function drawConstrain(start, end, shiftKey, tool) {
    if (!shiftKey) return end;
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    if (tool === "line") {
      const angle = Math.atan2(dy, dx);
      const snapped = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
      const len = Math.hypot(dx, dy);
      return { x: drawRound(start.x + Math.cos(snapped) * len), y: drawRound(start.y + Math.sin(snapped) * len) };
    }
    const size = Math.max(Math.abs(dx), Math.abs(dy));
    return { x: drawRound(start.x + Math.sign(dx || 1) * size), y: drawRound(start.y + Math.sign(dy || 1) * size) };
  }

  function drawShapePath(tool, a, b) {
    const r = drawRound;
    if (tool === "rect") {
      const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
      const w = Math.max(0.01, Math.abs(b.x - a.x)), h = Math.max(0.01, Math.abs(b.y - a.y));
      return "M " + r(x) + " " + r(y) + " H " + r(x + w) + " V " + r(y + h) + " Z";
    }
    if (tool === "ellipse") {
      const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      const rx = Math.max(0.01, Math.abs(b.x - a.x) / 2), ry = Math.max(0.01, Math.abs(b.y - a.y) / 2);
      return "M " + r(cx - rx) + " " + r(cy) + " A " + r(rx) + " " + r(ry) + " 0 1 1 " + r(cx + rx) + " " + r(cy) + " A " + r(rx) + " " + r(ry) + " 0 1 1 " + r(cx - rx) + " " + r(cy) + " Z";
    }
    return "M " + r(a.x) + " " + r(a.y) + " L " + r(b.x) + " " + r(b.y);
  }

  function drawSetPreview(dAttr, filled = false) {
    const preview = $("draw-preview");
    preview.setAttribute("d", dAttr || "");
    preview.setAttribute("stroke", draw.color);
    preview.setAttribute("stroke-width", draw.strokeWidth);
    preview.setAttribute("fill", filled ? draw.color : "none");
    preview.setAttribute("opacity", filled ? "0.5" : "1");
  }

  function drawRenderShapes() {
    $("draw-shapes").innerHTML = draw.paths.map((p, i) =>
      '<path data-draw-path="' + i + '" d="' + p.d + '" fill="' + (p.fill ? draw.color : "none") + '" stroke="' + draw.color + '" stroke-width="' + draw.strokeWidth + '" stroke-linecap="round" stroke-linejoin="round" ' + (p.fill ? 'paint-order="fill stroke" ' : '') + '></path>'
    ).join("");
    $("draw-status").textContent = draw.paths.length + (draw.paths.length === 1 ? " stroke" : " strokes");
    $("draw-undo").disabled = draw.undoStack.length === 0;
    $("draw-redo").disabled = draw.redoStack.length === 0;
    $("draw-clear").disabled = draw.paths.length === 0;
  }

  function drawBuildGrid() {
    const grid = $("draw-grid");
    const mode = draw.gridMode;
    let markup = "";
    if (mode === "dots") {
      markup =
        '<defs><pattern id="draw-dots" width="1" height="1" patternUnits="userSpaceOnUse">' +
        '<circle class="draw-grid-dot" cx="0.5" cy="0.5" r="0.08" stroke="none"></circle>' +
        '</pattern></defs>' +
        '<rect x="0" y="0" width="24" height="24" fill="url(#draw-dots)" stroke="none"></rect>';
    } else if (mode === "lines") {
      let lines = "";
      for (let i = 4; i < 24; i += 4) {
        lines += '<line class="draw-grid-line" x1="' + i + '" y1="0" x2="' + i + '" y2="24" vector-effect="non-scaling-stroke"></line>';
        lines += '<line class="draw-grid-line" x1="0" y1="' + i + '" x2="24" y2="' + i + '" vector-effect="non-scaling-stroke"></line>';
      }
      markup = lines;
    }
    if (mode !== "off") {
      markup +=
        '<line class="draw-grid-center" x1="12" y1="0" x2="12" y2="24" vector-effect="non-scaling-stroke"></line>' +
        '<line class="draw-grid-center" x1="0" y1="12" x2="24" y2="12" vector-effect="non-scaling-stroke"></line>';
    }
    grid.innerHTML = markup;
    grid.style.display = mode === "off" ? "none" : "";
  }

  function drawSetReference() {
    const layer = $("draw-reference");
    const icon = draw.refIconId ? state.icons.get(draw.refIconId) : null;
    layer.innerHTML = icon ? iconTools().renderSVG(icon) : "";
    layer.style.display = draw.showRef && icon ? "" : "none";
    $("draw-ref-toggle").disabled = !icon;
    $("draw-ref-toggle").classList.toggle("active", draw.showRef && Boolean(icon));
    $("draw-ref-label").textContent = draw.showRef && icon
      ? "Tracing: " + icon.library + " / " + icon.name
      : (icon ? "Trace the icon you have open" : "Open any icon first to trace it");
  }

  function drawSaveDraft() {
    try {
      localStorage.setItem(DRAW_DRAFT_KEY, JSON.stringify({
        paths: draw.paths,
        color: draw.color,
        strokeWidth: draw.strokeWidth,
        gridMode: draw.gridMode,
        fillMode: draw.fillMode,
        snap: draw.snap,
        pngSize: draw.pngSize
      }));
    } catch (error) { /* storage unavailable */ }
  }

  function drawLoadDraft() {
    try {
      const raw = localStorage.getItem(DRAW_DRAFT_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.paths)) draw.paths = saved.paths.filter((p) => p && typeof p.d === "string");
      if (typeof saved.color === "string") draw.color = saved.color;
      if (Number.isFinite(saved.strokeWidth)) draw.strokeWidth = saved.strokeWidth;
      if (DRAW_GRID_MODES.includes(saved.gridMode)) draw.gridMode = saved.gridMode;
      if (typeof saved.fillMode === "boolean") draw.fillMode = saved.fillMode;
      if (typeof saved.snap === "boolean") draw.snap = saved.snap;
      if (Number.isFinite(saved.pngSize) && saved.pngSize > 0) draw.pngSize = saved.pngSize;
    } catch (error) { /* corrupted draft */ }
  }

  function drawUndo() {
    if (!draw.undoStack.length) return;
    draw.redoStack.push(drawSnapshot());
    draw.paths = JSON.parse(draw.undoStack.pop());
    drawRenderShapes();
    drawSaveDraft();
  }

  function drawRedo() {
    if (!draw.redoStack.length) return;
    draw.undoStack.push(drawSnapshot());
    draw.paths = JSON.parse(draw.redoStack.pop());
    drawRenderShapes();
    drawSaveDraft();
  }

  function drawEraseAt(event) {
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    const pathEl = hit && hit.closest ? hit.closest("[data-draw-path]") : null;
    if (!pathEl) return;
    const idx = Number(pathEl.dataset.drawPath);
    if (Number.isNaN(idx) || !draw.paths[idx]) return;
    draw.paths.splice(idx, 1);
    draw.eraseChanged = true;
    drawRenderShapes();
  }

  function drawCanvasDown(event) {
    if (event.button !== 0) return;
    if (draw.tool === "eraser") {
      draw.beforeSnapshot = drawSnapshot();
      draw.eraseChanged = false;
      drawEraseAt(event);
      return;
    }
    const pt = drawPointFromEvent(event);
    draw.active = { tool: draw.tool, start: pt, points: [pt], end: null };
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch (error) { /* capture unavailable */ }
  }

  function drawCanvasMove(event) {
    if (draw.tool === "eraser") {
      if (draw.beforeSnapshot != null) drawEraseAt(event);
      return;
    }
    // A move with no mouse button held is hover, never a stroke. This also
    // recovers safely if a pointerup was missed (e.g. release outside window).
    if (event.pointerType === "mouse" && (event.buttons & 1) === 0) {
      if (draw.active) { draw.active = null; drawSetPreview(""); }
      return;
    }
    const pt = drawPointFromEvent(event);
    if (!draw.active) return;
    const session = draw.active;
    if (session.tool === "pen") {
      const last = session.points[session.points.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) < 0.12) return;
      session.points.push(pt);
      drawSetPreview(session.points.map((p, i) => (i ? "L " : "M ") + p.x + " " + p.y).join(" "));
    } else {
      session.end = drawConstrain(session.start, pt, event.shiftKey, session.tool);
      const filled = draw.fillMode && (session.tool === "rect" || session.tool === "ellipse");
      drawSetPreview(drawShapePath(session.tool, session.start, session.end), filled);
    }
  }

  function drawCanvasUp() {
    if (draw.tool === "eraser") {
      if (draw.beforeSnapshot != null) {
        if (draw.eraseChanged) { drawPushUndo(draw.beforeSnapshot); drawSaveDraft(); }
        draw.beforeSnapshot = null;
        draw.eraseChanged = false;
      }
      return;
    }
    if (!draw.active) return;
    const session = draw.active;
    draw.active = null;
    drawSetPreview("");
    let dAttr = "";
    if (session.tool === "pen") {
      const pts = drawSimplify(session.points, 0.15);
      dAttr = drawPointsToSmoothPath(pts);
    } else if (session.end) {
      dAttr = drawShapePath(session.tool, session.start, session.end);
    }
    if (!dAttr) return;
    drawPushUndo(draw.beforeSnapshot != null ? draw.beforeSnapshot : drawSnapshot());
    draw.beforeSnapshot = null;
    const filled = session.tool === "rect" || session.tool === "ellipse" ? draw.fillMode : false;
    draw.paths.push({ d: dAttr, fill: filled });
    drawRenderShapes();
    drawSaveDraft();
  }

  function drawnIconObject() {
    return {
      id: "iconstash-drawn-icon",
      name: "drawn icon",
      librarySlug: "iconstash",
      style: "stroke",
      viewBox: "0 0 24 24",
      svgPath: draw.paths.map((p) => '<path d="' + p.d + '"' + (p.fill ? ' fill="currentColor" paint-order="fill stroke"' : '') + '></path>').join("")
    };
  }

  function drawExportOptions() {
    return { color: draw.color, strokeWidth: draw.strokeWidth, size: 24 };
  }

  async function drawCopySvg() {
    if (!draw.paths.length) { ui().toast("Draw something first", "info"); return; }
    const code = iconTools().formatCode(drawnIconObject(), "svg", drawExportOptions());
    await iconTools().copyText(code);
    ui().toast("Drawn icon copied as SVG", "success");
  }

  function drawDownloadSvg() {
    if (!draw.paths.length) { ui().toast("Draw something first", "info"); return; }
    const svg = iconTools().formatCode(drawnIconObject(), "svg", drawExportOptions());
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    iconTools().downloadBlob(blob, "iconstash-drawn-icon.svg");
    ui().toast("SVG downloaded", "success");
  }

  async function drawDownloadPng() {
    if (!draw.paths.length) { ui().toast("Draw something first", "info"); return; }
    ui().toast("Generating " + draw.pngSize + "px PNG", "info");
    await iconTools().exportPNG(drawnIconObject(), draw.pngSize, drawExportOptions());
    ui().toast("PNG downloaded", "success");
  }

  function drawSyncToolbar() {
    ui().qsa(".draw-tool[data-dtool]").forEach((btn) => btn.classList.toggle("active", btn.dataset.dtool === draw.tool));
    $("draw-canvas").classList.toggle("erasing", draw.tool === "eraser");
    const gridBtn = $("draw-grid-toggle");
    gridBtn.classList.toggle("active", draw.gridMode !== "off");
    gridBtn.title = "Grid: " + draw.gridMode + " — click to cycle Lines / Dots / Off (G)";
    $("draw-grid-label").textContent = draw.gridMode;
    $("draw-fill-toggle").classList.toggle("active", draw.fillMode);
    $("draw-snap-toggle").classList.toggle("active", draw.snap);
    $("draw-width").value = draw.strokeWidth;
    $("draw-width-val").textContent = draw.strokeWidth;
    $("draw-color").value = draw.color;
    $("draw-png-size").value = String(draw.pngSize);
    drawSetPreview($("draw-preview").getAttribute("d") || "");
  }

  function openDrawModal() {
    draw.refIconId = state.currentIconId || "";
    if (!draw.draftLoaded) {
      drawLoadDraft();
      draw.draftLoaded = true;
    }
    drawRenderShapes();
    drawSetReference();
    drawSyncToolbar();
    ui().openModal("draw-modal");
  }

  function initDraw() {
    drawBuildGrid();
    $("draw-open").addEventListener("click", openDrawModal);
    ui().qsa(".draw-tool[data-dtool]").forEach((btn) => btn.addEventListener("click", () => {
      draw.tool = btn.dataset.dtool;
      drawSyncToolbar();
    }));
    $("draw-ref-toggle").addEventListener("click", () => {
      draw.showRef = !draw.showRef;
      drawSetReference();
    });
    $("draw-grid-toggle").addEventListener("click", () => {
      const i = DRAW_GRID_MODES.indexOf(draw.gridMode);
      draw.gridMode = DRAW_GRID_MODES[(i + 1) % DRAW_GRID_MODES.length];
      drawBuildGrid();
      drawSyncToolbar();
      drawSaveDraft();
    });
    $("draw-fill-toggle").addEventListener("click", () => {
      draw.fillMode = !draw.fillMode;
      drawSyncToolbar();
      drawSaveDraft();
    });
    $("draw-snap-toggle").addEventListener("click", () => {
      draw.snap = !draw.snap;
      drawSyncToolbar();
      drawSaveDraft();
    });
    $("draw-undo").addEventListener("click", drawUndo);
    $("draw-redo").addEventListener("click", drawRedo);
    $("draw-clear").addEventListener("click", () => {
      if (!draw.paths.length) return;
      drawPushUndo(drawSnapshot());
      draw.paths = [];
      drawRenderShapes();
      drawSaveDraft();
    });
    $("draw-width").addEventListener("input", (event) => {
      draw.strokeWidth = Number(event.target.value) || 2;
      $("draw-width-val").textContent = draw.strokeWidth;
      drawRenderShapes();
      drawSyncToolbar();
      drawSaveDraft();
    });
    $("draw-color").addEventListener("input", (event) => {
      draw.color = event.target.value;
      drawRenderShapes();
      drawSyncToolbar();
      drawSaveDraft();
    });
    $("draw-png-size").addEventListener("change", (event) => {
      draw.pngSize = Number(event.target.value) || 256;
      drawSaveDraft();
    });
    const canvas = $("draw-canvas");
    canvas.addEventListener("pointerdown", drawCanvasDown);
    canvas.addEventListener("pointermove", drawCanvasMove);
    canvas.addEventListener("pointerup", drawCanvasUp);
    canvas.addEventListener("pointercancel", drawCanvasUp);
    window.addEventListener("pointerup", () => {
      if (draw.active) { draw.active = null; drawSetPreview(""); }
    });
    canvas.addEventListener("lostpointercapture", () => {
      if (draw.active) {
        draw.active = null;
        drawSetPreview("");
      }
    });
    $("draw-copy").addEventListener("click", drawCopySvg);
    $("draw-download-svg").addEventListener("click", drawDownloadSvg);
    $("draw-download-png").addEventListener("click", drawDownloadPng);
  }

  // ===== Mobile nav menu & sidebar helpers =====
  function setMobileSidebarOpen(open) {
    const bodyOpen = document.body.classList.toggle("sidebar-open", Boolean(open));
    const toggle = els.sidebarToggle || $("sidebar-toggle");
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(bodyOpen));
      const label = bodyOpen ? "Close filters" : "Open filters";
      toggle.setAttribute("aria-label", label);
      toggle.title = label;
    }
    return bodyOpen;
  }

  function closeNavMenu() {
    const btn = $("nav-menu-btn");
    const menu = $("nav-menu");
    if (menu) menu.classList.remove("open");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function initNavMenu() {
    const btn = $("nav-menu-btn");
    const menu = $("nav-menu");
    if (!btn || !menu || btn.dataset.bound === "1") return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      if (document.body.classList.contains("sidebar-open")) {
        setMobileSidebarOpen(false);
      }
      const open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (event) => {
      if (menu.classList.contains("open")) {
        if (!menu.contains(event.target) && !btn.contains(event.target)) {
          closeNavMenu();
        }
      }
      if (document.body.classList.contains("sidebar-open")) {
        const sidebar = els.sidebar || $("left-sidebar");
        const toggle = els.sidebarToggle || $("sidebar-toggle");
        if (
          sidebar &&
          !sidebar.contains(event.target) &&
          (!toggle || !toggle.contains(event.target)) &&
          !btn.contains(event.target)
        ) {
          setMobileSidebarOpen(false);
        }
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (menu.classList.contains("open")) {
          closeNavMenu();
        } else if (document.body.classList.contains("sidebar-open")) {
          setMobileSidebarOpen(false);
        }
      }
    });
    ui().qsa("#nav-menu [data-nav]").forEach((item) => item.addEventListener("click", () => {
      const target = $(item.dataset.nav);
      closeNavMenu();
      if (target) target.click();
    }));
  }

  function setupEvents() {
    updateCollectedIconIds();
    
    const navIconsBtn = document.getElementById("nav-icons-btn");
    if (navIconsBtn) {
      navIconsBtn.addEventListener("click", (event) => {
        event.preventDefault();
        ui().closeModals();
        const alreadySearch = window.location.hash === "#/search";
        clearAllFilters({ skipRender: !alreadySearch });
        // "Icons" returns to the workspace; the top-left logo is the home link.
        if (!alreadySearch) window.location.hash = "#/search";
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    
    window.addEventListener("iconstash:modal-opened", updateNavActiveState);
    window.addEventListener("iconstash:modal-closed", updateNavActiveState);

    els.search.addEventListener("focus", () => {
      els.searchShell.classList.add("focused");
      triggerBackgroundSync();
      renderAutocomplete();
    });
    els.search.addEventListener("blur", () => setTimeout(() => els.searchShell.classList.remove("focused"), 100));
    
    els.search.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        els.autocomplete.classList.add("hidden");
        els.search.blur();
      }
    });
    els.search.addEventListener("search", () => {
      els.autocomplete.classList.add("hidden");
      els.search.blur();
    });
    
    document.addEventListener("click", (event) => {
      if (!els.searchShell.contains(event.target)) {
        els.autocomplete.classList.add("hidden");
      }
    });
    
    const handleSearchInput = debounce(async () => {
      state.searchQuery = els.search.value.trim();
      els.searchClear.classList.toggle("hidden", !state.searchQuery);
      
      // Automatically update the URL hash to reflect the search term
      if (state.searchQuery) {
        history.replaceState(null, "", `#/search?query=${encodeURIComponent(state.searchQuery)}`);
      } else {
        history.replaceState(null, "", "#/search");
      }
      
      renderAutocomplete();
      const shouldShowGrid = Boolean(state.searchQuery) || (location.hash !== "#/" && location.hash !== "#");
      setRouteView(shouldShowGrid ? "grid" : "home");
      if (shouldShowGrid) {
        await ensureInitialBrowseLibrary();
        applyFilters({ resetScroll: true });
        ensureDesktopDetail();
      } else {
        closeDetail(false);
        updateSeoHome();
      }
    }, 300);

    els.search.addEventListener("input", () => {
      triggerBackgroundSync();
      handleSearchInput();
    });
    els.searchClear.addEventListener("click", async () => {
      els.search.value = "";
      state.searchQuery = "";
      els.searchClear.classList.add("hidden");
      els.autocomplete.classList.add("hidden");
      history.replaceState(null, "", "#/search");
      const basePath = location.hash.split("?")[0];
      if (basePath === "#/search" || basePath === "#/all" || basePath === "#/icons") await ensureInitialBrowseLibrary();
      applyFilters({ resetScroll: true });
    });
    els.autocomplete.addEventListener("click", (event) => {
      const item = event.target.closest(".autocomplete-item");
      if (!item) return;
      const id = item.dataset.iconId;
      els.autocomplete.classList.add("hidden");
      window.location.hash = `#/icon/${id}`;
    });
    els.logo.addEventListener("click", (event) => {
      event.preventDefault();
      clearAllFilters({ skipRender: true });
      window.location.hash = "#/";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    els.libSearch.addEventListener("input", renderSidebarLibraries);
    els.libList.addEventListener("change", async (event) => {
      triggerBackgroundSync();
      const input = event.target.closest(".lib-check");
      if (!input) return;
      const slug = input.value;
      if (input.checked) {
        state.selectedLibraries.add(slug);
        window.location.hash = `#/library/${slug}`;
        // Load the actual library in the background so it is ready for search/filtering
        loadLibrary(slug);
      } else {
        state.selectedLibraries.delete(slug);
        applyFilters({ resetScroll: true });
        renderSidebarLibraries();
      }
      document.body.classList.remove("sidebar-open");
    });
    els.libList.addEventListener("click", async (event) => {
      const toggle = event.target.closest("#lib-toggle");
      if (toggle) {
        event.preventDefault();
        state.librariesExpanded = !state.librariesExpanded;
        const libCard = $("lib-card-section");
        if (libCard) {
          libCard.classList.toggle("open", state.librariesExpanded);
        }
        toggle.setAttribute("aria-expanded", String(state.librariesExpanded));
        return;
      }
      const allRow = event.target.closest("[data-all-icons='true']");
      if (allRow) {
        event.preventDefault();
        await showAllIcons();
        return;
      }
      const row = event.target.closest("[data-slug]");
      if (!row || event.target.matches("input")) return;
      event.preventDefault();
      const slug = row.dataset.slug;
      const input = row.querySelector("input");
      if (state.selectedLibraries.has(slug) && state.selectedLibraries.size === 1) {
        input.checked = true;
        if (window.location.hash !== `#/library/${slug}`) window.location.hash = `#/library/${slug}`;
        renderSidebarLibraries();
        return;
      }
      input.checked = true;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    els.stylePills.addEventListener("click", (event) => {
      const pill = event.target.closest(".style-pill");
      if (!pill) return;
      triggerBackgroundSync();
      state.activeStyle = pill.dataset.style;
      ui().qsa(".style-pill", els.stylePills).forEach((node) => node.classList.toggle("active", node === pill));
      applyFilters({ resetScroll: true });
    });
    els.categoryToggle.addEventListener("click", () => {
      const section = $("category-section");
      section.classList.toggle("open");
      els.categoryToggle.setAttribute("aria-expanded", String(section.classList.contains("open")));
    });
    if (els.styleToggle) {
      els.styleToggle.addEventListener("click", () => {
        const section = $("style-section");
        section.classList.toggle("open");
        els.styleToggle.setAttribute("aria-expanded", String(section.classList.contains("open")));
      });
    }
    els.categoryList.addEventListener("click", (event) => {
      const item = event.target.closest("[data-category]");
      if (!item) return;
      triggerBackgroundSync();
      state.activeCategory = item.dataset.category === state.activeCategory ? "" : item.dataset.category;
      if (state.activeCategory) window.location.hash = `#/category/${state.activeCategory.toLowerCase().replace(/\s+/g, "-")}`;
      else applyFilters({ resetScroll: true });
      renderCategories();
      document.body.classList.remove("sidebar-open");
    });
    els.previewSlider.addEventListener("input", () => {
      state.previewSize = Number(els.previewSlider.value);
      els.previewLabel.textContent = `Preview Size: ${state.previewSize}px`;
      document.documentElement.style.setProperty("--preview-size", `${state.previewSize}px`);
    });
    els.sortSelect.addEventListener("change", () => {
      triggerBackgroundSync();
      state.sort = els.sortSelect.value;
      applyFilters({ resetScroll: true });
    });
    els.clearFilters.addEventListener("click", clearAllFilters);
    els.browseAll.addEventListener("click", () => { window.location.hash = "#/search"; });
    els.home.addEventListener("click", async (event) => {
      const category = event.target.closest("[data-home-category]");
      const library = event.target.closest("[data-home-library]");
      const icon = event.target.closest("[data-icon-id]");
      if (category) window.location.hash = `#/category/${category.dataset.homeCategory.toLowerCase().replace(/\s+/g, "-")}`;
      if (library) window.location.hash = `#/library/${library.dataset.homeLibrary}`;
      if (icon) window.location.hash = `#/icon/${icon.dataset.iconId}`;
    });
    els.gridContainer.addEventListener("scroll", () => {
      if (!state.prerender.active) {
        updateVirtualScroll(false);
      } else {
        if (!scrollRaf) {
          scrollRaf = requestAnimationFrame(() => {
            scrollRaf = 0;
            const container = els.gridContainer;
            const nearBottom = container.scrollTop + container.clientHeight > container.scrollHeight - scrollPrefetchDistance();
            if (nearBottom) {
              if (isMobile) checkViewportFill();
              else appendNextPrerenderChunk();
            }
          });
        }
      }
    }, { passive: true });
    window.addEventListener("resize", () => {
      measureContainer();
      calculateGrid();
      buildRows();
      if (!state.prerender.active) {
        updateVirtualScroll(true);
      } else {
        checkViewportFill();
      }
      ensureDesktopDetail();
    });
    if (typeof ResizeObserver !== "undefined" && els.gridContainer) {
      const gridResizeObserver = new ResizeObserver(() => {
        measureContainer();
        calculateGrid();
        if (!state.prerender.active) {
          updateVirtualScroll(true);
        }
      });
      gridResizeObserver.observe(els.gridContainer);
    }
    els.iconGrid.addEventListener("click", handleGridClick);
    els.iconGrid.addEventListener("focusin", (event) => {
      const card = event.target.closest(".icon-card");
      if (!card) return;
      const index = state.filteredIcons.findIndex((icon) => icon.id === card.dataset.id);
      if (index >= 0) state.focusedIndex = index;
      updateFocusedCard();
    });
    els.selectMode.addEventListener("click", () => {
      state.selectMode = !state.selectMode;
      els.selectMode.classList.toggle("active", state.selectMode);
      els.iconGrid.classList.toggle("select-mode-active", state.selectMode);
      if (!state.selectMode) state.selectedIcons.clear();
      updateBulkBar();
      if (!state.prerender.active) updateVirtualScroll(true);
    });
    ui().qsa(".density-btn").forEach((button) => {
      button.addEventListener("click", () => {
        state.density = button.dataset.density;
        ui().qsa(".density-btn").forEach((node) => node.classList.toggle("active", node === button));
        calculateGrid();
        buildRows();
        if (!state.prerender.active) updateVirtualScroll(true);
      });
    });
    els.advanceToggle.addEventListener("click", () => setAdvanceMode(!els.advancePanel.classList.contains("open")));
    els.advanceClose.addEventListener("click", () => setAdvanceMode(false));
    els.dpClose.addEventListener("click", () => closeDetail(false));
    setupDetailEvents();
    initDraw();
    initNavMenu();
    setupCompareEvents();
    setupCollectionEvents();
    setupKeyboard();
    els.themeToggle.addEventListener("click", toggleTheme);
    els.sidebarToggle?.addEventListener("click", (event) => {
      event.stopPropagation();
      closeNavMenu();
      const open = setMobileSidebarOpen(!document.body.classList.contains("sidebar-open"));
      if (open) {
        const firstControl = els.sidebar?.querySelector("input, a, button");
        if (firstControl) firstControl.focus({ preventScroll: true });
      } else {
        els.sidebarToggle.focus({ preventScroll: true });
      }
    });
    $("sidebar-backdrop")?.addEventListener("click", () => {
      setMobileSidebarOpen(false);
    });
    $("detail-backdrop")?.addEventListener("click", () => {
      closeDetail(false);
    });
    els.sidebarCollapse.addEventListener("click", () => {
      const collapsed = document.body.classList.toggle("sidebar-collapsed");
      els.sidebarCollapse.setAttribute("aria-expanded", String(!collapsed));
      requestAnimationFrame(() => {
        calculateGrid();
        if (!state.prerender.active) updateVirtualScroll(true);
      });
    });
    els.compareToggle.addEventListener("click", () => {
      if (state.currentIconId) {
        const isActive = els.compareToggle.classList.toggle("active");
        if (isActive) {
          renderCompare(state.icons.get(state.currentIconId));
        } else {
          ui().closeModals();
        }
      } else {
        els.compareToggle.classList.add("active");
        renderComparePlaceholder();
      }
      updateNavActiveState();
    });
    els.libraryRetry.addEventListener("click", () => {
      if (!state.lastFailedSlug) return;
      state.failedLibraries.delete(state.lastFailedSlug);
      hideLibraryError();
      loadLibrary(state.lastFailedSlug).then(() => applyFilters());
    });
    els.suggestionChips.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-suggest]");
      if (!chip) return;
      triggerBackgroundSync();
      els.search.value = chip.dataset.suggest;
      state.searchQuery = chip.dataset.suggest;
      history.replaceState(null, "", `#/search?query=${encodeURIComponent(chip.dataset.suggest)}`);
      applyFilters({ resetScroll: true });
    });
    window.addEventListener("iconstash:collections-changed", () => {
      renderCollections();
      syncPrerenderFavoriteButtons();
    });
    window.addEventListener("hashchange", handleRoute);

    // Collapsible Customize Preview Sidebar Section Toggle
    if (els.custColorHex) {
      const custToggle = $("customize-toggle");
      const custSection = $("customize-section");
      const custContent = $("customize-content");
      if (custToggle && custSection && custContent) {
        custToggle.addEventListener("click", () => {
          const isOpen = custSection.classList.toggle("open");
          custToggle.setAttribute("aria-expanded", String(isOpen));
        });
      }

      // Live Color Customization sync (hex input + color wheel button)
      const themePreviewColor = () => (
        document.documentElement.dataset.theme === "light" ? "#000000" : "#ffffff"
      );

      const applyAutoColor = () => {
        state.customColor = "";
        els.iconGrid.style.setProperty("--custom-icon-color", themePreviewColor());
        els.iconGrid.classList.add("customized-preview-color");
        if (els.trendingIcons) {
          els.trendingIcons.style.setProperty("--custom-icon-color", themePreviewColor());
          els.trendingIcons.classList.add("customized-preview-color");
        }
      };

      const applyColor = (color) => {
        if (!color) {
          applyAutoColor();
          if (els.detailPanel && !els.detailPanel.classList.contains("closed")) {
            setDetailColor(themePreviewColor());
          }
          return;
        }
        state.customColor = color;
        els.iconGrid.style.setProperty("--custom-icon-color", color);
        els.iconGrid.classList.add("customized-preview-color");
        if (els.trendingIcons) {
          els.trendingIcons.style.setProperty("--custom-icon-color", color);
          els.trendingIcons.classList.add("customized-preview-color");
        }
        if (els.detailPanel && !els.detailPanel.classList.contains("closed")) {
          setDetailColor(color);
        }
      };

      const syncDefaultColorInput = () => {
        if (state.customColor) return;
        const color = themePreviewColor();
        els.custColorHex.value = color;
        els.custColorWheel.value = color;
      };

      els.custColorBtn.addEventListener("click", () => {
        els.custColorWheel.click();
      });

      els.custColorWheel.addEventListener("input", () => {
        const color = els.custColorWheel.value;
        els.custColorHex.value = color;
        applyColor(color);
      });

      const normalizeHex = (value) => {
        let val = String(value || "").trim();
        if (/^#?[A-Fa-f0-9]{3}$/.test(val)) {
          val = val.replace("#", "").split("").map((char) => char + char).join("");
        } else if (!/^#?[A-Fa-f0-9]{6}$/.test(val)) {
          return "";
        }
        return (val.startsWith("#") ? val : "#" + val).toLowerCase();
      };

      els.custColorHex.addEventListener("input", () => {
        const val = normalizeHex(els.custColorHex.value);
        if (val) {
          els.custColorWheel.value = val;
          applyColor(val);
        } else if (els.custColorHex.value.trim() === "") {
          applyColor("");
        }
      });

      // Live Stroke Width Customization sync
      const applyStroke = (stroke) => {
        if (!stroke) {
          state.customStrokeWidth = "";
          els.iconGrid.style.removeProperty("--custom-stroke-width");
          els.iconGrid.classList.remove("customized-preview-stroke");
          if (els.trendingIcons) {
            els.trendingIcons.style.removeProperty("--custom-stroke-width");
            els.trendingIcons.classList.remove("customized-preview-stroke");
          }
          if (els.detailPanel && !els.detailPanel.classList.contains("closed")) {
            setDetailStroke(0.7);
          }
          return;
        }
        state.customStrokeWidth = stroke;
        els.iconGrid.style.setProperty("--custom-stroke-width", stroke + "px");
        els.iconGrid.classList.add("customized-preview-stroke");
        if (els.trendingIcons) {
          els.trendingIcons.style.setProperty("--custom-stroke-width", stroke + "px");
          els.trendingIcons.classList.add("customized-preview-stroke");
        }
        if (els.detailPanel && !els.detailPanel.classList.contains("closed")) {
          setDetailStroke(stroke);
        }
      };

      els.custStrokeSlider.addEventListener("input", () => {
        const val = els.custStrokeSlider.value;
        els.custStrokeLabel.textContent = `${Number(val).toFixed(1)}px`;
        applyStroke(val);
      });

      // Reset button
      els.custResetBtn.addEventListener("click", () => {
        applyAutoColor();
        syncDefaultColorInput();
        els.custStrokeSlider.value = "0.7";
        els.custStrokeLabel.textContent = "0.7px";
        applyStroke("0.7");
      });

      // Initialize inputs and apply defaults on startup
      syncDefaultColorInput();
      els.custStrokeSlider.value = state.customStrokeWidth;
      els.custStrokeLabel.textContent = `${Number(state.customStrokeWidth).toFixed(1)}px`;
      applyAutoColor();
      applyStroke(state.customStrokeWidth);
    }
  }

  async function handleGridClick(event) {
    const favBtn = event.target.closest(".card-favorite-btn");
    if (favBtn) {
      event.stopPropagation();
      event.preventDefault();
      const id = favBtn.dataset.favoriteId;
      showCollectionSelector(favBtn, id, () => {
        syncPrerenderFavoriteButtons();
      });
      return;
    }

    const card = event.target.closest(".icon-card");
    if (!card) return;
    const id = card.dataset.id;
    const slug = card.dataset.library || iconSlugFromId(id);
    let icon = state.icons.get(id) || hydratePrerenderIcon(card);
    if (!icon && slug) {
      await loadLibrary(slug);
      icon = state.icons.get(id);
    }
    if (!icon) return;
    if (state.selectMode) {
      toggleSelect(icon.id);
    } else {
      els.autocomplete.classList.add("hidden");
      state.currentIconId = icon.id;
      els.detailPanel.classList.remove("closed");
      $("detail-backdrop")?.classList.add("open");
      renderDetailWithMeta(icon);
      updateFocusedCard();
      warmLibraryAfterPrerenderClick(slug, icon.id);
    }
  }
  function addRipple(card, event) {
    if (isMobile || window.innerWidth < 768) return;
    const rect = card.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "card-ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    card.appendChild(ripple);
    setTimeout(() => ripple.remove(), 250);
  }

  function setupDetailEvents() {
    bindCustomizationEvents();
    ui().qsa(".bg-toggle").forEach((button) => button.addEventListener("click", () => {
      state.detail.bgManual = true;
      setPreviewBackground(button.dataset.bg);
    }));
    const presetRow = $("color-preset-row");
    if (presetRow) presetRow.addEventListener("click", (event) => {
      const preset = event.target.closest("[data-color]");
      if (preset) {
        els.dpColorInput.value = preset.dataset.color;
        setDetailColor(preset.dataset.color);
      }
    });
    els.dpColorInput.addEventListener("input", () => setDetailColor(els.dpColorInput.value));
    els.dpSizeSlider.addEventListener("input", () => setDetailSize(els.dpSizeSlider.value));
    els.dpExactSize.addEventListener("input", () => setDetailSize(els.dpExactSize.value));
    els.dpStrokeSlider.addEventListener("input", () => setDetailStroke(els.dpStrokeSlider.value));
    ui().qsa(".tab-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const tab = button.dataset.tab;
        ui().qsa(".tab-btn").forEach((node) => node.classList.toggle("active", node === button));
        ui().qsa(".tab-content").forEach((node) => node.classList.toggle("active", node.id === `tab-${tab}`));
      });
    });
    ui().qsa(".format-btn").forEach((button) => {
      button.addEventListener("click", () => {
        state.detail.format = button.dataset.fmt;
        ui().qsa(".format-btn").forEach((node) => node.classList.toggle("active", node === button));
        els.dpCopyCode.textContent = state.detail.format === "svg" ? "Copy SVG" : "Copy";
        renderCodePreview();
        syncQuickActions();
      });
    });
    els.dpCopyCode.addEventListener("click", () => copyCurrentCode(els.dpCopyCode));
    document.addEventListener("click", async (event) => {
      const copyTarget = event.target.closest("[data-copy-target]");
      if (!copyTarget) return;
      const node = $(copyTarget.dataset.copyTarget);
      if (node) {
        await iconTools().copyText(node.textContent);
        ui().successButton(copyTarget, "Copied");
      }
    });
    ui().qsa(".size-btn").forEach((button) => button.addEventListener("click", () => {
      state.detail.pngSize = Number(button.dataset.size);
      ui().qsa(".size-btn").forEach((node) => node.classList.toggle("active", node === button));
    }));
    els.dpDownloadSvg.addEventListener("click", () => {
      const icon = state.icons.get(state.currentIconId);
      if (icon) {
        iconTools().exportSVG(icon, detailRenderOptions());
        ui().toast("SVG downloaded", "success");
      }
    });
    els.dpDownloadPng.addEventListener("click", () => {
      const icon = state.icons.get(state.currentIconId);
      if (icon) {
        downloadPng(icon, state.detail.pngSize || 256);
      }
    });
    els.dpDownloadZip.addEventListener("click", () => {
      const icon = state.icons.get(state.currentIconId);
      if (icon) downloadZip([icon], { pngSizes: [16, 32, 64, 128, 256, 512] });
    });
    els.qaCopyBtn.addEventListener("click", () => copyQuickFormat(state.detail.format || "svg"));
    els.qaCopyCaret.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleQaMenu(els.qaCopyMenu, els.qaCopyCaret);
    });
    els.qaCopyMenu.addEventListener("click", (event) => {
      const item = event.target.closest("[data-copy-fmt]");
      if (!item) return;
      state.detail.format = item.dataset.copyFmt;
      ui().qsa(".format-btn").forEach((node) => node.classList.toggle("active", node.dataset.fmt === state.detail.format));
      els.dpCopyCode.textContent = state.detail.format === "svg" ? "Copy SVG" : "Copy";
      renderCodePreview();
      syncQuickActions();
      closeQaMenus();
      copyQuickFormat(state.detail.format);
    });
    els.qaDownloadBtn.addEventListener("click", () => quickDownload(state.detail.qaDownload || 256));
    els.qaDownloadCaret.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleQaMenu(els.qaDownloadMenu, els.qaDownloadCaret);
    });
    els.qaDownloadMenu.addEventListener("click", (event) => {
      const sizeItem = event.target.closest("[data-dl-size]");
      if (!sizeItem) return;
      state.detail.qaDownload = Number(sizeItem.dataset.dlSize);
      state.detail.pngSize = Number(sizeItem.dataset.dlSize);
      ui().qsa(".size-btn").forEach((node) => node.classList.toggle("active", Number(node.dataset.size) === state.detail.pngSize));
      syncQuickActions();
      closeQaMenus();
      quickDownload(state.detail.qaDownload);
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".qa-split")) closeQaMenus();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeQaMenus();
    });
    els.dpMatches.addEventListener("click", (event) => {
      const button = event.target.closest("[data-icon-id]");
      if (button) {
        event.preventDefault();
        event.stopPropagation();
        window.location.hash = `#/icon/${button.dataset.iconId}`;
      }
    });
    els.dpTags.addEventListener("click", (event) => {
      const tag = event.target.closest("[data-tag]");
      if (!tag) return;
      els.search.value = tag.dataset.tag;
      state.searchQuery = tag.dataset.tag;
      window.location.hash = `#/search?query=${encodeURIComponent(tag.dataset.tag)}`;
      applyFilters({ resetScroll: true });
    });
    els.dpIconId.addEventListener("click", async () => {
      await iconTools().copyText(els.dpIconId.textContent);
      ui().toast("Icon ID copied", "success");
    });
    els.dpShare.addEventListener("click", async () => {
      await iconTools().copyText(`${location.origin}${location.pathname}#/icon/${state.currentIconId}`);
      ui().successButton(els.dpShare, "Shared");
    });
    els.dpFavorite.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!state.currentIconId) return;
      showCollectionSelector(els.dpFavorite, state.currentIconId);
    });
    els.dpCompare.addEventListener("click", () => {
      const icon = state.icons.get(state.currentIconId);
      if (icon) renderCompare(icon);
    });
    els.compareGrid.addEventListener("click", (event) => {
      const item = event.target.closest("[data-icon-id]");
      if (!item) return;
      ui().closeModals();
      window.location.hash = `#/icon/${item.dataset.iconId}`;
    });
    
    // Close detail panel when clicking outside on mobile
    document.addEventListener("click", (event) => {
      if (window.innerWidth < 768) {
        if (!els.detailPanel.classList.contains("closed")) {
          if (!els.detailPanel.contains(event.target) && !event.target.closest(".icon-card")) {
            closeDetail();
          }
        }
      }
    });
  }

  function setupCompareEvents() {
    const compareToolbar = document.querySelector(".compare-toolbar");
    if (compareToolbar) {
      compareToolbar.addEventListener("click", (event) => {
        const btn = event.target.closest("button");
        if (!btn) return;
        
        if (btn.dataset.compareLabels) {
          compareToolbar.querySelectorAll("[data-compare-labels]").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          const showLabels = btn.dataset.compareLabels === "on";
          els.compareGrid.classList.toggle("no-labels", !showLabels);
        } else if (btn.dataset.compareBg) {
          compareToolbar.querySelectorAll("[data-compare-bg]").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          const bgType = btn.dataset.compareBg; // "dark" or "light"
          els.compareGrid.classList.remove("bg-dark", "bg-light");
          els.compareGrid.classList.add(`bg-${bgType}`);
        }
      });
    }
  }

  function setupCollectionEvents() {
    els.collectionsToggle.addEventListener("click", () => {
      renderCollections();
      ui().openModal("collections-modal");
    });
    els.collectionCreate.addEventListener("click", () => {
      window.IconStashCollections.create(els.collectionNameInput.value);
      els.collectionNameInput.value = "";
      renderCollections();
    });
    els.collectionsList.addEventListener("click", async (event) => {
      const removeBtn = event.target.closest(".remove-mini-icon-btn");
      if (removeBtn) {
        event.stopPropagation();
        event.preventDefault();
        const row = event.target.closest("[data-collection-id]");
        if (!row) return;
        const colId = row.dataset.collectionId;
        const iconId = removeBtn.dataset.iconId;
        window.IconStashCollections.removeIcon(colId, iconId);
        ui().toast("Removed from collection", "success");
        return;
      }
      const row = event.target.closest("[data-collection-id]");
      const action = event.target.closest("[data-collection-action]")?.dataset.collectionAction;
      if (!row || !action) return;
      const collection = window.IconStashCollections.getCollection(row.dataset.collectionId);
      if (!collection) return;
      const icons = collection.icons.map((id) => state.icons.get(id)).filter(Boolean);
      if (action === "rename") {
        const name = prompt("Collection name", collection.name);
        if (name) window.IconStashCollections.rename(collection.id, name);
      } else if (action === "delete") {
        window.IconStashCollections.remove(collection.id);
      } else if (action === "json") {
        window.IconStashCollections.exportJSON(collection);
      } else if (action === "css") {
        window.IconStashCollections.exportCSSSprite(collection, state.icons);
      } else if (action === "react") {
        window.IconStashCollections.exportReact(collection, state.icons);
      } else if (action === "vue") {
        window.IconStashCollections.exportVue(collection, state.icons);
      } else if (action === "sprite") {
        window.IconStashCollections.exportSpriteSVG(collection, state.icons);
      } else if (action === "zip") {
        await downloadZip(icons);
      } else if (action === "png-zip") {
        await downloadZip(icons, { pngSizes: [16, 32, 48, 64, 128, 256, 512], filename: `${iconTools().slugFilePart(collection.name)}-png.zip` });
      }
      renderCollections();
    });
    els.bulkCollect.addEventListener("click", (event) => {
      event.stopPropagation();
      if (state.selectedIcons.size === 0) return;
      showCollectionSelector(els.bulkCollect, Array.from(state.selectedIcons), () => {
        state.selectedIcons.clear();
        updateBulkBar();
        if (!state.prerender.active) updateVirtualScroll(true);
      });
    });
    const bulkNorm = {
      preset: "original",
      size: 24,
      strokeWidth: 2,
      linecap: "round",
      linejoin: "round",
      useCurrentColor: true
    };
    const updateBulkNormUi = () => {
      const presets = iconTools().BULK_FORMAT_PRESETS || {};
      const activePreset = presets[bulkNorm.preset];
      const label = bulkNorm.preset === "original"
        ? "Original"
        : `${activePreset ? activePreset.label : "Custom"} · ${bulkNorm.size}px / ${bulkNorm.strokeWidth}`;
      if (els.bulkFormatBtn) {
        els.bulkFormatBtn.textContent = `Format: ${label} ▾`;
        els.bulkFormatBtn.classList.toggle("active", bulkNorm.preset !== "original");
      }
      const isCustom = bulkNorm.preset !== "original";
      els.bulkFormatCustomGrid?.classList.toggle("hidden", !isCustom);
      els.bulkNormColorWrap?.classList.toggle("hidden", !isCustom);
      els.bulkFormatReset?.classList.toggle("hidden", !isCustom);
      if (els.bulkNormSize) els.bulkNormSize.value = String(bulkNorm.size);
      if (els.bulkNormStroke) els.bulkNormStroke.value = String(bulkNorm.strokeWidth);
      if (els.bulkNormCap) els.bulkNormCap.value = bulkNorm.linecap;
      if (els.bulkNormCurrentColor) els.bulkNormCurrentColor.checked = bulkNorm.useCurrentColor;
      if (els.bulkFormatNote) {
        els.bulkFormatNote.textContent = isCustom
          ? `Stroke icons export as ${bulkNorm.size}×${bulkNorm.size}, ${bulkNorm.strokeWidth}px ${bulkNorm.linecap} · Solid icons scale to ${bulkNorm.size}×${bulkNorm.size}.`
          : "Keeping each icon's original library viewBox and stroke.";
      }
    };
    els.bulkFormatBtn?.addEventListener("click", () => {
      const open = els.bulkFormatPopover?.classList.toggle("hidden") === false;
      els.bulkFormatBtn?.setAttribute("aria-expanded", String(open));
      updateBulkNormUi();
    });
    els.bulkFormatReset?.addEventListener("click", () => {
      Object.assign(bulkNorm, { preset: "original", size: 24, strokeWidth: 2, linecap: "round", linejoin: "round", useCurrentColor: true });
      if (els.bulkFormatPreset) els.bulkFormatPreset.value = "original";
      updateBulkNormUi();
    });
    els.bulkFormatPreset?.addEventListener("change", () => {
      const val = els.bulkFormatPreset.value;
      const preset = (iconTools().BULK_FORMAT_PRESETS || {})[val];
      bulkNorm.preset = val;
      if (preset) {
        bulkNorm.size = preset.size;
        bulkNorm.strokeWidth = preset.strokeWidth;
        bulkNorm.linecap = preset.linecap;
        bulkNorm.linejoin = preset.linejoin;
      }
      updateBulkNormUi();
    });
    els.bulkNormSize?.addEventListener("input", () => {
      const n = Number(els.bulkNormSize.value);
      if (Number.isFinite(n)) {
        bulkNorm.preset = "custom";
        bulkNorm.size = Math.min(512, Math.max(8, Math.round(n)));
        if (els.bulkFormatPreset) els.bulkFormatPreset.value = "custom";
        updateBulkNormUi();
      }
    });
    els.bulkNormStroke?.addEventListener("input", () => {
      const n = Number(els.bulkNormStroke.value);
      if (Number.isFinite(n)) {
        bulkNorm.preset = "custom";
        bulkNorm.strokeWidth = Math.min(64, Math.max(0.25, n));
        if (els.bulkFormatPreset) els.bulkFormatPreset.value = "custom";
        updateBulkNormUi();
      }
    });
    els.bulkNormCap?.addEventListener("change", () => {
      bulkNorm.preset = "custom";
      bulkNorm.linecap = els.bulkNormCap.value;
      if (els.bulkFormatPreset) els.bulkFormatPreset.value = "custom";
      updateBulkNormUi();
    });
    els.bulkNormCurrentColor?.addEventListener("change", () => {
      bulkNorm.useCurrentColor = Boolean(els.bulkNormCurrentColor.checked);
      updateBulkNormUi();
    });
    els.bulkClear.addEventListener("click", () => {
      state.selectedIcons.clear();
      state.selectMode = false;
      els.selectMode.classList.remove("active");
      els.iconGrid.classList.remove("select-mode-active");
      els.bulkFormatPopover?.classList.add("hidden");
      updateBulkBar();
      if (!state.prerender.active) updateVirtualScroll(true);
    });
    els.bulkDownload.addEventListener("click", async () => {
      const icons = Array.from(state.selectedIcons).map((id) => state.icons.get(id)).filter(Boolean);
      els.bulkFormatPopover?.classList.add("hidden");
      await downloadZip(icons, {
        normalize: {
          ...bulkNorm,
          color: bulkNorm.useCurrentColor ? "currentColor" : (els.bulkColor?.value || state.detail.color || "currentColor")
        }
      });
    });
    els.bulkColor.addEventListener("input", () => {
      state.detail.color = els.bulkColor.value;
      bulkNorm.useCurrentColor = false;
      updateBulkNormUi();
      if (!state.prerender.active) updateVirtualScroll(true);
    });
  }

  function setupKeyboard() {
    document.addEventListener("keydown", async (event) => {
      const target = event.target;
      const editing = target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      const drawModalOpen = !document.querySelector("#draw-modal.hidden");
      if (drawModalOpen && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) drawRedo();
        else drawUndo();
        return;
      }
      if (drawModalOpen && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        drawRedo();
        return;
      }
      if (drawModalOpen && !editing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        const key = event.key.toLowerCase();
        const toolKeys = { p: "pen", r: "rect", o: "ellipse", l: "line", e: "eraser" };
        if (toolKeys[key]) {
          draw.tool = toolKeys[key];
          drawSyncToolbar();
          return;
        }
        if (key === "g") { $("draw-grid-toggle").click(); return; }
        if (key === "s") { $("draw-snap-toggle").click(); return; }
        if (key === "f") { $("draw-fill-toggle").click(); return; }
      }
      if (event.key === "/" && !editing) {
        event.preventDefault();
        els.search.focus();
        els.searchShell.animate([{ boxShadow: "0 0 0 rgba(0,195,255,0)" }, { boxShadow: "var(--glow-blue)" }], { duration: 260, easing: "ease-out" });
      } else if (event.key === "Escape") {
        if (!document.querySelector("#modal-backdrop.hidden")) ui().closeModals();
        else if (!els.detailPanel.classList.contains("closed")) closeDetail();
        else if (state.searchQuery) {
          els.search.value = "";
          state.searchQuery = "";
          history.replaceState(null, "", "#/search");
          applyFilters({ resetScroll: true });
        }
      } else if (event.key === "?" && !editing) {
        ui().openModal("shortcuts-modal");
      } else if ((event.key === "Enter" || event.key === " ") && !editing) {
        // Cards are focusable <article> elements, so they need explicit
        // activation. Skip when focus is already on a nested control
        // (e.g. the favourite button), which the browser handles itself.
        const card = target && target.closest ? target.closest(".icon-card") : null;
        const onControl = target && target.closest ? target.closest("button, a, input, select, textarea") : null;
        if (card && !onControl) {
          event.preventDefault();
          card.click();
        }
      } else if (event.key.startsWith("Arrow") && !editing) {
        if (event.key === "ArrowRight") focusRelative(1);
        if (event.key === "ArrowLeft") focusRelative(-1);
        if (event.key === "ArrowDown") focusRelative(state.cols);
        if (event.key === "ArrowUp") focusRelative(-state.cols);
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c" && !editing) {
        const icon = focusedIcon();
        if (icon) {
          event.preventDefault();
          await copyIconSvg(icon);
        }
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d" && !editing) {
        const icon = focusedIcon();
        if (icon) {
          event.preventDefault();
          iconTools().exportSVG(icon, detailRenderOptions());
        }
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "a" && state.selectMode) {
        event.preventDefault();
        state.filteredIcons.forEach((icon) => state.selectedIcons.add(icon.id));
        updateBulkBar();
        if (!state.prerender.active) updateVirtualScroll(true);
      } else if (event.key.toLowerCase() === "f" && !editing) {
        const icon = focusedIcon();
        if (icon) {
          window.IconStashCollections.addIcon("favorites", icon.id);
          ui().toast("Saved to Favorites", "success");
        }
      }
    });
  }

  function renderAutocomplete() {
    // Autocomplete dropdown is disabled
    els.autocomplete.classList.add("hidden");
  }

  async function clearAllFilters(options = {}) {
    state.selectedLibraries.clear();
    state.activeStyle = "all";
    state.activeCategory = "";
    state.searchQuery = "";
    state.sort = "relevance";
    els.search.value = "";
    els.sortSelect.value = "relevance";
    els.searchClear.classList.add("hidden");
    ui().qsa(".style-pill", els.stylePills).forEach((pill) => pill.classList.toggle("active", pill.dataset.style === "all"));
    renderSidebarLibraries();
    renderCategories();
    if (options.skipRender) return;
    if (location.hash.startsWith("#/library/") || location.hash.startsWith("#/category/") || location.hash.startsWith("#/icon/")) {
      history.replaceState(null, "", "#/search");
    }
    setRouteView("grid");
    if (shouldUsePrerenderBrowse() && await showPrerenderedGrid({ mode: "all", resetScroll: true })) {
      closeDetail(false);
      return;
    }
    await ensureInitialBrowseLibrary();
    applyFilters({ resetScroll: true });
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("iconvault-theme", next);
    if (els.themeToggle) {
      els.themeToggle.title = next === "light" ? "Switch to dark mode" : "Switch to light mode";
      els.themeToggle.textContent = next === "light" ? "Dark" : "Light";
    }
    state.detail.bgManual = false;
    setPreviewBackground(next === "light" ? "light" : "dark");
    if (!state.customColor && els.custColorHex && els.custColorWheel) {
      const color = next === "light" ? "#000000" : "#ffffff";
      els.custColorHex.value = color;
      els.custColorWheel.value = color;
      els.iconGrid?.style.setProperty("--custom-icon-color", color);
      els.iconGrid?.classList.add("customized-preview-color");
      if (els.trendingIcons) {
        els.trendingIcons.style.setProperty("--custom-icon-color", color);
        els.trendingIcons.classList.add("customized-preview-color");
      }
    }
  }

  function initTheme() {
    const stored = localStorage.getItem("iconvault-theme");
    const theme = stored || "dark";
    document.documentElement.dataset.theme = theme;
    if (els && els.themeToggle) {
      els.themeToggle.title = theme === "light" ? "Switch to dark mode" : "Switch to light mode";
      els.themeToggle.textContent = theme === "light" ? "Dark" : "Light";
    }
  }

  function generateSitemap() {
    if (!els.sitemap) return;
    els.sitemap.href = "/sitemap.xml";
    els.sitemap.removeAttribute("download");
  }

  function escapeHtml(value) {
    return iconTools().escapeHtml(value);
  }

  function pascal(name) {
    return String(name || "Icon").split(/[-_\s]+/).filter(Boolean).map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("") || "Icon";
  }

  function deriveStyle(name, prefix) {
    const text = `${prefix || ""}-${name || ""}`.toLowerCase();
    if (/duotone|two-tone|twotone/.test(text)) return "duotone";
    if (/bold|filled|fill|solid|bxs-/.test(text)) return "bold";
    if (/thin/.test(text)) return "thin";
    if (/light/.test(text)) return "light";
    if (/sharp/.test(text)) return "solid";
    if (/regular|outline|linear|stroke|lucide|tabler|feather|iconoir|radix|hugeicons|line-md/.test(text)) return "outline";
    if (/bxl-|brand/.test(text)) return "fill";
    return "fill";
  }

  function categorize(name) {
    const text = String(name || "").toLowerCase();
    const rules = [
      ["Media", "Photography", /camera|image|photo|video|film|play|pause|music|mic|speaker|audio|volume|gallery|picture|podcast/],
      ["Communication", "Messaging", /mail|message|chat|comment|phone|call|send|inbox|reply|share|bell|notification/],
      ["Commerce", "Payments", /cart|shop|bag|store|cash|coin|credit|card|wallet|bank|receipt|ticket|tag|gift/],
      ["Navigation", "Maps", /map|pin|location|compass|route|arrow|chevron|direction|sign|road|globe/],
      ["Files", "Documents", /file|folder|document|book|note|clipboard|archive|copy|paper|pdf|code/],
      ["Editing", "Design", /edit|pen|pencil|brush|crop|palette|color|magic|wand|scissors|ruler|layout/],
      ["Devices", "Hardware", /phone|mobile|tablet|laptop|desktop|monitor|keyboard|mouse|printer|watch|cpu|server|database/],
      ["Development", "Code", /code|terminal|bug|git|branch|merge|api|webhook|cloud|database|server|package/],
      ["Security", "Privacy", /lock|unlock|shield|key|fingerprint|scan|secure|vpn|password|verified/],
      ["Health", "Medical", /heart|pulse|medical|hospital|doctor|pill|virus|health|first|aid|stethoscope/],
      ["Weather", "Nature", /sun|moon|cloud|rain|snow|wind|leaf|tree|flower|fire|water|earth/],
      ["Transport", "Travel", /car|bus|train|plane|ship|bike|truck|taxi|rocket|suitcase|luggage/],
      ["Social", "People", /user|person|people|team|group|face|smile|emoji|profile|account/],
      ["Time", "Productivity", /clock|time|calendar|timer|alarm|hour|watch|schedule|history/],
      ["Data", "Charts", /chart|graph|analytics|stats|database|table|trend|activity|bar|pie/]
    ];
    const match = rules.find(([, , rx]) => rx.test(text));
    return match ? [match[0], match[1]] : ["Interface", "Controls"];
  }

  function tagsFor(name, category, subCategory, lib) {
    const synonyms = {
      camera: ["cam", "photo", "snapshot", "capture", "lens"],
      search: ["find", "magnify", "lookup"],
      heart: ["love", "like", "favorite"],
      star: ["favorite", "rating", "bookmark"],
      user: ["person", "profile", "account"],
      home: ["house", "dashboard"],
      settings: ["gear", "preferences", "controls"],
      download: ["save", "export"],
      upload: ["import", "send"],
      trash: ["delete", "remove"]
    };
    const parts = String(name || "").split(/[-_\s]+/).filter(Boolean);
    const extra = parts.flatMap((part) => synonyms[part] || []);
    return Array.from(new Set([...parts, ...extra, category.toLowerCase(), subCategory.toLowerCase(), lib.slug]));
  }

  async function init() {
    registerChunkCacheWorker();
    ensureCustomizePreviewSection();
    cacheElements();
    initTheme();
    loadCustomization();
    ui().init();
    document.documentElement.style.setProperty("--preview-size", `${state.previewSize}px`);
    setupEvents();
    measureContainer();
    calculateGrid();
    await Promise.all([loadIndex(), loadPrerenderManifest()]);
    normalizeStartupRoute();
    renderSidebarLibraries();
    renderCategories();
    renderHome();
    await prepareInitialIconsForRoute();
    generateSitemap();
    await handleRoute();
    // Warm remaining libraries immediately after initial paint without stalling first interaction
    setTimeout(triggerBackgroundSync, 150);
  }

  document.addEventListener("DOMContentLoaded", () => {
    init().catch((error) => {
      console.error(error);
      ui().toast(`IconStash failed to start: ${error.message}`, "error", 6000);
    });
  });
})();
// Trigger deploy

