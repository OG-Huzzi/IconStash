import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execSync } from 'node:child_process';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  [PASS] ${message}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${message}`);
  }
}

function verifyClientDomSimulation(content, slug) {
  function createMockElement(tag, attrs = {}) {
    const el = {
      tagName: tag.toUpperCase(),
      attributes: { ...attrs },
      id: attrs.id || '',
      value: attrs.value || '',
      checked: attrs.checked !== undefined ? attrs.checked : false,
      textContent: '',
      innerHTML: '',
      children: [],
      listeners: {},
      style: {},
      className: '',
      files: [],
      classList: {
        classes: new Set(),
        add(c) { this.classes.add(c); },
        remove(c) { this.classes.delete(c); },
        contains(c) { return this.classes.has(c); }
      },
      setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'id') this.id = v; },
      getAttribute(k) { return this.attributes[k] !== undefined ? this.attributes[k] : null; },
      hasAttribute(k) { return this.attributes[k] !== undefined; },
      addEventListener(event, fn) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(fn);
      },
      dispatchEvent(event) {
        const fns = this.listeners[event.type] || [];
        for (const fn of fns) fn(event);
      },
      setPointerCapture() {},
      releasePointerCapture() {},
      getBoundingClientRect() {
        return { left: 0, top: 0, width: 760, height: 440, right: 760, bottom: 440 };
      },
      closest() { return null; },
      querySelector() { return null; },
      contains() { return true; },
      focus() {},
      click() {},
      appendChild(child) { this.children.push(child); return child; },
      removeChild(child) {
        const idx = this.children.indexOf(child);
        if (idx !== -1) this.children.splice(idx, 1);
        return child;
      },
      select() {}
    };
    Object.defineProperty(el, 'outerHTML', {
      get() {
        return `<${tag} id="${el.id}" ${Object.entries(el.attributes).map(([k, v]) => `${k}="${v}"`).join(' ')}>${el.innerHTML}</${tag}>`;
      }
    });
    return el;
  }

  const elementsById = {};
  const idMatches = [...content.matchAll(/<([a-zA-Z0-9\-]+)[^>]*\sid=["']([^"']+)["'][^>]*>/gi)];
  for (const m of idMatches) {
    const tag = m[1];
    const id = m[2];
    const fullTag = m[0];
    const attrs = { id };
    const valMatch = fullTag.match(/value=["']([^"']*)["']/i);
    if (valMatch) attrs.value = valMatch[1];
    if (/\bchecked\b/i.test(fullTag)) attrs.checked = true;
    elementsById[id] = createMockElement(tag, attrs);
  }

  const scriptMatch = content.match(/<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/i);
  if (!scriptMatch) return { success: false, error: 'No client script block found' };
  const jsCode = scriptMatch[1];

  const doc = {
    documentElement: createMockElement('html', { 'data-theme': 'dark' }),
    body: createMockElement('body'),
    getElementById(id) { return elementsById[id] || null; },
    querySelector(sel) {
      if (sel.startsWith('#')) return elementsById[sel.substring(1)] || null;
      return null;
    },
    querySelectorAll() { return []; },
    createElement(tag) { return createMockElement(tag); },
    elementFromPoint() { return null; },
    execCommand() { return true; },
    activeElement: null
  };

  const sandbox = {
    document: doc,
    window: {
      addEventListener() {},
      setTimeout: (fn) => fn(),
      clearTimeout() {},
      alert() {}
    },
    localStorage: {
      store: {},
      getItem(k) { return this.store[k] || null; },
      setItem(k, v) { this.store[k] = String(v); }
    },
    navigator: { clipboard: { writeText: () => Promise.resolve() } },
    Blob: class MockBlob { constructor(parts, opts) { this.parts = parts; this.opts = opts; } },
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL() {} },
    console: { log() {}, error() {}, warn() {} },
    setTimeout: (fn) => fn(),
    clearTimeout() {},
    Math, parseInt, parseFloat, JSON, Promise, Date, Array, Number, String, Object, Set
  };

  const context = vm.createContext(sandbox);
  try {
    vm.runInContext(jsCode, context);
  } catch (e) {
    return { success: false, error: `Initial render error: ${e.message}` };
  }

  const liveCanvas = Object.values(elementsById).find(el => el.id.endsWith('-live-canvas'));
  if (!liveCanvas || !liveCanvas.innerHTML || liveCanvas.innerHTML.trim().length < 100) {
    return { success: false, error: 'Live SVG canvas innerHTML is empty after initial render' };
  }

  try {
    for (const [, el] of Object.entries(elementsById)) {
      if (el.listeners['input']) el.dispatchEvent({ type: 'input' });
      if (el.listeners['change']) el.dispatchEvent({ type: 'change', target: el });
      if (el.listeners['click']) el.dispatchEvent({ type: 'click', target: el });
      if (el.listeners['keydown']) {
        for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']) {
          el.dispatchEvent({ type: 'keydown', key, target: el, preventDefault() {} });
        }
      }
      if (el.listeners['pointerdown']) el.dispatchEvent({ type: 'pointerdown', pointerId: 1, clientX: 250, clientY: 220, target: el });
      if (el.listeners['pointermove']) el.dispatchEvent({ type: 'pointermove', pointerId: 1, clientX: 320, clientY: 210, target: el });
      if (el.listeners['pointerup']) el.dispatchEvent({ type: 'pointerup', pointerId: 1, clientX: 320, clientY: 210, target: el });
      if (el.listeners['pointercancel']) el.dispatchEvent({ type: 'pointercancel', pointerId: 1, target: el });
    }
  } catch (e) {
    return { success: false, error: `Event dispatch error: ${e.message}` };
  }

  if (liveCanvas.innerHTML.includes('NaN') || liveCanvas.innerHTML.includes('undefined')) {
    return { success: false, error: 'NaN or undefined rendered inside dynamic SVG canvas' };
  }
  const xmlEntities = new Set(['amp', 'lt', 'gt', 'quot', 'apos']);
  const entityMatches = [...liveCanvas.innerHTML.matchAll(/&([a-zA-Z0-9]+);/g)].map(m => m[1]);
  const badDynEntities = entityMatches.filter(e => !xmlEntities.has(e));
  if (badDynEntities.length > 0) {
    return { success: false, error: `Undefined XML entities in dynamic SVG canvas: ${badDynEntities.join(', ')}` };
  }

  // Edge-case stress test: zero-dimension rect, empty/invalid textarea, negative slider, clipboard missing
  liveCanvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0 });
  sandbox.navigator.clipboard = null;
  for (const [, el] of Object.entries(elementsById)) {
    if (el.id.includes('code-input')) el.value = 'not valid xml <<>>';
    if (el.id.includes('appname-input')) el.value = '';
    if (el.id.includes('slider') || el.id.includes('precision')) el.value = '0';
    if (el.listeners['input']) el.dispatchEvent({ type: 'input' });
    if (el.listeners['change']) el.dispatchEvent({ type: 'change', target: el });
    if (el.listeners['pointerdown']) el.dispatchEvent({ type: 'pointerdown', pointerId: 1, clientX: 9999, clientY: -50, target: el });
    if (el.listeners['pointermove']) el.dispatchEvent({ type: 'pointermove', pointerId: 1, clientX: -100, clientY: 9999, target: el });
    if (el.listeners['pointercancel']) el.dispatchEvent({ type: 'pointercancel', pointerId: 1, target: el });
  }
  if (liveCanvas.innerHTML.includes('NaN') || liveCanvas.innerHTML.includes('undefined')) {
    return { success: false, error: 'NaN or undefined rendered under boundary/zero-rect stress test' };
  }

  return { success: true, svgBytes: liveCanvas.innerHTML.length };
}

console.log('=== VERIFYING NOVEMBER 30, 2026 DELIVERABLES & SITE INTEGRATION ===\n');

const deliverables = [
  {
    type: 'article',
    slug: 'svg-viewer-online-and-code-inspector-guide',
    path: 'articles/svg-viewer-online-and-code-inspector-guide/index.html',
    canonical: 'https://iconstash.io/articles/svg-viewer-online-and-code-inspector-guide/',
    image: 'svg-viewer-online-and-code-inspector-guide.jpg',
    schemaType: 'TechArticle'
  },
  {
    type: 'article',
    slug: 'svg-optimizer-and-minifier-complete-guide',
    path: 'articles/svg-optimizer-and-minifier-complete-guide/index.html',
    canonical: 'https://iconstash.io/articles/svg-optimizer-and-minifier-complete-guide/',
    image: 'svg-optimizer-and-minifier-complete-guide.jpg',
    schemaType: 'TechArticle'
  },
  {
    type: 'article',
    slug: 'app-icon-sizes-pwa-and-adaptive-icons-guide',
    path: 'articles/app-icon-sizes-pwa-and-adaptive-icons-guide/index.html',
    canonical: 'https://iconstash.io/articles/app-icon-sizes-pwa-and-adaptive-icons-guide/',
    image: 'app-icon-sizes-pwa-and-adaptive-icons-guide.jpg',
    schemaType: 'TechArticle'
  }
];

const forbidden = ['jv16', 'winfindr', 'uninstalr'];

for (const item of deliverables) {
  console.log(`\n--- Checking ${item.type.toUpperCase()}: ${item.slug} ---`);
  assert(fs.existsSync(item.path), `File exists: ${item.path}`);
  const content = fs.readFileSync(item.path, 'utf8');

  const h1Matches = content.match(/<h1[\s>]/gi) || [];
  assert(h1Matches.length === 1, `Exactly one <h1> (found ${h1Matches.length})`);

  const titleMatch = content.match(/<title>([^<]+)<\/title>/i);
  const decodedTitle = titleMatch ? titleMatch[1].replace(/&amp;/g, '&') : '';
  assert(decodedTitle && decodedTitle.length <= 65, `<title> length (${decodedTitle.length}) concise <= 65 chars`);

  const descMatch = content.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  const decodedDesc = descMatch ? descMatch[1].replace(/&amp;/g, '&') : '';
  assert(decodedDesc && decodedDesc.length >= 120 && decodedDesc.length <= 155, `Meta description length (${decodedDesc.length}) between 120 and 155 chars`);

  assert(content.includes('<meta name="robots" content="index, follow'), 'Robots index, follow meta present');
  assert(content.includes(`<link rel="canonical" href="${item.canonical}">`), `Canonical link correct: ${item.canonical}`);

  for (const baseDir of ['assets/articles', 'public/assets/articles']) {
    const imgPath = path.join(baseDir, item.image);
    assert(fs.existsSync(imgPath), `Hero image exists on disk: ${imgPath}`);
    if (fs.existsSync(imgPath)) {
      const stats = fs.statSync(imgPath);
      assert(stats.size > 20000, `Hero image size (${Math.round(stats.size / 1024)} KB) > 20 KB in ${baseDir}`);
      const probeOut = execSync(`python -c "from PIL import Image; im = Image.open(r'${imgPath}'); print(f'{im.width}x{im.height}')"`, { encoding: 'utf8' }).trim();
      assert(probeOut === '1200x675', `Hero image resolution is 1200x675 in ${baseDir} (found ${probeOut})`);
    }
  }
  assert(content.includes('fetchpriority="high"') && content.includes('decoding="async"'), 'Hero image has fetchpriority="high" and decoding="async"');
  assert(content.includes('width="1200" height="675"'), 'Hero image declares explicit width="1200" height="675"');

  assert(content.includes(`property="og:image" content="https://iconstash.io/assets/articles/${item.image}"`), 'OG Image points to full absolute URL');
  assert(content.includes(`name="twitter:image" content="https://iconstash.io/assets/articles/${item.image}"`), 'Twitter image points to full absolute URL');
  assert(content.includes('<meta name="twitter:card" content="summary_large_image">'), 'Twitter card is summary_large_image');

  assert(content.includes('Jouni Flemming') && content.includes('href="/about/"'), 'Author Jouni Flemming links to /about/');
  for (const f of forbidden) {
    assert(!content.toLowerCase().includes(f), `Zero forbidden string "${f}"`);
  }
  assert(!content.includes('\\frac') && !content.includes('\\times') && !content.includes('\\sum'), 'Zero raw LaTeX escapes leaked in prose');

  const jsonLdMatch = content.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert(jsonLdMatch, 'JSON-LD script block exists');
  if (jsonLdMatch) {
    const schemas = JSON.parse(jsonLdMatch[1]);
    assert(Array.isArray(schemas), 'Root JSON-LD is an array');
    const mainSchema = schemas.find(s => s['@type'] === item.schemaType);
    assert(mainSchema && mainSchema.description && mainSchema.description.length <= 155, 'TechArticle schema description <= 155');
    assert(mainSchema && mainSchema.author && mainSchema.author.name === 'Jouni Flemming', 'Schema author is Jouni Flemming');
    assert(mainSchema && mainSchema.publisher && mainSchema.publisher.parentOrganization.name === 'Great Software Company', 'Parent org is Great Software Company');
    assert(mainSchema && typeof mainSchema.wordCount === 'number' && mainSchema.wordCount >= 4000, `Schema wordCount (${mainSchema ? mainSchema.wordCount : 0}) >= 4000`);
    const breadcrumb = schemas.find(s => s['@type'] === 'BreadcrumbList');
    assert(breadcrumb && breadcrumb.itemListElement.length === 3 && breadcrumb.itemListElement[2].item === item.canonical, 'BreadcrumbList valid with 3 items');
    const faq = schemas.find(s => s['@type'] === 'FAQPage');
    assert(faq && faq.mainEntity.length >= 8 && faq.mainEntity.every(q => q.acceptedAnswer && q.acceptedAnswer.text.trim().length > 20), `FAQPage has ${faq ? faq.mainEntity.length : 0} valid answers`);
  }

  assert(content.includes('html[data-theme="light"] pre code') && content.includes('html[data-theme="light"] a { color: #4D6300; }') && content.includes('html[data-theme="light"] .data-table th') && content.includes('html[data-theme="light"] .sidebar-title') && content.includes('html[data-theme="light"] .footer-brand'), 'WCAG 2.2 AA light theme CSS rules present');
  assert(content.includes('html body { overflow-y: auto; overflow-x: hidden;') && content.includes('html body .preview-stage-container > svg'), 'High-specificity app.css overflow and nested SVG protection present');

  const wordOut = execSync(`python scripts/check_words.py "${item.path}"`, { encoding: 'utf8' });
  const pureWordsMatch = wordOut.match(/Pure Prose Words[^:]*:\s*(\d+)/);
  const pureCount = pureWordsMatch ? parseInt(pureWordsMatch[1], 10) : 0;
  assert(pureCount >= 4000, `Pure prose word count (${pureCount}) >= 4000 words`);

  // Check every H2 (except 10. FAQ) has Short Answer or direct summary right below
  const h2Sections = [...content.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>\s*<p>([\s\S]*?)<\/p>/gi)];
  const nonFaqH2s = h2Sections.filter(m => !m[1].includes('Frequently Asked Questions'));
  const shortAnswerCount = nonFaqH2s.filter(m => m[2].includes('Short Answer:')).length;
  assert(shortAnswerCount >= 8, `AEO Short Answer paragraphs below H2s (${shortAnswerCount}/9)`);

  assert(content.includes('viewBox="0 0 960 320"'), 'Figure 2 960x320 vector diagram present');
  assert(content.includes('class="interactive-sandbox"') && content.includes('fallbackCopy'), 'Interactive studio + fallbackCopy present');

  const scriptBlocks = content.match(/<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi) || [];
  let scriptValid = true;
  for (const block of scriptBlocks) {
    const jsCode = block.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '');
    new vm.Script(jsCode);
  }
  assert(scriptValid && scriptBlocks.length > 0, 'Client JS syntax valid in V8');

  const domSim = verifyClientDomSimulation(content, item.slug);
  assert(domSim.success, `DOM simulation & event dispatch passed (${domSim.error || `rendered ${domSim.svgBytes} bytes SVG`})`);

  const headings = [...content.matchAll(/<h([1-6])[^>]*>/gi)].map(m => parseInt(m[1], 10));
  let headingValid = true;
  for (let i = 0; i < headings.length - 1; i++) {
    if (headings[i + 1] > headings[i] + 1) headingValid = false;
  }
  assert(headingValid, 'Heading hierarchy has zero level skips');

  const internalLinks = [...content.matchAll(/href=["'](\/(?:articles|tools|about|stats|Listicles|Glossary|privacy)\/[^"']*)["']/gi)].map(m => m[1]);
  const brokenLinks = internalLinks.filter(link => {
    const clean = link.split('#')[0].split('?')[0].replace(/^\//, '');
    return !fs.existsSync(clean) && !fs.existsSync(path.join(clean, 'index.html'));
  });
  assert(brokenLinks.length === 0, `All ${internalLinks.length} internal links resolve on disk (broken: ${brokenLinks.join(', ') || 'none'})`);

  const formControls = [...content.matchAll(/<(input|select|textarea)[^>]*id=["']([^"']+)["'][^>]*>/gi)].map(m => m[2]);
  const missingLabels = formControls.filter(id => !content.includes(`for="${id}"`) && !content.includes(`for='${id}'`));
  assert(missingLabels.length === 0, `All ${formControls.length} form controls have <label for> (missing: ${missingLabels.join(', ') || 'none'})`);

  const hashAnchors = [...content.matchAll(/href=["']#([^"']+)["']/gi)].map(m => m[1]);
  const missingTargets = hashAnchors.filter(id => !content.includes(`id="${id}"`));
  assert(missingTargets.length === 0, `All ${hashAnchors.length} #hash anchors resolve to DOM IDs`);

  const tocAside = content.match(/<aside[\s\S]*?<\/aside>/);
  let tocDesyncs = [];
  if (tocAside) {
    const tocLinks = [...tocAside[0].matchAll(/<a href="#([^"]+)">\s*(\d+)\./g)];
    for (const t of tocLinks) {
      const sec = content.match(new RegExp(`<section[^>]*id=["']${t[1]}["'][\\s\\S]*?<h2[^>]*>([\\s\\S]*?)<\\/h2>`, 'i'));
      if (sec) {
        const cleanH2 = sec[1].replace(/<[^>]+>/g, '').trim();
        const hm = cleanH2.match(/^(\d+)\./);
        if (hm && parseInt(hm[1], 10) !== parseInt(t[2], 10)) tocDesyncs.push(t[1]);
      }
    }
  }
  assert(tocDesyncs.length === 0, 'TOC numbering synchronized 1:1 with H2 headings');

  assert(content.includes('touch-action: none') && content.includes('user-select: none') && content.includes('setPointerCapture') && content.includes('pointercancel'), 'Touch action, user-select, pointer capture & cancel present');
  assert(content.includes('<main class="page-container">') && content.includes('</main>'), '<main> landmark wraps page content');
  assert(content.includes("localStorage.getItem('iconstash-theme')") && content.includes("localStorage.setItem('iconvault-theme'"), 'Theme preference syncs across iconstash-theme & iconvault-theme');

  const noScript = content.replace(/<script[\s\S]*?<\/script>/gi, '');
  const svgs = [...noScript.matchAll(/<svg[\s\S]*?<\/svg>/gi)].map(m => m[0]);
  const xmlEntities = new Set(['amp', 'lt', 'gt', 'quot', 'apos']);
  let badXml = [];
  for (const svg of svgs) {
    const ents = [...svg.matchAll(/&([a-zA-Z0-9]+);/g)].map(m => m[1]).filter(e => !xmlEntities.has(e));
    if (ents.length) badXml.push(ents.join(','));
  }
  assert(badXml.length === 0, `All ${svgs.length} static inline SVGs have valid XML entities`);
}

