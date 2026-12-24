import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const ICON_ROOT = "icon-assets";
const OUTPUT = "index.json";
// Every number ever handed out, by "category/name". Entries are never removed or renumbered.
const IDS = "ids.json";

// Define which styles your plugin supports
const KNOWN_STYLES = ["filled", "outline", "color"];
// Only cross-duplicate between mono styles — never auto-fill color paths
const MONO_STYLES = ["filled", "outline"];

function walk(dirAbs) {
  const out = [];
  for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    const p = path.join(dirAbs, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function normalizeId(filename) {
  return filename.replace(/\.svg$/i, "").replace(/_/g, "-");
}

function uniq(arr) {
  return Array.from(new Set(arr));
}

const iconRootAbs = path.join(ROOT, ICON_ROOT);
if (!fs.existsSync(iconRootAbs)) {
  console.error(`Missing folder: ${ICON_ROOT}`);
  process.exit(1);
}

const svgFilesAbs = walk(iconRootAbs).filter((p) => p.toLowerCase().endsWith(".svg"));

// Use a map for O(1) merging instead of icons.find()
const iconsMap = new Map();
const stylesSet = new Set();

for (const abs of svgFilesAbs) {
  const rel = toPosix(path.relative(ROOT, abs)); // icon-assets/outline/weather/weather-cloud.svg
  const parts = rel.split("/");

  // Expect: icon-assets/<style>/<category>/<file>.svg
  const style = parts[1] || "outline";
  // Variable drawings are one level deeper: icon-assets/variable/<outline|filled>/<category>/<file>.svg
  const isVariable = style === "variable";
  const category = (isVariable ? parts[3] : parts[2]) || "misc";
  const file = parts[parts.length - 1];

  const id = normalizeId(file);

  // Only record known styles, ignore any unexpected folder names.
  // Variable drawings are recorded as files but are not listed styles. "variable" and "round" are
  // the outline ones; the filled ones are "variableFilled" and "roundFilled".
  if (!KNOWN_STYLES.includes(style) && !isVariable) continue;
  const filled = isVariable && parts[2] === "filled";
  if (isVariable && !filled && parts[2] !== "outline") {
    console.warn(`Skipped, not in variable/outline or variable/filled: ${rel}`);
    continue;
  }

  stylesSet.add(style);

  const key = `${category}/${id}`;
  let icon = iconsMap.get(key);

  if (!icon) {
    const baseTags = id.split("-").filter(Boolean);
    const tags = uniq([category, ...baseTags]);

    icon = { id, category, tags, files: {} };
    iconsMap.set(key, icon);
  }

  icon.files[filled ? "variableFilled" : style] = rel;

  // Corner radii saved by the Icon Tool sit beside the variable drawing: <name>.data.json
  const round = rel.replace(/\.svg$/i, ".data.json");
  if (isVariable && fs.existsSync(path.join(ROOT, round))) icon.files[filled ? "roundFilled" : "round"] = round;
}

// Post-pass: if an icon only has one mono style, mirror it to the other mono style.
// Color paths are never auto-filled.
let duplicatedCount = 0;

for (const icon of iconsMap.values()) {
  const presentMono = MONO_STYLES.filter((s) => icon.files[s]);

  if (presentMono.length === 1) {
    const existingPath = icon.files[presentMono[0]];

    for (const s of MONO_STYLES) {
      if (!icon.files[s]) icon.files[s] = existingPath;
    }

    duplicatedCount += 1;
  }
}

const icons = Array.from(iconsMap.values()).sort((a, b) =>
  (a.category + "/" + a.id).localeCompare(b.category + "/" + b.id)
);

// Numeric IDs: keep the ones already given, then continue from the highest in index order.
const idsAbs = path.join(ROOT, IDS);
const ids = fs.existsSync(idsAbs) ? JSON.parse(fs.readFileSync(idsAbs, "utf8")) : {};
let last = Math.max(0, ...Object.values(ids).map(Number));
const fresh = [];
const numbered = icons.map(({ id, ...rest }) => {
  const key = `${rest.category}/${id}`;
  if (!ids[key]) {
    ids[key] = String(++last).padStart(4, "0");
    fresh.push(`${ids[key]} ${key}`);
  }
  return { id, num: ids[key], ...rest };
});
if (last > 9999) {
  console.error("Out of 4-digit IDs.");
  process.exit(1);
}
const gone = Object.keys(ids).filter((key) => !iconsMap.has(key));
if (gone.length) {
  console.warn(
    `Numbers with no icon (if one was renamed or moved, rename its key in ${IDS} to keep the number):\n` +
      gone.map((key) => `  ${ids[key]} ${key}`).join("\n"),
  );
}
fs.writeFileSync(idsAbs, JSON.stringify(ids, null, 2) + "\n");

const index = {
  version: "1.0.0",
  defaultSize: 16,
  styles: KNOWN_STYLES.slice(), // keep stable and explicit
  icons: numbered,
};

fs.writeFileSync(path.join(ROOT, OUTPUT), JSON.stringify(index, null, 2) + "\n");

console.log(
  `Generated ${index.icons.length} icons (${fresh.length} new IDs), styles: ${index.styles.join(", ")}, duplicated single-style icons: ${duplicatedCount}`
);
