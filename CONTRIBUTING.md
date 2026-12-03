# Contributing to DigIntoScripture

This repository *is* the site. GitHub Pages serves the `main` branch from the repo root, so a merge publishes what you change. Keep pull requests scoped. Do not invent process, tools, or claims: follow the language and fields already used in the GeoJSON layers and related JSON.

For a short project overview, data-model notes, and LSB / Divine Name conventions, see `README.md` (that file is being added in a separate pull request and may not be on `main` yet). This guide is the content-rules document.

## Preview locally

Clone the repo and serve the root over HTTP (the app loads data with `fetch`, so a `file://` open of `index.html` will not work):

```bash
git clone https://github.com/omarcrodri/digintoscripture.git
cd digintoscripture
python3 -m http.server 8080
```

Then open <http://127.0.0.1:8080/>.

There is no test suite or package manifest in this repository.

## How to contribute

1. Open or use an issue that describes the change.
2. Work on a branch from the latest `main`.
3. Open one pull request against `main`. Link the issue (for example `Fixes #123`).
4. Touch only the files the issue names. A docs issue must not change site files (`index.html`, JavaScript, CSS, data, images, `CNAME`, and the like).

Preserve scholarly caution, visitor rules, the Yahweh / LSB emphasis, and the claims system described below.

## Claims tiers

Pin features carry a `claims` array. A typical claim has `id` (a `C…` identifier), `field`, `text`, `tier`, and usually `source`. Pin details group visible claims under “Sources by tier.”

Use the same `tier` values the layers already use. The in-app legend (Layers → “What the tiers mean”) is:

- **Tanakh** (`tanakh`) — Hebrew Bible verses.
- **NT** (`nt`) — New Testament verses (Matthew–Revelation).
- **Oral Tradition** (`oral`) — Rabbinic or church tradition.
- **Contested** (`contested`) — Two sides shown, no verdict.
- **Archaeology/Scholarship** (`scholarship`) — Excavation reports, journals, museums, universities.
- **Interpretation** (`interpretive`) — Always shown, labeled.

Untagged / untiered lines always show. Some rows use `tier_note` such as `admin/label row; untiered (always shown)`.

Do not treat a contested claim as settled. Do not drop the “two sides, no verdict” rule to make a pin look more certain.

## Strength and caveat

Keep the existing honesty fields. Do not invent new rating words when one of these already applies.

**On a claim**

- `strength` values already used in the GeoJSON layers: `strong`, `mixed`, `contested`, `weak`.
- `strength_reason` (and sometimes `strength_source`) explains the rating. The drawer can show this as “Why this rating: …”.
- `caveat` is the caution line. When claim `solidity` is `debated`, the drawer labels it “Caveat:” and may show the caveat text in place of `text`. Otherwise the caveat appears after the claim text.
- Claim `solidity` values already used include `debated`, `tradition`, `traditional`, `low`, and `weak`. Some debated claims also set `demoted_from` to `Contested`.

**On a pin**

- `solidity` (or `surveyor_solidity`) is the pin-level rating. The welcome text describes pin evidence as **strong**, **mixed**, or **weak**. The drawer can show “Solidity: …”. Other layer values already in use include `supported`, `contested`, `high`, `medium`, `low`, and short `n/a…` notes (for example ministry attractions).
- `caveats` (and, on some layers, `caveat`, `solidity_caveat`, `location_caveat`, or `surveyor_caveat`) is the pin-level caution. The drawer can show “Caveat: …”.
- Some layers (for example Oriental findings) also show an “Evidence rating:” badge. That layer’s blurb describes ratings as supported, contested, or weak.

Match the layer you are editing. Write caveats in the same careful, provisional voice already in the files (what is excavated vs. what is interpretation, tradition, or overclaim).

## Hidden claims

Untraceable claim texts stay hidden from users until a named source is added.

- Set `untraceable` to `true` on a claim that has no named source (or only a ministry-only source that should not yet be shown). Those claims are omitted from “Sources by tier.”
- `hidden_reason` already used in the layers includes `no source; hidden until a named source is added` and `ministry-only source; hidden until a named source is added`.
- Exact hidden strings also live in [`data/hidden-claims.json`](./data/hidden-claims.json) (`note`: “Untraceable claim texts hidden from users until a named source is added.”). The app scrubs those texts from the page.

Do not put untraceable wording into visible drawer fields. To show a claim, add a named `source` and remove it from the hidden list only as part of that sourced change.

## Creation Museum / Ark Encounter exclusion from drawers

Pin details drawers must not mention the Creation Museum or the Ark Encounter.

- Pins for those places may stay on the map.
- Drawer text must not summarize or quote the attractions.
- Do not add a section or sentence that names either attraction, including “Creation Museum / Ark Encounter” coverage lines on other pins.

This is the project’s drawer rule for new or edited drawer content. Some existing layer files still contain those names in drawer fields (for example `cm_ae_evidence` on creature-finds). Do not add more. Removing the existing mentions is a separate issue; do not edit those data files in a docs-only change.

## Other conventions to preserve

- **Scholarly caution.** Overstating a result does not honor the Creator. Keep Scripture claims, excavation facts, ministry readings, and popular hypotheses distinct. Prefer careful, provisional wording where the sources still disagree.
- **Visitor rules.** Site-specific guidance lives in `visitor-rules.json` (joined by `pin_id` and layer) and is written as a short paraphrase, with a reminder to check before you go. The drawer line is “Visitor rules: …”.
- **Yahweh / LSB.** Verse references in the UI are labeled Bible (LSB). This repo does not store Legacy Standard Bible text. Where a pin has a Divine Name display row, the footnote uses יהוה / Paleo 𐤉𐤄𐤅𐤄 (YHWH).
- **Ministry attractions are not digs.** The ministry-places layer is for attractions and publisher pins, off by default, not excavation sites.