console.log('\n--- Checking Site Integration ---');
const articlesIndex = fs.readFileSync('articles/index.html', 'utf8');
for (const item of deliverables) {
  assert(articlesIndex.includes(item.canonical) && articlesIndex.includes(`/articles/${item.slug}/`), `articles/index.html links to ${item.slug}`);
}
assert(articlesIndex.includes('<span class="count">141 guides</span>'), 'articles/index.html displays 141 guides');
assert(articlesIndex.includes('"position": 190') && articlesIndex.includes('"position": 191') && articlesIndex.includes('"position": 192'), 'ItemList includes positions 190, 191, 192');
const idxLdMatch = articlesIndex.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
let idxLdValid = false;
if (idxLdMatch) {
  const idxSchemas = JSON.parse(idxLdMatch[1]);
  const itemList = idxSchemas.find(s => s['@type'] === 'ItemList');
  idxLdValid = Boolean(itemList && itemList.itemListElement && itemList.itemListElement.length === 192);
}
assert(idxLdValid, 'articles/index.html JSON-LD parses cleanly with 192 sequential ItemList items');

for (const smPath of ['articles-sitemap.xml', 'public/articles-sitemap.xml']) {
  const sitemap = fs.readFileSync(smPath, 'utf8');
  for (const item of deliverables) {
    assert(sitemap.includes(`<loc>${item.canonical}</loc>`), `${smPath} includes ${item.slug}`);
  }
  assert(sitemap.includes('<loc>https://iconstash.io/articles/</loc><lastmod>2026-11-30</lastmod>'), `${smPath} hub lastmod is 2026-11-30`);
}

for (const psPath of ['sitemap.xml', 'public/sitemap.xml']) {
  const parentSitemap = fs.readFileSync(psPath, 'utf8');
  assert(parentSitemap.includes('<sitemap><loc>https://iconstash.io/articles-sitemap.xml</loc><lastmod>2026-11-30</lastmod></sitemap>'), `${psPath} lastmod is 2026-11-30`);
}

for (const llmsPath of ['llms.txt', 'public/llms.txt']) {
  const llms = fs.readFileSync(llmsPath, 'utf8');
  assert(llms.includes('Last updated: 2026-11-30'), `${llmsPath} Last updated is 2026-11-30`);
  for (const item of deliverables) {
    assert(llms.includes(item.canonical), `${llmsPath} includes ${item.slug}`);
  }
}

console.log(`\n=== SUMMARY: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
