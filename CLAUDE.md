# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FancyText is a Progressive Web App (PWA) that converts regular text to styled Unicode fonts (bold, italic, monospace). It supports offline functionality and Web Share Target API integration for receiving shared text from other apps.

## Architecture

- **Frontend**: Vanilla JavaScript ES6 modules with no build system or dependencies
- **PWA Features**: Service Worker for caching and Web Share Target API handling
- **Text Processing**: Unicode character mapping system for font style conversion
- **Share Integration**: the service worker stores shared data in the `share-store` cache; `share.html` reads it

### Key Files

- `index.html` - Main application interface
- `share.html` - Dedicated page for processing shared text via Web Share Target API
- `app.js` - Core text conversion logic and UI interactions
- `sw.js` - Service worker: network-first for pages and unversioned assets (falls back to the cached copy offline or after 4 s), cache-first for `?v=` assets; precaches every page for offline use and handles Web Share Target requests
- `qr-core.js` - Shared QR logic for `/generador-qr/`, `/qr-wifi/` and `/qr-whatsapp/` (URL validation, rendering with qrcode-generator in UTF-8 without BOM, PNG/SVG download with quiet zone)
- `scripts/og-images.py` - Generates the 1200x630 Open Graph images in `og/` (dev only, not shipped)
- `aviso-legal/`, `privacidad/` - Legal pages, linked only from the footer (sitemap priority 0.3 because they are not in the menu)
- `banner/bannerConfig.json` - Sponsored banners; each needs an `id`. One enabled banner is picked at random per page load. Only the Metricool affiliate banner is enabled; the AutomIA ones are off because visitors of this site are not its customers. `affiliate: true` labels the banner as "Publicidad · Enlace de afiliado", sets `rel="sponsored"` and adds no `utm_source` (the link loses it when it redirects). If you change the advertiser, update `/aviso-legal/` and `/privacidad/`. `#sponsored-banner` has a fixed `min-height` in `styles.css` that matches 728x90 / 320x50 images
- `ads.txt` - Google AdSense seller line, also used to verify the site. It loads nothing in the browser. The AdSense script is only added by the cookie notice switch (see "Cookie notice")
- `manifest.webmanifest` - PWA configuration with share target registration

### Text Conversion System

The app uses character mapping via `Map` objects to convert regular characters to Unicode styled equivalents:
- Bold: Mathematical Bold characters (𝐀-𝐳, 𝟎-𝟗)
- Italic: Mathematical Italic characters (𝑨-𝒛)  
- Monospace: Fullwidth characters (Ａ-ｚ, ０-９)

`frakturbold` (bold Fraktur, U+1D56C) is only offered in `/letras-goticas/` and `/letras-aesthetic/`; it has no button in the editor pages. `sansbolditalic` (sans bold italic, U+1D63C) is only offered in `/negrita-facebook/`.

Whole links (`https://...`), hashtags (`#tag`) and mentions (`@user`) are left unconverted so they keep working (`TAG_RE` in `app.js`).

ñ and accented letters stay unstyled in every style (`NO_ACCENT_STYLES` in `app.js` contains all of `MAPS`): on Android, a styled Unicode letter followed by a combining mark renders as an empty box. For the same reason, never write a styled letter + combining accent in the HTML (e.g. button labels): use the plain accented vowel (`𝐼𝑡á𝑙𝑖𝑐𝑎`, `𝔊ó𝔱𝔦𝔠𝔬`).

For the same reason, a styled letter never carries an underline or strikethrough mark (confirmed on Android: it renders as an empty box). The last button pressed wins: underline and strikethrough first turn styled letters back to normal (`unstyleLetters()`), and applying a style first removes the line. `smallcaps`, `superscript` and `inverted` are excluded (`NO_LINE_STYLES`): they use ordinary letters, and text like `m²` must not change.

### Gallery (`/letras-goticas/`, `/letras-aesthetic/`)

These two pages have no `#editor`: the visitor types once in `#gallery-input` and sees the text in every style (`initGallery()` in `app.js`).

