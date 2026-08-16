#!/usr/bin/env node
/**
 * sync-layout.mjs — StudyXperts layout sync tool (optional, zero deps).
 *
 * Injects the canonical navbar/footer partials into every page while
 * preserving each page's active nav state.
 *
 * This is an OPTIONAL maintenance tool. The site is fully static and
 * works without it — the generated HTML is committed as-is. Run it only
 * when you edit CONPTA/partials/navbar.html or CONPTA/partials/footer.html:
 *
 *     node tools/sync-layout.mjs          # apply changes
 *     node tools/sync-layout.mjs --check  # verify without writing
 *
 * Vercel deployment is intentionally NOT wired to this script, so the
 * deploy stays a plain static export.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'CONPTA');
const PARTIALS_DIR = join(SRC, 'partials');

const CHECK_ONLY = process.argv.includes('--check');

const ACTIVE = 'active';
const SUB_ACTIVE = 'class="active-dropdown-link"';

/** Per-page active state. Keys are the {{TOKEN}}s from partials/navbar.html. */
const PAGES = {
  'Home.html': { ACTIVE_HOME: ACTIVE },
  'about.html': { ACTIVE_EXPLORE: ACTIVE, ACTIVE_SUB_ABOUT: SUB_ACTIVE },
  'contact.html': { ACTIVE_CONTACT: ACTIVE },
  'Review.html': {},
  'gallery.html': { ACTIVE_EXPLORE: ACTIVE, ACTIVE_SUB_GALLERY: SUB_ACTIVE },
  'blog.html': { ACTIVE_BLOG: ACTIVE },
  'bloglist.html': { ACTIVE_BLOG: ACTIVE },
  'Testimonial.html': { ACTIVE_EXPLORE: ACTIVE, ACTIVE_SUB_TESTIMONIAL: SUB_ACTIVE },
  'eligibility.html': { injectChrome: true },
  'check.html': { ACTIVE_TESTPREP: ACTIVE, ACTIVE_SUB_IELTS: SUB_ACTIVE },
  'PTE.html': { ACTIVE_TESTPREP: ACTIVE, ACTIVE_SUB_PTE: SUB_ACTIVE },
  'StudyInAustralia.html': { ACTIVE_STUDY: ACTIVE, ACTIVE_SUB_AU: SUB_ACTIVE },
  'uk.html': { ACTIVE_STUDY: ACTIVE, ACTIVE_SUB_UK: SUB_ACTIVE },
  'StudyinEurope.html': { ACTIVE_STUDY: ACTIVE, ACTIVE_SUB_EU: SUB_ACTIVE },
  'StudyInNewZealand.html': { ACTIVE_STUDY: ACTIVE, ACTIVE_SUB_NZ: SUB_ACTIVE },
  'StudyInCanada.html': { ACTIVE_STUDY: ACTIVE, ACTIVE_SUB_CA: SUB_ACTIVE },
  'studentcon1.html': { ACTIVE_SERVICES: ACTIVE, ACTIVE_SUB_STUDENT: SUB_ACTIVE },
  'visaAss2.html': { ACTIVE_SERVICES: ACTIVE, ACTIVE_SUB_VISA: SUB_ACTIVE },
  'scholarship.html': { ACTIVE_SERVICES: ACTIVE, ACTIVE_SUB_SCHOLAR: SUB_ACTIVE },
  'departure.html': { ACTIVE_SERVICES: ACTIVE, ACTIVE_SUB_DEPART: SUB_ACTIVE },
};

function crlf(s) {
  return s.replace(/\r?\n/g, '\r\n');
}

const MENU_SCRIPT = crlf(`<!-- synced:menu -->
<script>
document.addEventListener('DOMContentLoaded', function () {
    var menuToggleBtn = document.getElementById('menuToggleBtn');
    var navMenu = document.getElementById('navMenu');
    var menuBackdrop = document.getElementById('menuBackdrop');
    if (!menuToggleBtn || !navMenu) return;

    function toggleMobileMenu() {
        menuToggleBtn.classList.toggle('active');
        navMenu.classList.toggle('mobile-open');
        if (menuBackdrop) menuBackdrop.classList.toggle('active');
        document.body.style.overflow = navMenu.classList.contains('mobile-open') ? 'hidden' : '';
    }
    menuToggleBtn.addEventListener('click', toggleMobileMenu);
    if (menuBackdrop) menuBackdrop.addEventListener('click', toggleMobileMenu);

    document.querySelectorAll('.nav-item.dropdown').forEach(function (item) {
        var link = item.querySelector('.nav-link');
        if (!link) return;
        link.addEventListener('click', function (e) {
            if (window.innerWidth <= 1024) {
                e.preventDefault();
                item.classList.toggle('dropdown-active');
            }
        });
    });
});
</script>`);

const SUBSCRIBE_SCRIPT = crlf(`<!-- synced:subscribe -->
<script>
document.addEventListener('DOMContentLoaded', function () {
    var subscribeForm = document.getElementById('subscribeForm');
    if (!subscribeForm) return;
    subscribeForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = subscribeForm.querySelector('input[type="email"]');
        if (!input || !input.value) return;
        fetch(subscribeForm.action, {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: new FormData(subscribeForm)
        }).finally(function () {
            input.value = '';
            input.placeholder = 'Thank you for subscribing!';
        });
    });
});
</script>`);

