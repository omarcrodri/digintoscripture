# `bible/kjv-s/`

This folder is **Strong’s-tagged King James Version (KJV)** text for the in-app Scripture reader. It is **not** Legacy Standard Bible (LSB) text, and it is **not** the source of the LSB-labeled verse lists on pins.

Do not move or rewrite the book JSON files in a documentation change.

## LSB display vs this KJV-named folder

The folder name (`kjv-s`) and the app’s LSB labels are easy to mix up. They are separate:

- **Pin and drawer verses are LSB references, not text from this folder.** Lists labeled **Bible (LSB)** or **Scripture (LSB)** are references only. They link out to [read.lsbible.org](https://read.lsbible.org/). The app does not fetch or paste verse text from `bible/kjv-s/` into those lists.
- **No LSB text is stored in this repository.** There is no `bible/lsb/` folder. The reader’s LSB control is link-only until LSB text is licensed and bundled. While that flag is off, choosing LSB in the reader shows temporary public-domain World English Bible (WEB) text from `bible/web/`, plus a “Read … in LSB” link — still not this folder.
- **This folder is KJV with Strong’s numbers.** The app loads `./bible/kjv-s/{BOOK}.json` only when Strong’s is turned on *and* the reader is showing KJV. Enabling Strong’s switches the reader to KJV if it is not already there. The Words tool also uses these files, and only for KJV (“Strong’s words come with the KJV text”).

So: displayed pin verses stay LSB (links only) even though Strong’s source JSON lives under a KJV-named path. `kjv-s` does not mean “LSB stored as KJV,” and it does not feed the LSB-labeled lists.

The Divine Name footnote (יהוה / Paleo 𐤉𐤄𐤅𐤄, YHWH) appears under the LSB verse list on pins that have a display row. That footnote comes from `tetragrammaton-display.json`, not from this folder. KJV text here stays as printed (for example “LORD” in Psalm 23:1).

## What the files contain

- 66 Protestant book files, one JSON file per book, using the same book codes as `bible/kjv/` (for example `GEN.json`, `JHN.json`, `PSA.json`). There is no `index.json` in this folder.
- Each file is an object with:
  - `id` — book code (for example `GEN`)
  - `c` — chapters, as an array of verses (strings)
- Unlike `bible/kjv/`, these files do not include `b` (book title) or `p` (paragraph starts). The untagged KJV reader text, titles, and paragraph breaks live in `bible/kjv/`.
- Strong’s tags use the form `{word|H1234}` (Hebrew) or `{word|G1234}` (Greek), for example Genesis 1:1: `In the {beginning|H7225} {God|H430} {created|H1254} the {heaven|H8064} {and|H853} the {earth|H776}.`
- Editorial marks such as `⸤` `⸥` match the corresponding verses in `bible/kjv/`. Once the `{word|…}` tags are removed, the wording matches `bible/kjv/`.

Related folders, for orientation only:

- `bible/kjv/` — untagged KJV used as the reader’s KJV text
- `bible/web/` — World English Bible (the reader’s WEB text; includes deuterocanonical books this folder does not)
- `bible/strongs/` — Strong’s Hebrew and Greek dictionary entries (not the verse text)
- `bible/xref/` — cross-references

## Licensing and attribution

Attribution below follows the in-app Bible credits (Layers → Base Maps, and the study-panel credits) and the notes in `build-meta.json`. This file does not add sources or licenses beyond those.

- **Tagged KJV text in this folder:** eBible.org `eng-kjv2006` USFM (public domain) with Strong’s tags. The in-app credit is “Strong’s numbers in the KJV: eBible.org KJV (public domain).” The untagged KJV credit used elsewhere in the app is “King James Version (public domain; Crown patent in UK),” via eBible.org.
- **Strong’s dictionaries** (`bible/strongs/`, not this folder): James Strong (public domain), data by Open Scriptures (CC BY-SA).
- **LSB:** links to read.lsbible.org only; no LSB text is stored in the app.

`build-meta.json` still has an older note that verse refs link to Bible Gateway (`version=LSB`). The current app links LSB to read.lsbible.org. This documentation follows the app and does not change `build-meta.json`.
