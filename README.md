# Tag-Away

One-page marketing site for **Tag-Away**, an owner-operated commercial window film and graffiti removal service in Downtown LA (DTLA) and Greater Los Angeles.

Live site: https://kai-s-utopian-paradise.github.io/tag-away/

## What's on the page

- Services: commercial window tint, safety and security film, sacrificial anti-graffiti film, graffiti removal, tint removal
- DTLA vandalism section and film spec tabs
- Drag-to-compare before and after sliders (graffiti and tint)
- About, FAQ accordion, and a walkthrough request form
- LocalBusiness structured data (schema.org) for search

The request form validates the fields, builds a plain-text summary, and opens it in the visitor's email app (mailto) with a copy-to-clipboard fallback. No server or third-party form service is needed.

## Project layout

```
index.html          page markup and structured data
css/styles.css      all styles (vanilla CSS)
js/config.js        business details: name, phone, email, service area, hours, social links
js/main.js          mobile nav, tabs, before/after sliders, FAQ, request form
assets/images/      hero, vandalism, tools and before/after photos
```

## Editing business details

Change the phone, email, hours, service region, or social URLs in `js/config.js`. Phone links, email links, and region labels on the page update from it automatically.

The phone number in `config.js` is a 555 placeholder. Swap in the real number before sharing the site.

## Run locally

It's static HTML, so any file server works:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy

GitHub Pages publishes the `main` branch automatically. Push to `main` and the live site updates within a minute or two.