- `.gallery-item`: one row, with `data-style` (a `MAPS` key, `strikethrough`, `underline` or `spaced`) and, for decorated versions, `data-before` / `data-after`. Its first child must be `.gallery-text`
- `.copy-row`: same layout with fixed text (whole alphabets and examples); it is not re-rendered
- `[data-copy]` buttons (`initCopyItems()`): `self` copies the button's own text (alphabet letters), `row` copies the first child of the row. `data-origen` is required
- `/letras-circulo/`, `/letras-cuadrado/` and `/texto-tachado/` are editor pages that also use `.copy-row` and `.alphabet`. Sets that are not in `MAPS` (black circles, numbers 10 to 50, keycaps) have no `data-style`
- The HTML already contains the sample (`data-sample`) converted, so it shows without JavaScript. Generate styled text with the functions in `app.js`, not by hand

### Post preview and templates (`/negrita-facebook/`)

An editor page with only six styles, plus a live preview of the post and ready-made templates (`initPostPreview()` in `app.js`).

- `#post-preview-text` mirrors `#editor`; its HTML content is the sample shown while the editor is empty. Text over five lines is clamped and `#post-preview-more` ("Ver más") expands it
- `initPostPreview()` must run after `bindUI()`: its listeners read the text already changed by the style and undo buttons
- `[data-template]` buttons load the first child of their row (`.template-text`) into the editor. Write its lines without indentation in the HTML: spaces would be copied. Generate the bold text with `convert()`, not by hand
- The preview is a generic card on purpose: no Facebook logos, icons or copied design
- The page has no compatibility table (where pasted bold works on Facebook) until each place has been tested by hand. Do not fill it from other websites

### Affiliate notice after copying (`#after-copy`)

Two-month trial of a Metricool affiliate link, only in `index.html` and `/cursiva-instagram/`. The `<aside id="after-copy">` sits between `#editor` and `.style-toolbar`, starts `hidden` and is shown by `showAfterCopy()` after any copy from the editor: the copy button or a manual copy (about 6 in 10 copies were manual in December 2026). The first time, the page scrolls to it if it is out of view (the copy button is well below it on mobile), so `promo_vista` means it was on screen. Closing it lasts until the page is reloaded: nothing is stored on the device.

- It must keep the word "Publicidad", the commission text and `rel="sponsored"`. No Metricool script, image or pixel: only a link
- To remove it: delete the `<aside>` from both pages, `showAfterCopy()`, `initAfterCopy()` and their calls in `app.js`, the `.after-copy` rules in `styles.css`, the mentions of the notice in `/aviso-legal/` and `/privacidad/` (the top banner uses the same affiliate link and has its own mention), and its events below

### Analytics (Simple Analytics)

`update-nav.js` puts the script and the `sa_event` queue stub in the `<head>` of every page. Never add the tag by hand. `share.html` has no analytics on purpose: it receives text shared by the user.

**Never send user text, results, links, phone numbers, names or WiFi data in an event.** Metadata only carries fixed values defined in the code. Each file wraps `window.sa_event` in `trackEvent()` (try/catch), so a blocker or a failure never breaks the action.

| Event | When | Metadata |
|---|---|---|
| `copiar` | Successful copy | `origen`: `boton`, `manual`, `boton_compartir` (editor: share unavailable, text copied instead), `espacio_invisible`, `invertir_texto`, `separadores`, `simbolos`, `vikingas`, `enlace_whatsapp`, `galeria`, `abecedario`, `ejemplo`. The editor, the gallery and the alphabets also send `estilo` |
| `compartir` | `navigator.share` resolves (not when cancelled) | `origen`: `editor`, `vikingas`, `tarjeta_qr` |
| `descargar_qr` | QR downloaded | `formato`: `png`, `svg`, `tarjeta` |
| `usar_plantilla` | Template loaded into the editor | `plantilla`: `venta`, `alquiler`, `oferta`, `evento`, `horario`, `empleo`, `perdido`, `grupo` |
| `banner_clic` | Sponsored banner clicked | `banner`: its `id` in `banner/bannerConfig.json` |
| `promo_vista` | Affiliate notice shown, once per page load | `promo`: `metricool`; `origen` (since 6.5.0): `boton`, `manual` |
| `promo_clic` | Affiliate link clicked | `promo`: `metricool`; `origen`: that of the `promo_vista` |

If you add an event, a third-party service or any storage, update `/privacidad/`.

### Cookie notice (Google AdSense)

