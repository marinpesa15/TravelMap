# Landingpage "eine Flugroute" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** `landing/index.html` becomes an animated, interactive page around one golden flight route.
**Architecture:** Static HTML with full content, enhanced by ES modules without a bundler. `hero.js` drives globe and intro, `scenes.js` the phone sections, `route.js` the line through the page and the nav.
**Tech Stack:** HTML, CSS, ES modules, Three.js (vendored from the launch film), vitest.
**Spec:** `docs/superpowers/specs/2026-12-27-landing-motion-design.md`

## Global Constraints

- German ("du") and English in the markup, no em or en dashes. Every local JS and CSS URL carries `?v=`.
- No request to another origin, nothing stored except `tm-landing-lang`.
- Scrolling is never hijacked. `prefers-reduced-motion` shows the final states. Without JS or WebGL all text and store links work.
- At most 1 MB until the finished hero. Animations pause offscreen.
- Keep SEO data, `app-version.json`, `.well-known`, `map.html`, `privacy.html`. Edit `support.html` in the root, then `npm run build:landing`.

## Review Focus

- Typing "munchen", "München" or "Munich" finds the same city.
- Adding a city twice does not count twice.
- A country without a shape on the globe still counts and does not crash.
- Switching language mid intro or with pins set keeps the state.
- Typing a city and pressing Enter before the list has loaded still works.

### Task 1: Data and assets
- [x] `tests/landing-cities.test.js` for `landing/js/cities-logic.js`: `search(data, q, lang)`, `label(city, lang)`, `add(list, city) -> list`, `counts(list) -> {cities, countries}`, covering the Review Focus lines. Run, see it fail, implement, see it pass.
- [x] `scripts/build-landing-cities.mjs` writes `landing/data/cities.json` (largest cities plus capitals from `data/places.json`).
- [x] App layers in German and English as WebP in `landing/img/app/`, world, lights and `map.json` in `landing/data/`.

### Task 2: Hero
- [x] `landing/js/motion.js` (springs), `landing/js/globe.js` `makeGlobe(canvas, {width}) -> {size, view, project, arc, fill, render}`, `landing/js/hero.js` `hero(root) -> {setLang}`: intro up to 6 s, replay, drag, search, pins, counter, store hint from the third pin.

### Task 3: Phone sections
- [x] `landing/js/scenes.js` `scenes(root)`: story, cities and countries switch, group map. Each starts once when visible and is keyboard operable.

### Task 4: Route, nav, landing, footer
- [x] `landing/js/route.js` `route(root)`: line through `data-stop` elements following the scroll position, plane at the tip, docking into the logo. Nav stops, departure board footer.

### Task 5: Move the web version notice
- [x] Notice into root `support.html`, mirror, prune unused rules from `landing/styles.css` (still used by `map.html`).

### Task 6: Verify
- [x] 375, 768, 1440, 1920 px, German and English, Chrome and WebKit, reduced motion, no JS, no WebGL, invite link, `npm test`, transfer size.
