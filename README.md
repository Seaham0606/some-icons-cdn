# Some Icons

A clean, lightweight icon set designed for modern interfaces, with a Figma plugin for fast insertion and consistent sizing. The same SVGs publish as **[`@someicons/icons-react`](https://www.npmjs.com/package/@someicons/icons-react)** for React apps.

This project is focused on clarity, consistency, and scalability, making it suitable for product design, UI systems, and early engineering handoff.

## Features

- **Five styles** — Line, Fill, Variable/Line, Variable/Fill and Color, on a consistent grid
- **Default size** — 16 × 16 pixels
- **Semantic naming** — Simple, predictable names (e.g., `weather-cloud`, `weather-cloud-alt`)
- **Figma plugin** — Insert icons directly into your canvas
- **React components** — Tree-shakeable package `@someicons/icons-react` generated from this repo
- **Editable vectors** — Icons remain fully editable after insertion
- **Free and open** — Open source and free to use

## Figma Plugin

The Figma plugin allows you to browse and insert icons directly into your canvas.

## Naming Convention

All icons follow lowercase kebab-case naming:

```
collection-icon-name
collection-icon-name-alt
```

### Examples

- `weather-cloud`
- `weather-cloud-alt`
- `system-close`
- `ui-search`

This naming convention avoids collisions and keeps the API stable for future exports.

## Numeric IDs

Each icon in `index.json` also has a 4-digit `num` (`0001`, `0002`, …) for quick internal
reference. It names the icon across all its variants; the React package and file names keep
the semantic names.

The variable drawing is the source of truth. A new icon, including a variation of an
existing one (say `phone-alt`), takes the next free number at the end of the list. Its
number says nothing about which icon it is related to.

To point at one file, add a suffix; the bare number is the variable drawing.

| ID | File |
| --- | --- |
| `0001` | variable (stroke) |
| `0001-l` | Line (the stroke expanded) |
| `0001-f` | Fill |
| `0001-c` | Color |

`ids.json` records every number handed out, so numbers never shift or get
reused. When you rename or move an icon, rename its key there to keep its number.

## Styles

Figma is the source of truth. The folders, the `index.json` keys and the Figma frames use the same names.

| Style | Folder under `icon-assets/` | `index.json` key | Corner data key |
| --- | --- | --- | --- |
| Line | `line/` | `line` | |
| Fill | `fill/` | `fill` | |
| Variable/Line | `variable/line/` | `variableLine` | `roundLine` |
| Variable/Fill | `variable/fill/` | `variableFill` | `roundFill` |
| Color | `color/` | `color` | |

Variable drawings keep live strokes. In a Variable/Fill drawing, white marks what is cut out. Put the
Icon Tool's `<name>.data.json` beside a variable drawing to let the website change its roundness.
An icon with only one of Line and Fill lists that file under both keys.

## Icon Design Guidelines

- **Grid**: 16 × 16
- **Variable drawings**: Use strokes (not expanded shapes)
- **Stroke weight**: Consistent across the set
- **Line caps and joins**: variable drawings are drawn sharp (flat ends, miter joins); rounded versions use round ones
- **Optical padding**: Applied consistently

Icons are designed to scale cleanly via code. Pixel-perfect size variants may be added later if needed.

## Repository Structure

```
packages/
  icons-react/          # @someicons/icons-react (see packages/icons-react/README.md)
icon-assets/
  line/<category>/
  fill/<category>/
  color/<category>/
  variable/
    line/<category>/
    fill/<category>/
index.json
```

- `icon-assets/` contains all SVG files organized by style and category
- `index.json` contains icon metadata and paths
- SVGs are served from `https://some-icons-cdn.vercel.app/`
- Versioning is handled via tagged releases

## Icon Categories

Icons are organized into the following categories:

- **Arrow** — Directional and navigation icons
- **Communication** — Messaging, phone, and contact icons
- **Content** — Document, book, and editing icons
- **Device** — Hardware and device-related icons
- **General** — Common UI elements and actions
- **Media** — Audio, video, and playback icons
- **Symbol** — Symbols and special characters
- **Weather** — Weather and climate icons

## Using the Icons Programmatically

### React (npm)

Install and import generated components (React 17+):

```bash
npm install @someicons/icons-react
```

```tsx
import { Cloud } from "@someicons/icons-react";

<Cloud size={20} aria-hidden />
```

Build scripts and full API (props, subpath imports, regenerating from SVGs) live in [`packages/icons-react/README.md`](packages/icons-react/README.md). From the repo root you can run `npm run build:react:all` to regenerate icons and build the package.

### Raw SVGs

```
https://some-icons-cdn.vercel.app/index.json
https://some-icons-cdn.vercel.app/icon-assets/line/weather/cloud.svg
https://some-icons-cdn.vercel.app/icon-assets/fill/weather/cloud.svg
```

Read paths from `index.json`. To pin a version, use a Git tag on
`https://raw.githubusercontent.com/Seaham0606/some-icons-cdn/<tag>/icon-assets/`.

## Roadmap

- More icon categories
- Size-specific tuning for small icons
- Component exports for other frameworks (e.g. Vue)
- Improved plugin browsing and grouping

## License

MIT License

Copyright © 2026 Sihan Liu

## Credits

Designed and maintained by Sihan.

Current progress:

1905/2000 icons