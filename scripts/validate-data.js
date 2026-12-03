#!/usr/bin/env node
/**
 * DigIntoScripture data validator (report only; does not modify files).
 *
 * Usage (works from any cwd; paths are resolved from this file):
 *   node scripts/validate-data.js
 *   npm run validate
 *
 * Checks the data as it already exists:
 *   - GeoJSON schema for layer files (skips vendor/)
 *   - Unique pin_ids (properties.id; composite ids such as "DAN-01,DAN-02" are kept whole)
 *   - Claim-ID consistency: every claim has an id; claims-index.json matches the
 *     built-in layer files; the same claim id reused on related pins must carry
 *     the same claim body
 *   - visitor-rules.json, tetragrammaton-display.json, and pin-travel-advisory.json
 *     join existing pins by pin_id + layer (hyphens/underscores accepted)
 *
 * Does not change site or data files. Failures are findings to report.
 *
 * Exit 0 when there are no errors (warnings are allowed). Exit 1 when any error is found.
 */

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

/** Built-in layers whose claims live in claims-index.json (and on the layer file). */
const CLAIMS_INDEX_LAYERS = {
  OT: "ot-digs.geojson",
  NT: "nt-digs.geojson",
  SG: "sodom-gomorrah.geojson",
  CH: "contested-hypotheses.geojson",
  AP: "apostle-burial.geojson",
  MIN: "apostle-ministries.geojson",
  TRADE: "trade-routes.geojson",
  EVENT_ROUTES: "event-routes.geojson",
  PROPHETS: "prophets.geojson",
  MIRACLES: "jesus-miracles.geojson",
  WILDERNESS: "exodus-wilderness.geojson",
};

const GEOM_TYPES = new Set([
  "Point",
  "MultiPoint",
  "LineString",
  "MultiLineString",
  "Polygon",
  "MultiPolygon",
  "GeometryCollection",
]);

const KNOWN_TIERS = new Set([
  "tanakh",
  "nt",
  "oral",
  "contested",
  "scholarship",
  "interpretive",
]);

const errors = [];
const warnings = [];

function err(scope, file, message, extra) {
  errors.push(formatIssue(scope, file, message, extra));
}
function warn(scope, file, message, extra) {
  warnings.push(formatIssue(scope, file, message, extra));
}
function formatIssue(scope, file, message, extra) {
  const loc = file ? `${rel(file)}: ` : "";
  const more = extra != null && extra !== "" ? ` (${extra})` : "";
  return `[${scope}] ${loc}${message}${more}`;
}
function rel(file) {
  if (!file) return "";
  return path.isAbsolute(file) ? path.relative(ROOT, file) : file;
}

function readJson(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (e) {
    err("io", file, `cannot read file: ${e.message}`);
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    err("json", file, `invalid JSON: ${e.message}`);
    return null;
  }
}

function walkFiles(dir, acc) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git" || ent.name === "node_modules") continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function isVendor(file) {
  const r = rel(file).split(path.sep);
  return r[0] === "vendor";
}

function normalizeLayer(s) {
  return String(s == null ? "" : s)
    .toLowerCase()
    .replace(/_/g, "-");
}

function isFiniteNumber(n) {
  return typeof n === "number" && Number.isFinite(n);
}

function checkPosition(pos, file, featId, where) {
  if (!Array.isArray(pos) || pos.length < 2) {
    err("geojson", file, `invalid position at ${where}`, featId);
    return;
  }
  const lon = pos[0];
  const lat = pos[1];
  if (!isFiniteNumber(lon) || !isFiniteNumber(lat)) {
    err("geojson", file, `non-numeric or non-finite coordinates at ${where}`, featId);
    return;
  }
  if (lon < -180 || lon > 180 || lat < -90 || lat > 90) {
    err("geojson", file, `coordinates out of range at ${where}: ${lon},${lat}`, featId);
  }
}

