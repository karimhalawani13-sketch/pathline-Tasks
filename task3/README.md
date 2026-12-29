# Task 3 – Portfolio SEO, Performance & Deployment

## SEO & Performance Optimisations Applied
- **SEO Meta Tags & Structured Data:** Added `description`, `robots`, `canonical`, `theme-color`, Open Graph (`og:*`), Twitter Card (`twitter:*`), JSON-LD `Person` schema, `robots.txt`, and `sitemap.xml`.
- **Core Web Vitals (CLS, LCP, FCP):**
  - Explicit `width="640" height="360"` and `aspect-ratio: 16/9` on all project images to eliminate Cumulative Layout Shift (`CLS = 0`).
  - `loading="lazy"` and `decoding="async"` on project card images.
  - `defer` on GSAP and ScrollTrigger scripts with `DOMContentLoaded` initialization so script parsing does not block First Contentful Paint (`FCP`).
  - `preconnect` hints for Google Fonts and CDNJS, plus `display=swap` for web fonts.
  - Lightweight inline SVG project previews (`~1.5 KB` each) instead of heavy raster images.
- **Semantic HTML & Accessibility:** `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, ARIA landmarks, roving-tabindex keyboard navigation, and `prefers-reduced-motion` support.

## Run with Docker

### Static Portfolio Container (Nginx + Gzip + Cache Headers)
```bash
docker build -t portfolio-web ./task3
docker run -d -p 8080:80 portfolio-web
```
Open `http://localhost:8080`.

### Full-Stack (Portfolio + Backend API)
```bash
cd task3
docker compose up --build
```
- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:3000/api/projects`
