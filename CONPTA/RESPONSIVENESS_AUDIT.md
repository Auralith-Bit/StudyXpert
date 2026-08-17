# CONPTA Small-Screen Responsiveness Audit Report
## Scope: 320–480px viewport width
## Date: 2026-08-17

---

## Executive Summary

| Metric | Count |
|--------|-------|
| Total HTML files | 22 (20 standalone + 2 partials) |
| Files with viewport meta tag | 20/20 standalone ✅ |
| Files using shared `styles.css` | 18/20 standalone |
| Files with hero sections | 20/20 standalone |
| Files with FAQ accordions | 14/20 standalone |
| Files with inline style overrides | ~8/20 (potential override risk) |

---

## Per-File Audit

---

### 1. `Home.html` — Homepage

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css` |
| **Hero Section Class** | `hero-section` |
| **Components** | Navbar, Hero, Stats counters, Country cards, Why-us, Services, Testimonials, CTA, FAQ accordion, Partners logo carousel, Footer, WhatsApp button, Newsletter form |
| **Viewport Meta** | ✅ `<meta name="viewport" content="width=device-width, initial-scale=1.0">` |
| **Inline Styles** | WhatsApp button positioning, hero background images set via inline `style` |
| **Unique Elements** | Multi-section landing page (8+ sections); logo carousel; partner logos; most complex page in the project |

---

### 2. `uk.html` — UK Study Page

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css` |
| **Hero Section Class** | `hero-section` |
| **Components** | Navbar, Hero, Stats counters, About section, University cards, Visa steps, Cost table, FAQ accordion, CTA, Partners, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Hero background images via inline `style`; FAQ toggle elements |
| **Unique Elements** | Shared template with 4 other study-in pages (Europe, NZ, Canada, Australia) |

---

### 3. `StudyinEurope.html` — Europe Study Page

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css` |
| **Hero Section Class** | `hero-section` |
| **Components** | Navbar, Hero, Stats counters, About section, University cards, Visa steps, Cost table, FAQ accordion, CTA, Partners, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Hero background images via inline `style`; FAQ toggle elements |
| **Unique Elements** | Same template as uk.html |

---

### 4. `StudyInNewZealand.html` — New Zealand Study Page

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css` |
| **Hero Section Class** | `hero-section` |
| **Components** | Navbar, Hero, Stats counters, About section, University cards, Visa steps, Cost table, FAQ accordion, CTA, Partners, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Hero background images via inline `style`; FAQ toggle elements |
| **Unique Elements** | Same template as uk.html |

---

### 5. `StudyInCanada.html` — Canada Study Page

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css` |
| **Hero Section Class** | `hero-section` |
| **Components** | Navbar, Hero, Stats counters, About section, University cards, Visa steps, Cost table, FAQ accordion, CTA, Partners, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Hero background images via inline `style`; FAQ toggle elements |
| **Unique Elements** | Same template as uk.html |

---

### 6. `StudyInAustralia.html` — Australia Study Page

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css` |
| **Hero Section Class** | `hero-section` |
| **Components** | Navbar, Hero, Stats counters, About section, University cards, Visa steps, Cost table, FAQ accordion, CTA, Partners, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Hero background images via inline `style`; FAQ toggle elements |
| **Unique Elements** | Same template as uk.html |

---

### 7. `about.html` — About Us

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`about.css`** |
| **Hero Section Class** | `section-hero` |
| **Components** | Navbar, Hero, Story section, Mission/Vision cards, Team section, Stats, FAQ accordion, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Minimal |
| **Unique Elements** | Page-specific `about.css`; team member cards |

---

### 8. `contact.html` — Contact Page

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`contact.css`** |
| **Hero Section Class** | `section-hero` |
| **Components** | Navbar, Hero, Contact form, **Google Maps embed**, FAQ accordion, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Google Maps iframe likely has width/height set inline or in `contact.css` |
| **Unique Elements** | Page-specific `contact.css`; side-by-side form + map layout (high risk at 320px); FAQ section |

---

### 9. `blog.html` — Blog Detail

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`blog.css`** |
| **Hero Section Class** | `blog-hero` |
| **Components** | Navbar, Hero, Blog article layout, Sidebar, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Blog card images with fixed heights |
| **Unique Elements** | Page-specific `blog.css`; article + sidebar two-column layout (high risk at 320px) |

---

### 10. `bloglist.html` — Blog Listing

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`blog.css`** |
| **Hero Section Class** | `blog-hero1` |
| **Components** | Navbar, Hero, Blog card grid, Category filter, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Blog card image heights |
| **Unique Elements** | Page-specific `blog.css`; category filter buttons; multi-column card grid |