function checkCoordArray(type, coords, file, featId, where) {
  if (type === "Point") {
    checkPosition(coords, file, featId, where);
    return;
  }
  if (type === "MultiPoint" || type === "LineString") {
    if (!Array.isArray(coords)) {
      err("geojson", file, `${type} coordinates must be an array`, featId);
      return;
    }
    if (type === "LineString" && coords.length < 2) {
      err("geojson", file, "LineString must have at least 2 positions", featId);
    }
    coords.forEach((p, i) => checkPosition(p, file, featId, `${where}/${i}`));
    return;
  }
  if (type === "MultiLineString" || type === "Polygon") {
    if (!Array.isArray(coords)) {
      err("geojson", file, `${type} coordinates must be an array`, featId);
      return;
    }
    coords.forEach((ring, i) => {
      if (!Array.isArray(ring)) {
        err("geojson", file, `${type} part ${i} must be an array of positions`, featId);
        return;
      }
      if (type === "Polygon") {
        if (ring.length < 4) {
          err("geojson", file, `Polygon ring ${i} must have at least 4 positions`, featId);
        } else if (JSON.stringify(ring[0]) !== JSON.stringify(ring[ring.length - 1])) {
          err("geojson", file, `Polygon ring ${i} is not closed`, featId);
        }
      }
      ring.forEach((p, j) => checkPosition(p, file, featId, `${where}/${i}/${j}`));
    });
    return;
  }
  if (type === "MultiPolygon") {
    if (!Array.isArray(coords)) {
      err("geojson", file, "MultiPolygon coordinates must be an array", featId);
      return;
    }
    coords.forEach((poly, i) => {
      if (!Array.isArray(poly)) {
        err("geojson", file, `MultiPolygon part ${i} must be an array of rings`, featId);
        return;
      }
      poly.forEach((ring, j) => {
        if (!Array.isArray(ring)) {
          err("geojson", file, `MultiPolygon ring ${i}/${j} must be an array of positions`, featId);
          return;
        }
        if (ring.length < 4) {
          err("geojson", file, `MultiPolygon ring ${i}/${j} must have at least 4 positions`, featId);
        } else if (JSON.stringify(ring[0]) !== JSON.stringify(ring[ring.length - 1])) {
          err("geojson", file, `MultiPolygon ring ${i}/${j} is not closed`, featId);
        }
        ring.forEach((p, k) => checkPosition(p, file, featId, `${where}/${i}/${j}/${k}`));
      });
    });
  }
}

function checkGeometry(geom, file, featId, where) {
  if (geom == null) {
    warn("geojson", file, "null geometry", featId);
    return;
  }
  if (typeof geom !== "object" || Array.isArray(geom)) {
    err("geojson", file, "geometry must be an object", featId);
    return;
  }
  const type = geom.type;
  if (!GEOM_TYPES.has(type)) {
    err("geojson", file, `unsupported or missing geometry type ${JSON.stringify(type)}`, featId);
    return;
  }
  if (type === "GeometryCollection") {
    if (!Array.isArray(geom.geometries)) {
      err("geojson", file, "GeometryCollection.geometries must be an array", featId);
      return;
    }
    geom.geometries.forEach((g, i) => checkGeometry(g, file, featId, `${where}/geometries/${i}`));
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(geom, "coordinates")) {
    err("geojson", file, "geometry is missing coordinates", featId);
    return;
  }
  checkCoordArray(type, geom.coordinates, file, featId, `${where}/coordinates`);
}

function claimCore(c) {
  return JSON.stringify({
    id: c.id,
    field: c.field,
    text: c.text,
    tier: c.tier == null ? null : c.tier,
    source: c.source == null ? null : c.source,
  });
}

function claimIds(claims) {
  return (Array.isArray(claims) ? claims : [])
    .filter((c) => c && typeof c === "object")
    .map((c) => c.id);
}

// --- collect layer GeoJSON -------------------------------------------------

const allFiles = walkFiles(ROOT, []);
const geojsonFiles = allFiles
  .filter((f) => f.endsWith(".geojson") && !isVendor(f))
  .sort();

/** pin_id -> [{ file, layer, fileStem, props, claims }] */
const pins = new Map();
/** claim_id -> [{ file, pinId, claim }] */
const claimsById = new Map();

let featureCount = 0;
let pinCount = 0;
let claimCount = 0;

