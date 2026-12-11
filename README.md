# FODMAP Daily

A lightweight, iPhone-first daily FODMAP food and gut-feeling tracker that runs 100% locally in the browser with no account or backend.

**Live app:** https://raimundsc.github.io/fodmap-tracker/

## What it does
- **Daily check-in (`Today`)**: Rate how you feel (1–5), tag optional symptoms (bloating, cramping, gas, urgency, reflux, nausea, fatigue, brain fog), add a short note, and tap the FODMAP-related foods you ate that day.
- **Correlations (`Insights`)**: Compare your average feeling on **High vs. Low FODMAP** days, view a **14-day pattern chart**, spot **suspected trigger foods**, and see sensitivity by **FODMAP group** (*Fructans, Lactose, Fructose, GOS, Polyols*). Toggle between **Same-Day** and **Next-Day (+24h)** effects.
- **Timeline & Food List (`History` & `Foods`)**: Review or edit past days and star your frequent foods to pin them to the top.
- **Local storage & backups**: All logs stay on-device in `localStorage` with JSON export/import in the settings sheet.

## Add to iPhone Home Screen
1. Open https://raimundsc.github.io/fodmap-tracker/ in **Safari**.
2. Tap **Share** → **Add to Home Screen**.
3. Launch it like a native app — works offline via Service Worker.

## Local development
No build step required. Serve the repo root with any static HTTP server:

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765/.
