# Tony's Muffler and Custom Exhaust (Raleigh, NC): website draft

A static site with three pages and no build step:

- `index.html`: home (services, review, map)
- `about.html`: about the shop
- `privacy.html`: privacy policy template (review before launch)
- `contact.html`: quote request form (year, make, model, trim, service type)
- `styles.css`: shared styles
- `vehicles.js`: makes (with US model-year ranges), backup model lists and trims for the quote form
- `tracking.js`: GTM, GA4, Microsoft Clarity, Meta Pixel, Google Ads and the cookie banner (each off until you add an ID)
- `TRACKING.md`: tracking setup steps and how to move the site to WordPress

## Before going live
- Confirm the services, hours and About-page wording with the shop (look for `<!-- ... -->` notes in the HTML).
- Two locations: quote requests go to the shop the visitor picks. Give each shop its own inbox by setting `endpoint` in `LOCATIONS` in `contact.html`; otherwise both go to `FORM_ENDPOINT`, tagged `[Raleigh]` or `[Goldsboro]` in the subject. Link straight to one shop with `contact.html?location=goldsboro`.
- Add the Goldsboro street address once confirmed (search the HTML for `GOLDSBORO ADDRESS`).
- Connect the form: set `FORM_ENDPOINT` near the bottom of `contact.html` (for example, a Formspree endpoint). Until then the form runs in demo mode and sends nothing.
- Vehicle models load from the free NHTSA vPIC API; if it can't be reached, the Model field becomes a text box.

## Tracking
Paste IDs into `tracking.js`. Full steps are in `TRACKING.md`.

## Hosting
Any static host works (GitHub Pages, Netlify, Cloudflare Pages). Upload the files as they are.
