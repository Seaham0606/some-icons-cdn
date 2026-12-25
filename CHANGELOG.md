# Changelog

## 0.3.0 — 25 December 2026 (breaking)

The styles are now **Line**, **Fill**, **Variable/Line**, **Variable/Fill** and **Color**. There are no
aliases or redirects for the old names.

| What | Before | After |
| --- | --- | --- |
| Folders | `icon-assets/outline/`, `filled/` | `icon-assets/line/`, `fill/` |
| Variable folders | `variable/outline/`, `variable/filled/` | `variable/line/`, `variable/fill/` |
| `index.json` keys | `outline`, `filled`, `variable`, `variableFilled` | `line`, `fill`, `variableLine`, `variableFill` |
| Corner data keys | `round`, `roundFilled` | `roundLine`, `roundFill` |
| `@someicons/icons-react` | `CloudFilled` | `CloudFill` (Line names such as `Cloud` are unchanged) |

No drawing changed. The radius field named `round` inside `.data.json` files is unchanged.
