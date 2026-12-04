# Achievement video style brief

Locked 2026-12-03 by Marcial. Recorded in #26, which is the first child of #9. This file is the approved brief for every remaining badge video in the children of #9. Later production batches follow it and do not reopen the format.

This file is documentation. It does not add or replace a video, and it does not change `index.html` or other site files.

## Locked format

Match `art/badges/video/discover-dedication.mp4`.

| Setting | Lock |
| --- | --- |
| Frame size | 1280×720 |
| Frame rate | 24 fps |
| Length | about 7 seconds |
| Codec | H.264 |
| Audio track | none |
| `badges.json` | `"audio": false` on the badge entry |
| File path | `art/badges/video/<badge-id>.mp4` |

## Reference measurement

Read-only `ffprobe` of `art/badges/video/discover-dedication.mp4` on 2026-12-04 confirms the lock:

| Check | Measured |
| --- | --- |
| Frame size | 1280×720 |
| Frame rate | 24 fps (`24/1` average and real frame rate) |
| Length | 7.041667 seconds (169 frames) |
| Codec | H.264 (`h264`), one video stream |
| Audio | no audio stream (`nb_streams` 1) |
| Container | MP4 |

The reference also uses High profile, level 4.0, and `yuv420p`, at about 632 kb/s. Those encode details confirm the file that was measured. They are not extra locks. A later video matches the table in [Locked format](#locked-format).

## Wiring in `badges.json`

`badges.json` has 42 badges. Only `discover-dedication` has a non-null `video`:

```json
"video": "art/badges/video/discover-dedication.mp4",
"audio": false
```

The other 41 badges have `"video": null`. A production batch sets that badge’s `video` to `art/badges/video/<badge-id>.mp4` and sets `"audio": false`. New files go in `art/badges/video/` only. `discover-dedication` already has its video and stays out of the production batches.

## Boundaries for every #9 child

- Leave badge images (`art/badges/*.webp`) and their `image` paths unchanged.
- Leave discovery-path text in `discover-paths.json` unchanged.
- Badge videos stay network-only. `sw.js` already skips `/art/badges/video/` and files ending in `mp4`, `webm`, `m4v`, or `mov`. Leave that cache rule as it is.
- A paid video-generation service waits for a later yes from Marcial.
- #26 records this brief. It does not add or replace video files. Measuring the reference file is the only use of that file here.

Parent #9 stays open until #26–#31 are closed. Preserve scholarly caution, visitor rules, the Yahweh / LSB emphasis, and the claims system. Video work edits `badges.json` `video` and `audio` fields and new files under `art/badges/video/`.

## Later batches cite this brief and #26

#27–#31 each cite this file and #26 in the pull request. They may run in any order after this brief is recorded. They have no further open dependency on each other.

| Issue | Batch | Videos still to add |
| --- | --- | --- |
| #27 | Feasts and holy days | 8 (`discover-dedication` already has a video and is excluded) |
| #28 | Creation | 5 |
| #29 | Humanity's Redemption | 9 |
| #30 | Jesus Old-to-New | 9 |
| #31 | Gentiles Who Followed Yahweh | 10 |

Badge ids for each batch stay on that issue. This brief locks the shared format those issues already require: 1280×720, 24 fps, about 7 seconds, H.264, no audio track, and `"audio": false`.
