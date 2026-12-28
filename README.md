# Pallavi & Awanish — Royal Indian Wedding Invitation Website

A mobile-first, bilingual (English & Hindi) digital wedding invitation website built with zero build-step static HTML, CSS, and ES6 modules.

## Quick Customization Guide

All editable wedding content is centralized in [`data/wedding.json`](./data/wedding.json) (loaded by [`js/wedding-data.js`](./js/wedding-data.js)):

1. **Couple Photograph & Music**:
   - Place your photograph in `assets/images/` and update `media.couplePhoto` in `data/wedding.json` (e.g. `"./assets/images/coupleImage.JPG"`).
   - Place your audio file in `assets/audio/` and update `media.backgroundMusic` in `data/wedding.json`.

2. **Bride, Groom, Family & Contact**:
   - Update `bride`, `groom`, `family` (`brideParents`, `brideSiblings`, `brideRelatives`), and `contact.phone` in `data/wedding.json`.
   - The closing section automatically displays *"With Love & Warmth / Bride's Family / Our doors and hearts are open to welcome you."* followed by every filled family member name and relation.

3. **Wedding Date, Functions & Venue**:
   - Edit `wedding.date`, `wedding.startTime`, `wedding.endTime`, `functions` (`tilak`, `haldi`, `mehendi`, `marriage`), and `venue` (`name`, `address`, `googleMapsUrl`) in `data/wedding.json`.

4. **RSVP Backend Delivery**:
   - `rsvp.enabled`, `rsvp.deadline`, and `rsvp.maxAttendees` are configured in `data/wedding.json`.
   - **Option A — Google Sheets via Apps Script (Currently Active)**:
     In `data/wedding.json`, `rsvp.provider` is set to `"endpoint"` and `rsvp.endpointUrl` points to the deployed Google Apps Script Web App (`/exec`). Submissions are appended to the `RSVPs` tab (with live totals in the `Summary` tab). `js/rsvp.js` automatically uses `Content-Type: text/plain;charset=utf-8` for Apps Script URLs to avoid CORS preflight failures.
   - **Option B — Netlify Forms (Zero backend code)**:
     Deploy this folder directly to Netlify and set `rsvp.provider` back to `"netlify"` in `data/wedding.json`. The form in `index.html` already includes `data-netlify="true"` and `name="wedding-rsvp"`.
   - **Option C — Formspree or Web3Forms**:
     In `data/wedding.json`, set `rsvp.provider` to `"endpoint"`, set `rsvp.endpointUrl` to your Formspree or Web3Forms URL (and `rsvp.web3formsAccessKey` if using Web3Forms).
   - Confirmation messages are displayed **only** after a genuine HTTP `2xx` response is received from the configured service.

## Publishing to a Public URL (Vercel or Netlify)

Because this site requires no build step and sends RSVPs directly to **Google Sheets**, you can deploy the exact same folder to **either** Vercel or Netlify:

### Option 1 — Vercel (No badge on Free Hobby plan)
- **Vercel CLI**: Run `npx vercel --prod` from `d:\Wedding\Wedding`.
- Configuration lives in [`vercel.json`](./vercel.json) (mirrors the same security headers and sets `Cache-Control: no-cache` on `data/wedding.json`).
- [`.vercelignore`](./.vercelignore) prevents uploading Netlify metadata (`.netlify`, `netlify.toml`) to Vercel.

### Option 2 — Netlify
- **Project**: `pallavi-awanish-wedding`
- **Dashboard**: `https://app.netlify.com/projects/pallavi-awanish-wedding`
- **Drag & Drop (No CLI required)**: Open `https://app.netlify.com/projects/pallavi-awanish-wedding/deploys` and drag the `d:\Wedding\Wedding` folder onto the upload zone.
- **Netlify CLI**: Run `npx netlify-cli deploy --prod --dir .` from `d:\Wedding\Wedding`.
- Configuration lives in [`netlify.toml`](./netlify.toml) (security headers + `Cache-Control: no-cache` on `data/wedding.json`).
- Note: Form detection (`forms: "enabled"`) is still available if you switch `rsvp.provider` back to `"netlify"`; while using Google Sheets (`"endpoint"`), RSVPs work identically on both Vercel and Netlify.
