// Fails when a mono icon has a hard-coded colour. It never changes a file:
// icons are normalized locally with the Some Icons tool before they are committed.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.argv[2] ?? "icon-assets";
const ALLOWED = /^(none|currentcolor|url\(.*)$/i;

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "color" ? [] : walk(p); // colour icons keep their colours
    return p.toLowerCase().endsWith(".svg") ? [p] : [];
  });

const problems = [];
for (const file of walk(ROOT)) {
  // masks and clip paths use colour to mean something else
  const svg = fs.readFileSync(file, "utf8").replace(/<(defs|clipPath|mask)\b[\s\S]*?<\/\1>/g, "");
  if (!/<svg\b[^>]*\sfill\s*=/.test(svg)) problems.push(`${file}: <svg> has no fill, so it would draw black`);
  // a filled variable drawing is kept as exported: black is the shape, white what is cut out of it
  const cuts = /(^|\/)variable\/filled\//.test(file.split(path.sep).join("/"));
  for (const [, name, value] of svg.matchAll(/[\s;"'](fill|stroke)\s*(?:=\s*["']|:\s*)([^"';]+)/g))
    if (!ALLOWED.test(value.trim()) && !(cuts && /^(white|black|#fff(fff)?|#000(000)?)$/i.test(value.trim()))) problems.push(`${file}: ${name} is ${value.trim()}, expected currentColor`);
}

if (problems.length) {
  console.error([...new Set(problems)].join("\n"));
  process.exit(1);
}
console.log("All mono icons use currentColor.");
