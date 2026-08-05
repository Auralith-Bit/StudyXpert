# StudyXperts — Study Abroad Consultancy Website

A multi-page static website for **StudyXperts**, a study abroad consultancy based in Bhairahawa, Nepal. Built with vanilla HTML, CSS, and JavaScript (no frameworks).

---

## Live Info

| Detail | Value |
|--------|-------|
| Phone | +977 9800793374 |
| WhatsApp | +977 9712098500 |
| Email | studyxperts24@gmail.com |
| Address | S.N.P-04, Bhairahawa, Nepal |
| Hours | Sunday – Friday, 6:00 AM – 9:00 PM |

---

## Pages

### Core

| File | Page | Description |
|------|------|-------------|
| `Home.html` | Home | Hero, services, process, why choose us, FAQ, office section, footer |
| `about.html` | About | Company story, mission, team |
| `contact.html` | Contact | Contact form, info panel, map |
| `gallery.html` | Gallery | Photo grid with category filters and lightbox |
| `blog.html` | Blog | Blog listing |
| `bloglist.html` | Blog List | Individual blog posts |
| `Review.html` | Reviews | Student feedback |
| `Testimonial.html` | Testimonials | Video testimonials |
| `eligibility.html` | Eligibility Checker | Country-specific eligibility form with modal |

### Study Abroad Destinations

| File | Destination |
|------|-------------|
| `StudyInAustralia.html` | Study in Australia |
| `StudyInCanada.html` | Study in Canada |
| `StudyInNewZealand.html` | Study in New Zealand |
| `uk.html` | Study in UK |
| `StudyinEurope.html` | Study in Europe |

### Test Prep

| File | Service |
|------|---------|
| `check.html` | IELTS Coaching |
| `PTE.html` | PTE Academic |

### Services

| File | Service |
|------|---------|
| `studentcon1.html` | Student Counseling |
| `visaAss2.html` | Visa Assistance |
| `scholarship.html` | Scholarship Guidance |
| `departure.html` | Pre-Departure Briefing |

---

## Stylesheets

| File | Used By |
|------|---------|
| `Home.css` | Home page |
| `Stylee.css` | About, Contact, Blog, Gallery, Testimonial, Reviews |
| `Style.css` | Study abroad country pages, Services, Test prep |
| `blog.css` | Blog listing and blog list pages |
| `gallery.css` | Gallery page (grid, lightbox, pagination) |
| `departure.css` | Pre-departure briefing page |
| `Testimonial.css` | Testimonials page |
| `counseling-modal.css` | Free Counseling modal (shared across all pages) |

## Scripts

| File | Description |
|------|-------------|
| `Script.js` | Main site scripts (nav, sliders, etc.) |
| `Testimonial.js` | Testimonial video player logic |
| `counseling-modal.js` | Free Counseling modal — creates modal DOM, handles form steps, `openCounselingModal(country)` global function |

---

## Shared Features

### Free Counseling Modal

A multi-step modal form (`counseling-modal.js` + `counseling-modal.css`) available on every page via:
- **"Book Free Consultation"** buttons
- **"Free Counseling"** navbar CTA
- **"Check Eligibility"** buttons on country pages

Form steps: Full Name → Phone → Email + City → Submit. Accepts an optional `data-country` attribute to pre-select a study destination.

```html
<!-- Open manually -->
<button onclick="openCounselingModal('Australia')">Apply Now</button>

<!-- Auto-bound via class -->
<button class="open-counseling-modal" data-country="Canada">Book Consultation</button>
```

### Gallery Lightbox

Click any gallery image to open a full-screen lightbox with:
- Left / right arrow navigation (horizontal one-line browsing)
- Keyboard support (← → Escape)
- Image counter caption (`1 / 12 — Image Name`)
- Category filter buttons: All, Events, Visa Success, Seminars, Campus Visits, Office, Students Abroad

### WhatsApp Float

Fixed WhatsApp button (bottom-right) linking to `wa.me/9779712098500` — present on all pages.

### Mobile Navigation

Responsive hamburger menu with backdrop overlay, dropdown accordion for sub-menus.

---

## Folder Structure

```
CONPTA/
├── Home.html                  # Home page
├── about.html                 # About page
├── contact.html               # Contact page
├── gallery.html               # Gallery page
├── blog.html                  # Blog page
├── bloglist.html              # Blog list page
├── Review.html                # Reviews page
├── Testimonial.html           # Testimonials page
├── eligibility.html           # Eligibility checker
├── StudyInAustralia.html      # Australia destination
├── StudyInCanada.html         # Canada destination
├── StudyInNewZealand.html     # NZ destination
├── uk.html                    # UK destination
├── StudyinEurope.html         # Europe destination
├── check.html                 # IELTS coaching
├── PTE.html                   # PTE academic
├── studentcon1.html           # Student counseling
├── visaAss2.html              # Visa assistance
├── scholarship.html           # Scholarship guidance
├── departure.html             # Pre-departure briefing
├── Navbar.html                # Navbar snippet
│
├── Home.css                   # Home styles
├── Stylee.css                 # Shared styles (about, contact, blog, gallery, etc.)
├── Style.css                  # Country & service page styles
├── blog.css                   # Blog styles
├── gallery.css                # Gallery grid + lightbox styles
├── departure.css              # Departure page styles
├── Testimonial.css            # Testimonial styles
├── counseling-modal.css       # Counseling modal styles
│
├── Script.js                  # Main JavaScript
├── Testimonial.js             # Testimonial video logic
├── counseling-modal.js        # Counseling modal logic
│
├── images/                    # Page images (70+ files)
│   ├── aboutIMG.jpg
│   ├── Aus*.jpeg/png          # Australia university images
│   ├── CA*.jpg/jpeg           # Canada images
│   ├── UK*.jpg/jpeg           # UK images
│   ├── NZ*.jpg/jpeg/png       # New Zealand images
│   ├── EU*.jpeg/png/jpg       # Europe images
│   └── ...
│
├── videos/                    # Video testimonials & stories
│   ├── story-dipesh.mp4
│   ├── story-manisha.mp4
│   ├── story-aastha.mp4
│   └── testimonial-*.mp4
│
├── a.jpg – l.jpg              # Gallery photos (12 images)
├── s.jpg, t.jpg, z.jpg        # Video story thumbnails
├── logo.png                   # Site logo
├── visa_approved.png          # Visa success gallery image
├── banner*.jpg / *bg.*        # Hero banners and backgrounds
└── ...                        # Additional assets
```

---

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge). No build step or dependencies required — open any `.html` file directly in a browser.

---

## Development

This is a static site with no build tools. To modify:

1. Edit HTML/CSS/JS files directly
2. Open the relevant `.html` file in a browser to preview
3. All original CSS files (`Home.css`, `Stylee.css`, `Style.css`) should not be modified directly — new styles go in page-specific CSS or inline `<style>` blocks

---

## Deployment (Vercel)

The site is served from the `CONPTA/` directory. A `vercel.json` at the repo root configures this:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "outputDirectory": "CONPTA",
  "rewrites": [
    { "source": "/", "destination": "/Home.html" }
  ]
}
```

- `outputDirectory` tells Vercel to serve the files inside `CONPTA/` as the site root.
- The rewrite makes `/` resolve to `Home.html` (there is no `index.html`).

Connect the repo to Vercel and it will auto-detect this config — no build command, no dashboard settings required. To test locally, run a static server from `CONPTA/`:

```bash
python -m http.server 8080 --directory CONPTA
```

---

## Contact

**StudyXperts**
S.N.P-04, Bhairahawa, Nepal
studyxperts24@gmail.com | +977 9800793374
