# DigIntoScripture

DigIntoScripture is a static progressive web app that maps the places of the Bible and what archaeology has found there. Tap a pin to see the dig, the finds, how strong the evidence is (strong, mixed, or weak), and the Scripture it connects to. Travel and visitor notes include a reminder to check before you go.

Live site (GitHub Pages, `main` branch root): <https://omarcrodri.github.io/digintoscripture/>

## Domain and contact

The domain is `digscripture.com`. It is being connected. Hosting is GitHub Pages with Cloudflare DNS. The site loads at the GitHub Pages URL above until that connection is published. After publish, that URL redirects to <https://digscripture.com>.

Official contact: [support@digscripture.com](mailto:support@digscripture.com).

This repository *is* the site: there is no separate build step, and Pages publishes `main` as-is. Site-file changes go live on merge. This README is documentation only and is not part of the Pages site.

## Data model

- **Layers** — GeoJSON at the repo root (for example `ot-digs.geojson`, `nt-digs.geojson`). On first open, only Old Testament and New Testament digs are on; other layers are opt-in from Layers.
- **Claims** — [`claims-index.json`](./claims-index.json) holds claims for the built-in layers (the inlined copies in `index.html` omit them) and is merged onto pins by id. Each claim has an id (`C…`), a field, text, a tier (for example scholarship, interpretive, or contested), and usually a source. Pin details group sources by tier. Untraceable claims stay hidden until a named source is added; see also [`data/hidden-claims.json`](./data/hidden-claims.json).
- **Visitor rules** — [`visitor-rules.json`](./visitor-rules.json) joins by `pin_id` + layer and appears under the travel advisory as “Visitor rules: …”.
- **Divine Name** — [`tetragrammaton-display.json`](./tetragrammaton-display.json) joins the same way and places a footnote under the Bible (LSB) verse list.
- **Reader text** — public-domain WEB and KJV under [`bible/`](./bible/). `bible/kjv-s/` is Strong’s-tagged KJV, used when Strong’s is on. No Legacy Standard Bible text is stored in the app.
- **Build record** — [`build-meta.json`](./build-meta.json) (current build `20261001-bv`), including layer counts and notes.

A service worker (`sw.js`) caches the app and, after the first visit, opened Bible books for offline use. Map tiles are cached only after they are viewed.

## LSB and the Divine Name (YHWH / Yahweh)

Verse references in the UI are labeled **Bible (LSB)**. The in-app reader can display WEB or KJV from this repo. Choosing LSB, or following an LSB link, goes to [read.lsbible.org](https://read.lsbible.org/) only; no LSB text is stored here.

Pin lists labeled **Bible (LSB)** are reference links only and do not come from `bible/kjv-s/` (that folder is Strong’s-tagged KJV for the reader). Details: [`bible/kjv-s/README.md`](./bible/kjv-s/README.md).

Where a pin has a Divine Name display row, this footnote appears under the LSB verse list:

> Divine Name: יהוה / Paleo 𐤉𐤄𐤅𐤄 (YHWH).

If the Paleo font cannot load, it falls back to the Hebrew square script and “YHWH” only. Packed note: Unicode Phoenician letters stand in for Paleo-Hebrew; the letter shapes are close but not identical to any one inscription’s hand.

## Preview locally

The app loads data with `fetch`, so serve the repo root over HTTP:

```bash
python3 -m http.server 8080
```

Then open <http://127.0.0.1:8080/>. Do not open `index.html` as a `file://` page.

There is no test suite or package manifest in this repository.