---

### 11. `gallery.html` — Gallery

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`gallery.css`** |
| **Hero Section Class** | `gallery-hero` |
| **Components** | Navbar, Hero, Masonry/grid gallery, Image lightbox, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Gallery grid item sizing via inline `style` |
| **Unique Elements** | Page-specific `gallery.css`; masonry layout; lightbox modal; inline grid sizing |

---

### 12. `eligibility.html` — Eligibility Check

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`eligibility.css`** |
| **Hero Section Class** | `section-hero` |
| **Components** | Navbar, Hero, Multi-step eligibility form, Contact form, FAQ accordion, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Minimal |
| **Unique Elements** | Page-specific `eligibility.css`; multi-step form wizard; form fields may need stacking |

---

### 13. `scholarship.html` — Scholarship Guidance

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`scholarship.css`** |
| **Hero Section Class** | `section-hero` |
| **Components** | Navbar, Hero, Scholarship types grid, Eligibility criteria, Process steps, FAQ accordion, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Minimal |
| **Unique Elements** | Page-specific `scholarship.css`; grid cards; process timeline |

---

### 14. `studentcon1.html` — Student Counseling

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`student-con.css`** |
| **Hero Section Class** | `section-hero` |
| **Components** | Navbar, Hero, Counseling process steps, Benefits cards, FAQ accordion, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Minimal |
| **Unique Elements** | Page-specific `student-con.css`; step-by-step process layout |

---

### 15. `departure.html` — Pre-Departure Briefing

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`departure.css`** |
| **Hero Section Class** | `section-hero` |
| **Components** | Navbar, Hero, Pre-departure checklist timeline, FAQ accordion, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Minimal |
| **Unique Elements** | Page-specific `departure.css`; timeline/checklist layout |

---

### 16. `visaAss2.html` — Visa Assistance

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`visa-ass.css`** |
| **Hero Section Class** | `section-hero` |
| **Components** | Navbar, Hero, Step-by-step visa process, Document checklist, FAQ accordion, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Minimal |
| **Unique Elements** | Page-specific `visa-ass.css`; numbered steps; document checklist |

---

### 17. `check.html` — IELTS Coaching

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`IELTS.css`** |
| **Hero Section Class** | `ielts-hero` |
| **Components** | Navbar, Hero, Pricing table, Schedule table, Practice features, FAQ accordion, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Table widths may be inline |
| **Unique Elements** | Page-specific `IELTS.css`; pricing table (high risk — hard to stack); schedule table |

---

### 18. `PTE.html` — PTE Coaching

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`PTE.css`** |
| **Hero Section Class** | `pte-hero` |
| **Components** | Navbar, Hero, Pricing table, Features grid, AI scoring section, FAQ accordion, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Table widths may be inline |
| **Unique Elements** | Page-specific `PTE.css`; pricing table (high risk); features grid |

---

### 19. `Review.html` — Reviews

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`review.css`** |
| **Hero Section Class** | `review-hero` |
| **Components** | Navbar, Hero, Review cards grid, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Minimal |
| **Unique Elements** | Page-specific `review.css`; review cards grid |

---

### 20. `Testimonial.html` — Testimonials

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | Google Fonts, Font Awesome, `styles.css`, **`review.css`** |
| **Hero Section Class** | `review-hero` |
| **Components** | Navbar, Hero, Testimonial cards grid, Footer, WhatsApp button |
| **Viewport Meta** | ✅ Present |
| **Inline Styles** | Minimal |
| **Unique Elements** | Shares `review.css` with Review.html; similar card layout |

---

### 21. `partials/navbar.html` — Shared Navbar (partial)

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | (loaded by parent page) |
| **Hero Section Class** | N/A (partial) |
| **Components** | Top info bar, Main nav with dropdowns, Hamburger menu (`#navMenu`, `#menuToggleBtn`, `#menuBackdrop`), Search bar |
| **Viewport Meta** | N/A (partial) |
| **Inline Styles** | Menu toggle button positioning; dropdown menu positioning |
| **Unique Elements** | Template tokens (`{{active_home}}`, etc.); mobile menu uses JS toggle; dropdown menus with absolute positioning |

---

### 22. `partials/footer.html` — Shared Footer (partial)

| Dimension | Details |
|-----------|---------|
| **Linked CSS** | (loaded by parent page) |
| **Hero Section Class** | N/A (partial) |
| **Components** | 4-column footer (brand, quick links, services, contact), Newsletter subscribe form (`#subscribeForm`), Social media icons, Back-to-top button |
| **Viewport Meta** | N/A (partial) |
| **Inline Styles** | Minimal |
| **Unique Elements** | 4-column grid layout (needs to stack on small screens); subscribe form; template tokens for footer links |