for (const file of geojsonFiles) {
  const data = readJson(file);
  if (data == null) continue;

  if (typeof data !== "object" || Array.isArray(data) || data.type !== "FeatureCollection") {
    err("geojson", file, `expected FeatureCollection, got ${JSON.stringify(data && data.type)}`);
    continue;
  }
  if (!Array.isArray(data.features)) {
    err("geojson", file, "features must be an array");
    continue;
  }

  const idsInFile = new Map();
  let idsPresent = 0;

  data.features.forEach((feat, i) => {
    featureCount += 1;
    if (!feat || typeof feat !== "object" || Array.isArray(feat) || feat.type !== "Feature") {
      err("geojson", file, `features[${i}] must be a Feature`);
      return;
    }
    const props = feat.properties;
    if (props != null && (typeof props !== "object" || Array.isArray(props))) {
      err("geojson", file, `features[${i}] properties must be an object or null`);
    }
    const p = props && typeof props === "object" && !Array.isArray(props) ? props : {};
    const featId = p.id != null && p.id !== "" ? String(p.id) : `#${i}`;
    checkGeometry(feat.geometry, file, featId, "geometry");

    if (p.id != null && String(p.id).trim() !== "") {
      const pinId = String(p.id);
      idsPresent += 1;
      if (idsInFile.has(pinId)) {
        err("pin_id", file, `duplicate pin_id in file: ${pinId}`, `also features[${idsInFile.get(pinId)}]`);
      } else {
        idsInFile.set(pinId, i);
      }
      const rec = {
        file,
        layer: p.layer || p.layer_key || data.layer_key || null,
        fileStem: path.basename(file, ".geojson"),
        props: p,
        claims: Array.isArray(p.claims) ? p.claims : [],
      };
      if (!pins.has(pinId)) pins.set(pinId, []);
      pins.get(pinId).push(rec);
      pinCount += 1;

      const seenClaim = new Set();
      rec.claims.forEach((c, ci) => {
        if (!c || typeof c !== "object" || Array.isArray(c)) {
          err("claim-id", file, `claims[${ci}] is not an object`, pinId);
          return;
        }
        claimCount += 1;
        if (c.id == null || String(c.id).trim() === "") {
          err("claim-id", file, `claims[${ci}] is missing id`, pinId);
          return;
        }
        const cid = String(c.id);
        if (seenClaim.has(cid)) {
          err("claim-id", file, `duplicate claim id on the same pin: ${cid}`, pinId);
        }
        seenClaim.add(cid);
        if (c.field == null || String(c.field).trim() === "") {
          err("claim-id", file, `claim ${cid} is missing field`, pinId);
        }
        if (c.text == null || String(c.text) === "") {
          err("claim-id", file, `claim ${cid} is missing text`, pinId);
        }
        if (c.tier != null && c.tier !== "" && !KNOWN_TIERS.has(c.tier)) {
          warn("claim-id", file, `claim ${cid} has unexpected tier ${JSON.stringify(c.tier)}`, pinId);
        }
        if (!/^C\d+[a-z]?$/.test(cid)) {
          warn("claim-id", file, `claim id does not match the existing C… pattern: ${cid}`, pinId);
        }
        if (!claimsById.has(cid)) claimsById.set(cid, []);
        claimsById.get(cid).push({ file, pinId, claim: c });
      });

      if (p.claims != null && !Array.isArray(p.claims)) {
        err("claim-id", file, "properties.claims must be an array when present", pinId);
      }
    }
  });

  // A file that uses pin ids should give every feature one (overlays such as
  // travel-advisory-fills have none, and that is expected).
  if (idsPresent > 0 && idsPresent !== data.features.length) {
    err(
      "pin_id",
      file,
      `some features are missing properties.id (${idsPresent} of ${data.features.length} have an id)`
    );
  }
}

// Global uniqueness: the same pin_id in two files is an error.
for (const [pinId, recs] of pins) {
  if (recs.length > 1) {
    const where = recs.map((r) => rel(r.file)).join(", ");
    err("pin_id", null, `pin_id ${pinId} appears in more than one file: ${where}`);
  }
}

// Shared claim ids must carry the same body (intentional reuse across related pins).
let sharedClaimIds = 0;
for (const [cid, locs] of claimsById) {
  if (locs.length < 2) continue;
  sharedClaimIds += 1;
  const cores = new Set(locs.map((l) => claimCore(l.claim)));
  if (cores.size > 1) {
    const where = locs.map((l) => `${rel(l.file)} ${l.pinId}`).join("; ");
    err("claim-id", null, `claim ${cid} is reused with different field/text/tier/source: ${where}`);
  }
}

// --- claims-index.json -----------------------------------------------------

