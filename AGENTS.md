# FODMAP Daily — Agent & Architecture Guide

This guide documents how the **FODMAP Daily** web app is structured, how its data and correlation logic work, and conventions to follow when making changes.

## Purpose & product principles
- **Daily, not weekly**: Tracks daily intake of FODMAP-relevant foods alongside how the user felt that day. It is not a calorie, macro, or meal-variety tracker.
- **Curated catalog only**: All foods come from the built-in catalog (`foods.js`). There is intentionally no custom food creation UI; add new foods directly to `window.DEFAULT_FOODS`.
- **iPhone-first & offline**: Designed for mobile Safari / iOS Home Screen PWA use (`viewport-fit=cover`, safe-area insets, bottom tab bar, touch-friendly controls, `localStorage` persistence, and Service Worker caching).
- **No build step**: Plain static HTML, CSS, and vanilla JavaScript deployed directly to GitHub Pages (`.nojekyll` disables Jekyll processing).

## File map
| File | Responsibility |
| --- | --- |
| `index.html` | Single-page shell with 4 views (`Today`, `Insights`, `History`, `Foods`), bottom tab bar, and Settings/Backup sheet. |
| `styles.css` | Mobile-first styling, CSS custom properties, safe-area padding, High/Moderate/Low semantic color tokens, and iOS-style bottom sheet modal. |
| `foods.js` | Canonical food catalog (`window.DEFAULT_FOODS`), FODMAP groups (`window.FODMAP_GROUPS`), symptoms (`window.SYMPTOMS`), and 1–5 feeling scale (`window.FEELING_LEVELS`). |
| `app.js` | Application state, `localStorage` persistence, daily logging UI, Insights correlation engine, 14-day inline SVG chart, History & Foods views, JSON export/import, and Service Worker registration. |
| `manifest.json` | PWA web app manifest (standalone portrait mode, theme color, PNG + SVG icons). |
| `sw.js` | Cache-first Service Worker for offline use. **Bump `CACHE_NAME`** whenever static assets change so installed iOS PWAs refresh cleanly. |
| `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon.svg` | App icons. iOS requires opaque PNG (`apple-touch-icon.png`, 180×180) because Safari ignores SVG for Home Screen icons. |
| `icons/*.png` | Resized 96×96 transparent food icons in a glossy 3D Apple-emoji style (matching `~/projects/plant-points/icons`). |
| `icons-originals/*.png` | Full-resolution source PNGs retained for future edits. |

## Data model & persistence
- Stored in `localStorage` under `STORAGE_KEY = 'fodmap_daily_v1'`.
- Shape:
  ```json
  {
    "foods": [...],
    "favorites": ["garlic", "onion", "..."],
    "logs": {
      "2026-12-11": {
        "feeling": 4,
        "symptoms": ["bloating"],
        "foods": ["garlic", "rice"],
        "note": "Optional short note"
      }
    }
  }
  ```
- **Date keys** are always local-timezone `YYYY-MM-DD` strings (`toDateKey()` / `parseDateKey()`). Never use `toISOString().slice(0, 10)` to avoid UTC midnight drift.
- **Canonical food IDs**: `loadState()` always loads `window.DEFAULT_FOODS` as the source of truth for food metadata (`name`, `level`, `group`, `icon`, `emoji`). Never casually rename existing food `id` values, as `logs[date].foods` and `favorites` reference them by ID.
- **Empty day cleanup**: If a day has `feeling === null`, no symptoms, no foods, and an empty note, its key is removed from `state.logs`.
- **Backup export/import**: Exports/imports JSON from the Settings sheet. Importing replaces `logs` and `favorites` while keeping the app's canonical `DEFAULT_FOODS`.

## Correlation engine (`renderInsights()` in `app.js`)
- Supports two lag modes via the `Same-Day Effect` (`lag = 0`) and `Next-Day (+24h)` (`lag = 1`) toggle.
- Builds `(foodDate → feelingDate)` pairs where `foodDate` has ≥1 logged food and `feelingDate = foodDate + lag` has a non-null feeling rating (1–5).
- **High vs. Low FODMAP Days**: Compares mean feeling score on days with ≥1 `high` FODMAP food vs. days with zero `high` FODMAP foods.
- **14-Day Pattern Chart**: Inline SVG pairing daily High-FODMAP food counts (bars) with daily feeling scores (line & colored dots) over the last 14 calendar days.
- **Suspected Trigger Foods**: Evaluates foods logged on ≥2 paired days, comparing average feeling with the food vs. days without it (`delta = avgWith - avgWithout`). Displays foods with `delta <= -0.25` or non-low foods with `avgWith <= 3.2`, sorted by largest negative delta.
- **By FODMAP Group**: Computes average feeling score across days containing each non-low FODMAP group (`Fructans`, `Lactose`, `Fructose`, `GOS`, `Polyols`).

## Food icons pipeline
- `renderFoodIcon(food, size)` renders `<img class="food-icon" src="...">` when `food.icon` is defined, and falls back to `food.emoji` (native Apple emoji on iOS).
- Keep PNG icons in `icons/` sized to **96×96 px** with transparent backgrounds and centered proportions, matching the glossy 3D Apple-emoji aesthetic.
- Retain full-resolution transparent originals in `icons-originals/`.
- Prefer native emojis when iOS already has a clear, recognizable food emoji (`🧄`, `🧅`, `🍎`, `🥝`, `🫑`, `🥛`, `🥚`, `🍚`, etc.), and use custom PNGs for foods without a crisp native emoji (`mushrooms`, `cauliflower`, `yogurt`, `oats`, `sourdough`, `rye-bread`, `zucchini`, `hummus`, `tofu`, etc.).

## Editing & verification checklist
1. Keep user-entered text (such as daily notes) escaped via `escapeHtml()` when building HTML strings.
2. When adding a food to `foods.js`, use a stable lowercase kebab-case `id`, set `level` (`high` | `moderate` | `low`), `group`, `category`, `emoji`, and optional `icon: './icons/<name>.png'`.
3. Bump `CACHE_NAME` in `sw.js` after editing `index.html`, `styles.css`, `foods.js`, `app.js`, or app icons.
4. Run `node --check foods.js && node --check app.js` before committing.
5. Verify in a mobile-width browser viewport that all tabs render with zero console errors and all `/icons/*.png` assets return HTTP 200.