Off until AdSense approves the site. The switch is `cookieNotice` in `consent-config.json`: set it to `true` or `false`, run `node update-nav.js` and publish. No `CACHE_VERSION` bump is needed (only HTML changes).

The notice itself is Google's own certified message (AdSense > Privacy & messaging): texts, buttons and colours are edited there, not here. Do not replace it with a home-made banner: only certified ones can serve personalised ads. `consent-component.html` holds what the switch adds:

- `head`: the AdSense script and the logic of the "Configurar cookies" link. The link is only shown where GDPR applies. `/#configurar-cookies` opens the notice from another page
- `footer`: that link, placed where `nav-component.html` has `<!-- cookies -->`
- `resumen`, `servicios`, `cookies`, `base`: the texts of `/privacidad/`, each with an `on` and an `off` version. Edit them here, not between the markers of `privacidad/index.html`. The date of the page changes by itself when these texts do

Never load it on the pages in `NO_CONSENT_PAGES` (`update-nav.js`): legal pages, 404 and the three QR pages (WiFi keys, phone numbers, contacts), nor on `share.html`. For the same reason `/generador-qr/` moves the content of old `?texto=` links to `#`, so it is not in the referrer of the next page. AdSense tags added by hand are removed by `update-nav.js`.

To turn it on:

1. AdSense > Privacy & messaging > European regulations: create the message with three options ("Consentir", "No consentir", "Gestionar opciones"), the first two with the same size and colour weight (AEPD guide), Spanish, privacy URL `https://fancytext.com.es/privacidad/`, and publish it. Keep automatic ads off
2. `cookieNotice: true`, `node update-nav.js`, publish
3. Check live with `/?fc=alwaysshow&fctype=gdpr` in a private window: reject, reopen from the footer, accept. Check in the browser tools which cookies appear before choosing (Google does not document it) and whether Google also adds its own link to change the choice (then keep only one)

Review it when Google or the AEPD change their rules, when an ad provider or a page with personal data is added, and once a year.

### PWA Share Target Flow

1. External app shares text → Service Worker intercepts POST to `/share`
2. Service Worker stores the form data in the `share-store` cache and redirects to `/share`
3. `/share.html` reads the payload from the cache and populates the editor (and offers "Crear QR del enlace" if it contains a URL)
4. Auto-applies bold styling to shared content

## Development

Since this is a vanilla JavaScript PWA with no build system:
- Serve files with a local HTTP server (e.g., `python -m http.server` or `npx serve .`)
- Test PWA features require HTTPS (use ngrok or similar for mobile testing)
- Any change to `styles.css`, `app.js`, `tools.js`, `qr-core.js` or `sponsored-banner.js` needs a `CACHE_VERSION` bump in `sw.js` (they are cached by `?v=` URL forever). When testing in a browser, unregister the service worker and clear caches first
- Shared nav and footer live in `nav-component.html`. After editing it, adding a page, or bumping `CACHE_VERSION` in `sw.js`, run `node update-nav.js`: it syncs nav/footer/sponsored banner and the analytics block into every page, pins Alpine.js and appends `?v=<CACHE_VERSION>` to `styles.css`, `app.js`, `tools.js` and `sponsored-banner.js` (also in `sw.js`)
- Test nginx changes with the real image: `docker build -t fancytext-test . && docker run --rm -p 8766:80 fancytext-test`

## Testing

No automated test framework is configured. Test manually by:
- Verifying text conversion for all three styles
- Testing copy/share functionality
- Validating PWA installation and offline behavior
- Testing Web Share Target integration on mobile devices

## Deployment

**To publish to production: commit and push to `main`.** Railway deploys it automatically; there is no other step. Every push to `main` is therefore live, so test first.

### Railway Deployment

The project includes Docker configuration for deployment on Railway:

- `Dockerfile` - Uses nginx:alpine for lightweight serving
- `nginx.conf` - Custom nginx configuration with PWA optimizations
- `.dockerignore` - Excludes unnecessary files from Docker build

**Key nginx features:**
- Gzip compression for better performance
- Correct MIME types for PWA manifest and service worker
- Cache headers for static assets
- Security headers
- Support for Web Share Target POST requests to `/share`

**Deploy to Railway:**
1. Connect repository to Railway
2. Railway automatically detects Dockerfile
3. Deploy with default settings (exposes port 80)