const indexPath = path.join(ROOT, "claims-index.json");
const claimsIndex = readJson(indexPath);
if (claimsIndex && typeof claimsIndex === "object") {
  if (!claimsIndex.layers || typeof claimsIndex.layers !== "object") {
    err("claim-id", indexPath, "missing layers object");
  } else {
    const expected = new Set(Object.keys(CLAIMS_INDEX_LAYERS));
    const actual = new Set(Object.keys(claimsIndex.layers));
    for (const k of expected) {
      if (!actual.has(k)) err("claim-id", indexPath, `missing built-in layer ${k}`);
    }
    for (const k of actual) {
      if (!expected.has(k)) {
        warn("claim-id", indexPath, `unexpected layer key ${k} (no file mapping)`);
      }
    }

    for (const [layerKey, fileName] of Object.entries(CLAIMS_INDEX_LAYERS)) {
      const layer = claimsIndex.layers[layerKey];
      if (layer == null) continue;
      if (typeof layer !== "object" || Array.isArray(layer)) {
        err("claim-id", indexPath, `layers.${layerKey} must be an object keyed by pin_id`);
        continue;
      }
      const file = path.join(ROOT, fileName);
      const data = readJson(file);
      if (data == null) continue;
      const feats = new Map();
      for (const feat of data.features || []) {
        const id = feat && feat.properties && feat.properties.id;
        if (id != null && String(id).trim() !== "") feats.set(String(id), feat.properties);
      }

      const indexIds = Object.keys(layer);
      const geoIds = new Set(feats.keys());
      for (const pinId of indexIds) {
        if (!geoIds.has(pinId)) {
          err(
            "claim-id",
            indexPath,
            `layers.${layerKey} pin_id ${pinId} is not in ${fileName} (composite ids must be kept whole)`
          );
        }
      }
      for (const pinId of geoIds) {
        if (!Object.prototype.hasOwnProperty.call(layer, pinId)) {
          err("claim-id", file, `pin_id ${pinId} is missing from claims-index layers.${layerKey}`);
        }
      }

      for (const pinId of indexIds) {
        const rec = layer[pinId];
        const props = feats.get(pinId);
        if (!props) continue;
        const indexClaims = rec && Array.isArray(rec.claims) ? rec.claims : [];
        const geoClaims = Array.isArray(props.claims) ? props.claims : [];
        const indexList = claimIds(indexClaims);
        const geoList = claimIds(geoClaims);
        if (JSON.stringify(indexList) !== JSON.stringify(geoList)) {
          err(
            "claim-id",
            indexPath,
            `claim id list for ${layerKey} ${pinId} does not match ${fileName}`,
            `index ${indexList.length} vs file ${geoList.length}`
          );
          continue;
        }
        for (let i = 0; i < indexClaims.length; i += 1) {
          const a = indexClaims[i];
          const b = geoClaims[i];
          if (!a || !b || typeof a !== "object" || typeof b !== "object") continue;
          if (claimCore(a) !== claimCore(b)) {
            err(
              "claim-id",
              indexPath,
              `claim ${a.id || i} on ${layerKey} ${pinId} differs from ${fileName} (field/text/tier/source)`
            );
          }
        }

        for (const set of rec.contested_sets || []) {
          for (const rid of set.covers_claim_ids || []) {
            if (!claimsById.has(rid)) {
              err(
                "claim-id",
                indexPath,
                `contested set ${set.set_id || "?"} on ${pinId} covers unknown claim ${rid}`
              );
            }
          }
        }
        for (const c of indexClaims) {
          for (const rid of (c && c.related_claim_ids) || []) {
            if (!claimsById.has(rid)) {
              err("claim-id", indexPath, `claim ${c.id} on ${pinId} related_claim_ids points at unknown ${rid}`);
            }
          }
        }
      }
    }
  }
} else if (claimsIndex != null) {
  err("claim-id", indexPath, "claims-index.json must be an object");
}

// related_claim_ids on geojson claims
for (const [cid, locs] of claimsById) {
  for (const loc of locs) {
    for (const rid of loc.claim.related_claim_ids || []) {
      if (!claimsById.has(rid)) {
        err("claim-id", loc.file, `claim ${cid} related_claim_ids points at unknown ${rid}`, loc.pinId);
      }
    }
  }
}

function pinLayerMatches(pinId, layer) {
  const recs = pins.get(pinId);
  if (!recs || !recs.length) return { foundPin: false, foundLayer: false };
  const want = normalizeLayer(layer);
  const foundLayer = recs.some((r) => {
    const aliases = [r.layer, r.fileStem, path.basename(r.file, ".geojson")];
    return aliases.some((a) => a && normalizeLayer(a) === want);
  });
  return { foundPin: true, foundLayer };
}

function checkJoinRows(scope, file, rows, requiredFields, opts) {
  if (!Array.isArray(rows)) {
    err(scope, file, `${opts.rowsKey} must be an array`);
    return { rows: 0, unresolved: 0 };
  }
  let unresolved = 0;
  rows.forEach((row, i) => {
    if (!row || typeof row !== "object") {
      err(scope, file, `${opts.rowsKey}[${i}] must be an object`);
      return;
    }
    for (const f of requiredFields) {
      if (row[f] == null || (typeof row[f] === "string" && row[f].trim() === "")) {
        err(scope, file, `${opts.rowsKey}[${i}] is missing ${f}`);
      }
    }
    const pinId = row.pin_id != null ? String(row.pin_id) : "";
    const layer = row.layer;
    if (!pinId) return;
    const { foundPin, foundLayer } = pinLayerMatches(pinId, layer);
    if (!foundPin) {
      unresolved += 1;
      err(scope, file, `${opts.rowsKey}[${i}] pin_id ${pinId} does not match any layer feature`);
    } else if (!foundLayer) {
      unresolved += 1;
      err(
        scope,
        file,
        `${opts.rowsKey}[${i}] pin_id ${pinId} has no feature on layer ${JSON.stringify(layer)} (join is pin_id + layer; composite ids are kept whole)`
      );
    }
  });
  return { rows: rows.length, unresolved };
}

