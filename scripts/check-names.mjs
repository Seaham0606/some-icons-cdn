// Fails when a folder, file name or index.json entry does not follow the naming standard
// (see AGENTS.md). It never changes a file.
import fs from "node:fs";
import path from "node:path";
import { STYLES } from "./styles.mjs";

const ASSETS = "icon-assets";
const styles = Object.values(STYLES);
const problems = [];

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = `${dir}/${e.name}`;
    return e.name.startsWith(".") ? [] : e.isDirectory() ? walk(p) : [p];
  });

for (const file of walk(ASSETS)) {
  const inside = file.slice(ASSETS.length + 1);
  const style = styles.find((s) => inside.startsWith(`${s.folder}/`));
  if (!style) { problems.push(`${file}: not in one of ${styles.map((s) => s.folder).join(", ")}`); continue; }
  const rest = inside.slice(style.folder.length + 1).split("/");
  const name = rest.pop();
  const ok = style.round ? /^[a-z0-9]+(-[a-z0-9]+)*\.(svg|data\.json)$/ : /^[a-z0-9]+(-[a-z0-9]+)*\.svg$/;
  if (rest.length !== 1 || !ok.test(name)) problems.push(`${file}: expected ${style.folder}/<category>/<kebab-case-name>.svg`);
}

const keys = new Map(styles.flatMap((s) => [[s.key, [s.key, ".svg"]], ...(s.round ? [[s.round, [s.key, ".data.json"]]] : [])]));
const index = JSON.parse(fs.readFileSync("index.json", "utf8"));
for (const name of index.styles) if (!STYLES[name]) problems.push(`index.json: unknown style "${name}"`);
const seen = new Set();
for (const icon of index.icons) {
  const id = `${icon.category}/${icon.id}`;
  if (seen.has(id)) problems.push(`index.json: ${id} is listed twice`);
  seen.add(id);
  for (const [key, rel] of Object.entries(icon.files)) {
    const rule = keys.get(key);
    if (!rule) { problems.push(`index.json: ${id} has unknown key "${key}"`); continue; }
    // line and fill stand in for each other when an icon has only one of them
    const folders = key === "line" || key === "fill" ? ["line", "fill"] : [STYLES[rule[0]].folder];
    if (!folders.some((f) => rel.startsWith(`${ASSETS}/${f}/`)) || !rel.endsWith(rule[1]))
      problems.push(`index.json: ${id} "${key}" points at ${rel}`);
    else if (!fs.existsSync(path.resolve(rel))) problems.push(`index.json: ${id} points at a missing file, ${rel}`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Names are fine: ${index.icons.length} icons.`);