function read(path) {
  if (!existsSync(path)) {
    console.error(`Missing file: ${path}`);
    process.exit(1);
  }
  return readFileSync(path, 'utf8');
}

function buildNav(partial, state) {
  let html = partial.slice(partial.indexOf('<div class="top-bar">'));
  // Replace every {{TOKEN}} with its configured value ('' when unset).
  html = html.replace(/\{\{([A-Z_]+)\}\}/g, (_, token) => state[token] || '');
  // Drop trailing-space artifacts left by empty tokens, e.g. class="nav-item ".
  html = html.replace(/class="([^"]*)\s+"/g, (_, cls) => `class="${cls}"`);
  return html.replace(/\r?\n/g, '\r\n');
}

const BASE_CSS_LINK = `    <link rel="stylesheet" href="base.css">`;

function ensureBaseCssLink(content) {
  if (/href="base\.css"/.test(content)) return content;
  if (!/<\/head>/.test(content)) {
    console.error('No </head> found; cannot add base.css link.');
    return content;
  }
  return content.replace(/<\/head>/, (m) => BASE_CSS_LINK + '\r\n' + m);
}

function buildFooter(partial) {
  let html = partial.slice(partial.indexOf('<footer'));
  return html.replace(/\r?\n/g, '\r\n');
}

function main() {
  const navbarPartial = read(join(PARTIALS_DIR, 'navbar.html'));
  const footerPartial = read(join(PARTIALS_DIR, 'footer.html'));

  let failed = false;

  for (const [file, state] of Object.entries(PAGES)) {
    const path = join(SRC, file);
    if (!existsSync(path)) {
      console.error(`SKIP (missing): ${file}`);
      failed = true;
      continue;
    }
    let content = read(path);

    const nav = buildNav(navbarPartial, state);
    const footer = buildFooter(footerPartial);

    const hadNav = /<div class="top-bar">/.test(content);
    const hadFooter = /<footer/.test(content);

    if (hadNav) {
      content = content.replace(/<div class="top-bar">[\s\S]*?<\/header>/, (m) => nav);
    } else {
      content = content.replace(/<body>/, (m) => m + '\r\n' + nav);
    }

    if (hadFooter) {
      content = content.replace(/<footer[\s\S]*?<\/footer>/, (m) => footer);
    } else {
      content = content.replace(/<\/body>/, (m) => footer + '\r\n' + m);
    }

    // Every page links base.css so the canonical chrome styles apply.
    content = ensureBaseCssLink(content);

    // eligibility.html: add the chrome dependencies it never had.
    // Re-runnable: existing (possibly legacy, LF-ended) injected blocks are
    // replaced in place so line endings stay consistent.
    if (state.injectChrome) {
      if (!/id="menuBackdrop"/.test(content)) {
        content = content.replace(
          /<\/body>/,
          (m) => '<div class="menu-backdrop" id="menuBackdrop"></div>\r\n\r\n' + MENU_SCRIPT + '\r\n' + m
        );
      } else if (/getElementById\('menuToggleBtn'\)/.test(content)) {
        content = content.replace(
          /<script>(?:(?!<\/script>)[\s\S])*?getElementById\('menuToggleBtn'\)(?:(?!<\/script>)[\s\S])*?<\/script>/,
          () => MENU_SCRIPT
        );
      }
      if (/getElementById\('subscribeForm'\)/.test(content)) {
        content = content.replace(
          /<script>(?:(?!<\/script>)[\s\S])*?getElementById\('subscribeForm'\)(?:(?!<\/script>)[\s\S])*?<\/script>/,
          () => SUBSCRIBE_SCRIPT
        );
      } else {
        content = content.replace(/<\/body>/, (m) => SUBSCRIBE_SCRIPT + '\r\n' + m);
      }
    }

    // --- verification ---
    const navCount = (content.match(/<nav class="nav-menu"/g) || []).length;
    const headerCount = (content.match(/<header class="main-header">/g) || []).length;
    const topBarCount = (content.match(/<div class="top-bar">/g) || []).length;
    const footerCount = (content.match(/<footer class="site-footer">/g) || []).length;
    const leftoverTokens = (content.match(/\{\{[A-Z_]+\}\}/g) || []).length;
    const activeTop = (content.match(/nav-item(?:\s+dropdown)?\s+active/g) || []).length;
    const activeSub = (content.match(/class="active-dropdown-link"/g) || []).length;
    const baseCss = /href="base\.css"/.test(content) ? 1 : 0;

    const ok =
      navCount === 1 &&
      headerCount === 1 &&
      topBarCount === 1 &&
      footerCount === 1 &&
      leftoverTokens === 0 &&
      baseCss === 1;

    if (ok && !CHECK_ONLY) writeFileSync(path, content, 'utf8');

    const verb = CHECK_ONLY ? 'verify' : 'written';
    console.log(
      `${ok ? 'OK  ' : 'FAIL'} ${file}  (${verb})  nav=${navCount} header=${headerCount} topbar=${topBarCount} footer=${footerCount} tokens=${leftoverTokens} basecss=${baseCss} activeTop=${activeTop} activeSub=${activeSub}`
    );
    if (!ok) failed = true;
  }

  if (failed) {
    console.error('\nSync finished with errors.');
    process.exit(1);
  }
  console.log('\nSync complete.');
}

main();