// --- visitor rules ---------------------------------------------------------

const visitorPath = path.join(ROOT, "visitor-rules.json");
const visitor = readJson(visitorPath);
let visitorStats = { rows: 0, unresolved: 0 };
if (visitor && typeof visitor === "object") {
  if (visitor.join_key && !String(visitor.join_key).includes("pin_id")) {
    warn("visitor-rules", visitorPath, "join_key does not mention pin_id");
  }
  visitorStats = checkJoinRows("visitor-rules", visitorPath, visitor.rows, ["pin_id", "layer", "rule_line"], {
    rowsKey: "rows",
  });
} else if (visitor != null) {
  err("visitor-rules", visitorPath, "must be an object");
}

// --- Divine Name / Yahweh display (LSB footnote pack) ----------------------

const dnPath = path.join(ROOT, "tetragrammaton-display.json");
const dn = readJson(dnPath);
let dnStats = { rows: 0, unresolved: 0 };
if (dn && typeof dn === "object") {
  const lock = dn.display_lock;
  if (!lock || typeof lock !== "object") {
    err("tetragrammaton", dnPath, "missing display_lock (Divine Name footnote convention)");
  } else {
    if (!lock.footnote || !String(lock.footnote).includes("YHWH")) {
      err("tetragrammaton", dnPath, "display_lock.footnote must include the YHWH Divine Name convention");
    }
    if (!lock.fallback || !String(lock.fallback).includes("YHWH")) {
      err("tetragrammaton", dnPath, "display_lock.fallback must include the YHWH Divine Name convention");
    }
  }
  dnStats = checkJoinRows("tetragrammaton", dnPath, dn.display, ["pin_id", "layer"], { rowsKey: "display" });
  if (Array.isArray(dn.display)) {
    dn.display.forEach((row, i) => {
      if (row && typeof row.show_name_footnote !== "boolean") {
        err("tetragrammaton", dnPath, `display[${i}] show_name_footnote must be a boolean`, row.pin_id);
      }
    });
  }
} else if (dn != null) {
  err("tetragrammaton", dnPath, "must be an object");
}

// --- travel advisory join (same pin_id + layer convention) -----------------

const ptaPath = path.join(ROOT, "pin-travel-advisory.json");
const pta = readJson(ptaPath);
let ptaStats = { rows: 0, unresolved: 0 };
if (pta && typeof pta === "object") {
  ptaStats = checkJoinRows("pin-travel-advisory", ptaPath, pta.rows, ["pin_id", "layer"], { rowsKey: "rows" });
} else if (pta != null) {
  err("pin-travel-advisory", ptaPath, "must be an object");
}

// --- report ----------------------------------------------------------------

const summary = [
  `Repo: ${ROOT}`,
  `GeoJSON files: ${geojsonFiles.length}`,
  `Features: ${featureCount}`,
  `Pins (properties.id): ${pinCount} unique pin_ids: ${pins.size}`,
  `Claims: ${claimCount} unique claim ids: ${claimsById.size} reused on more than one pin: ${sharedClaimIds}`,
  `Visitor-rule rows: ${visitorStats.rows}`,
  `Divine Name display rows: ${dnStats.rows}`,
  `Travel-advisory rows: ${ptaStats.rows}`,
];

console.log("DigIntoScripture data validation (report only; no files were changed)");
console.log("=".repeat(72));
summary.forEach((line) => console.log(line));
console.log("");

if (errors.length) {
  console.log(`ERRORS (${errors.length})`);
  errors.forEach((e) => console.log(`  - ${e}`));
  console.log("");
} else {
  console.log("ERRORS (0)");
  console.log("");
}

if (warnings.length) {
  console.log(`WARNINGS (${warnings.length})`);
  warnings.forEach((w) => console.log(`  - ${w}`));
  console.log("");
} else {
  console.log("WARNINGS (0)");
  console.log("");
}

if (errors.length) {
  console.log("FAILED");
  process.exit(1);
} else {
  console.log("OK");
  process.exit(0);
}