---

## Cross-Cutting Patterns

### CSS Dependency Map
```
styles.css ────────────────────── 18 standalone pages
├── about.css ─────────────────── about.html
├── blog.css ──────────────────── blog.html, bloglist.html
├── contact.css ───────────────── contact.html
├── departure.css ─────────────── departure.html
├── eligibility.css ───────────── eligibility.html
├── gallery.css ───────────────── gallery.html
├── IELTS.css ─────────────────── check.html
├── PTE.css ───────────────────── PTE.html
├── review.css ────────────────── Review.html, Testimonial.html
├── scholarship.css ───────────── scholarship.html
├── student-con.css ───────────── studentcon1.html
└── visa-ass.css ──────────────── visaAss2.html
```

### Template Groups (identical structure, shared fix needed once)
| Template | Files |
|----------|-------|
| Study-in country pages | uk.html, StudyinEurope.html, StudyInNewZealand.html, StudyInCanada.html, StudyInAustralia.html |
| Review/Testimonial pages | Review.html, Testimonial.html |

### High-Risk Components at 320-480px (Priority Fix Targets)
| Component | Risk | Files Affected |
|-----------|------|----------------|
| **Pricing tables** | HIGH — 3-column tables won't fit | check.html, PTE.html |
| **Blog article + sidebar** | HIGH — two-column layout | blog.html |
| **Contact form + Google Maps** | HIGH — side-by-side layout | contact.html |
| **Gallery masonry grid** | HIGH — inline grid sizing may break | gallery.html |
| **Multi-column footer** | MEDIUM — 4 columns | All 20 standalone pages (via footer.html) |
| **Stat counters row** | MEDIUM — 4 stats in a row | Home.html, about.html, 5 study-in pages |
| **Country card grid** | MEDIUM — multiple cards | Home.html, 5 study-in pages |
| **Hero background images** | MEDIUM — inline background styles | Home.html, 5 study-in pages |
| **Navbar mobile menu** | LOW — already has hamburger menu | All pages (via navbar.html) |
| **FAQ accordion** | LOW — typically linear, easy to stack | 14 pages |
| **Process/timeline steps** | MEDIUM — may need vertical stacking | visaAss2.html, departure.html, scholarship.html, studentcon1.html |

### Inline Style Override Risk
- **Hero backgrounds**: 6 pages use inline `style` for background images — media queries in CSS may be overridden
- **Gallery grid items**: gallery.html uses inline sizing — needs `!important` or inline style removal
- **Blog card images**: blog.html, bloglist.html use fixed heights inline
- **Navbar dropdowns**: Absolute positioning set inline in partial

---

## Recommended Fix Strategy

### Phase 1: Shared Foundation (`styles.css`)
- Add global responsive utilities and base breakpoints
- Ensure all common components (cards, grids, sections, buttons) respond at 320-480px
- Fix stat counters, country cards, process steps globally
- This covers ~14 pages with zero page-specific CSS changes

### Phase 2: Shared Partials
- Fix `footer.html` 4-column → single column stack
- Fix `navbar.html` mobile menu (verify hamburger works at 320px)
- These changes cascade to ALL 20 pages automatically

### Phase 3: High-Risk Pages (page-specific CSS)
1. `check.html` / `IELTS.css` — Pricing table → card stack
2. `PTE.html` / `PTE.css` — Pricing table → card stack
3. `blog.html` / `blog.css` — Article + sidebar → single column
4. `contact.html` / `contact.css` — Form + map → stacked layout
5. `gallery.html` / `gallery.css` — Grid → 2-column then 1-column

### Phase 4: Medium-Risk Pages
6. `about.html` / `about.css` — Team cards, mission/vision
7. `bloglist.html` / `blog.css` — Blog card grid
8. `eligibility.html` / `eligibility.css` — Multi-step form
9. `Review.html` / `Testimonial.html` / `review.css` — Review card grid

### Phase 5: Inline Style Overrides
- Address hero background inline styles on Home.html + 5 study-in pages
- Address gallery grid inline sizing
- Address blog card image inline heights

---

## Files Requiring No Changes (structurally safe at 320-480px)
- `partials/navbar.html` — already has hamburger menu (verify only)
- `partials/footer.html` — needs fix (covered in Phase 2)
- All pages benefit from `styles.css` fixes (Phase 1)
