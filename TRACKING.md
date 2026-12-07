# Tracking and WordPress: quick setup

Everything is already wired. Tracking stays **off** until you paste an ID into `tracking.js`.

## What the site already tracks

| Event | Fires when | Parameters sent |
|---|---|---|
| `phone_click` | Any "call" link is tapped | `link_location` (header, hero, mobile_bar, footer…) |
| `directions_click` | "Get directions" is clicked | `link_location` |
| `quote_cta_click` | Any "Get a quote" button is clicked | `link_location` |
| `quote_form_start` | Someone first types in or picks something on the quote form | `form_name` |
| `quote_form_error` | Someone submits with missing or invalid fields | `form_name` |
| `generate_lead` | The quote form sends successfully | `vehicle_year`, `vehicle_make`, `vehicle_model`, `service_type` |
| `quote_form_demo_submit` | The form is submitted while it isn't connected yet (testing only) | same as above |

No names, phone numbers or emails are ever sent to analytics. Google Analytics doesn't allow personal info.

`generate_lead` only fires once `FORM_ENDPOINT` in `contact.html` is set, so test submissions never count as leads.

## Option A: Google Tag Manager (recommended)

1. Create a container at tagmanager.google.com (type: **Web**). Copy the ID (`GTM-XXXXXXX`).
2. Open `tracking.js` and set `GTM_ID: "GTM-XXXXXXX"`. Push or upload the change.
3. In GTM:
   - **Tag: Google Tag**. Enter your GA4 Measurement ID (`G-…`). Trigger: **All Pages**.
   - **Variables → New → Data Layer Variable**, one each for: `link_location`, `vehicle_year`, `vehicle_make`, `vehicle_model`, `service_type`, `form_name`.
   - **Trigger → Custom Event**. Event name: `^(phone_click|directions_click|quote_cta_click|quote_form_start|quote_form_error|generate_lead)$`, with **Use regex matching** checked.
   - **Tag: Google Analytics: GA4 Event**. Event name: `{{Event}}`. Add the parameters above as event parameters, mapped to the variables. Trigger: the Custom Event trigger.
   - Click **Preview** and test on the site: tap the phone number, submit the form. Then click **Submit / Publish**.
4. In GA4 (Admin):
   - **Key events**: mark `generate_lead` and `phone_click` as key events (conversions).
   - **Custom definitions**: add event-scoped custom dimensions for `vehicle_make`, `service_type` and `link_location` so they show in reports.
5. Optional: add Google Ads conversion or Meta Pixel tags in GTM using the same Custom Event trigger, filtered to `generate_lead` or `phone_click`.

## Option B: GA4 only (no GTM)

Set `GA4_ID: "G-XXXXXXX"` in `tracking.js` and leave `GTM_ID` empty. Every event above goes straight to GA4. Then do step 4 above.

If both IDs are filled in, only GTM loads, so visits aren't counted twice.

## Check it's working

Open the site, press F12 → Console, type `dataLayer`, and press Enter. Click the phone number and run it again: you should see a `phone_click` entry.

## Search Console

Each page has a commented spot in the `<head>` for the `google-site-verification` meta tag. Paste it there, or verify with your domain's DNS instead.

---

## Publishing on WordPress later

Yes, this can go on WordPress. There are three ways:

1. **Rebuild with Custom HTML blocks (quickest, some cleanup)**
   - Create pages for Home, About and Get a Quote.
   - In each, add a **Custom HTML** block and paste everything between `<main>` and `</main>` from the matching file.
   - Paste `styles.css` into **Appearance → Customize → Additional CSS** (block themes: **Site Editor → Styles → Additional CSS**).
   - Paste the `<script>…</script>` at the bottom of `contact.html` into the quote page's Custom HTML block. Admin accounts can save scripts; some hosts strip them.
   - Change links like `contact.html` to the WordPress page URLs, e.g. `/get-a-quote/`.
   - Your theme adds its own header and footer. Either use a theme with a "no header/footer" or "blank" page template, or skip the `<header>`/`<footer>` from these files and use the theme's.
   - **Tracking:** don't use `tracking.js` here. Add GTM with a plugin (e.g. GTM4WP or Google Site Kit), then set up GTM the same way as Option A. The form's `generate_lead` event still works because it pushes to `dataLayer`.

2. **Package it as a small WordPress theme (best match to this design)**
   The same pages become theme templates, so the design, form and tracking carry over unchanged. Ask for this when you're ready and it can be built from this repo.

3. **Skip WordPress**
   Host these files as they are on Netlify or Cloudflare Pages (free) and point the shop's domain at it. That gives fewer updates and plugins to maintain. Use WordPress if the shop wants to edit pages themselves.
