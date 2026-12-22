// Picks the version to publish: the one in package.json when it is newer than npm's,
// otherwise npm's latest with the patch number raised. Raise package.json by hand for
// a minor or major release. The change is not committed.
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const file = "packages/icons-react/package.json";
const pkg = JSON.parse(fs.readFileSync(file, "utf8"));
const latest = execFileSync("npm", ["view", pkg.name, "version"], { encoding: "utf8" }).trim();

const parts = (v) => v.split(".").map(Number);
const newer = (a, b) => {
  const [x, y] = [parts(a), parts(b)];
  const i = x.findIndex((n, i) => n !== y[i]);
  return i >= 0 && x[i] > y[i];
};

if (!newer(pkg.version, latest)) {
  const [major, minor, patch] = parts(latest);
  pkg.version = `${major}.${minor}.${patch + 1}`;
}
fs.writeFileSync(file, JSON.stringify(pkg, null, 2) + "\n");
console.log(`Publishing ${pkg.name}@${pkg.version} (npm has ${latest}).`);
