# Some Icons CDN: rules for people and agents

## Style names (permanent)

| Display name | Folder | `index.json` key |
| --- | --- | --- |
| Line | `line` | `line` |
| Fill | `fill` | `fill` |
| Variable/Line | `variable/line` | `variableLine` |
| Variable/Fill | `variable/fill` | `variableFill` |
| Color | `color` | `color` |

- Figma is the source of truth. Change a name there first, then here.
- Do not use "Outline" or "Filled" as style names, and add no aliases or redirects for them.
- `scripts/styles.mjs` is the list the scripts read. `npm run check:names` checks folders, file names
  and `index.json`; CI runs it before committing the index and before publishing to npm.
- "outline" for turning strokes into shapes, SVG `fill` and CSS `outline` are other things.
- Files are `<style folder>/<category>/<kebab-case-name>.svg`.

## Releases

Pushing to `main` publishes `@someicons/icons-react` to npm and deploys the CDN. A change that removes
or renames exports needs a higher version in `packages/icons-react/package.json` in the same commit.
