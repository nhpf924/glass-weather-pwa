# Project Glass — real apps (formerly Glass Suite v2)
Renamed to Project Glass on 31 Dec 2026 (board approved); individual Glass app names unchanged. UI v6 (31 Dec 2026): same liquid-glass look as Glass Weather v12 - calm blue/white gradient sky, glass bubbles, spring/pop/bob animations (reduced-motion respected), full-screen iPhone-first layout, theme #bcdfff, service-worker caches v6. Published to GitHub Pages suite/ with board approval 31 Dec 2026. Each app is a separate installable PWA (own manifest, PNG icons incl. apple-touch-icon, versioned service worker offline cache). Weather is the existing live Glass Weather.

- Glass Darts: 301/501/701, 1-4 players, legs/sets, visit or dart-by-dart entry, bust/double-out rules, checkout routes 170-2, persisted stats, practice modes.
- Glass Chess: full legal moves (castling/en passant/promotion/draws), minimax alpha-beta bot depth 1-3, SAN, eval bar, 7 puzzles, saved game/stats. Perft verified 20/400/8902 and Kiwipete 48/2039/97862.
- Glass Print (add any custom printer: name, build volume, heated bed, AMS/multi, notes; A1/Tina presets): A1 + Tina2C profiles, filament inventory (seeded SUNLU/AMOLEN 250g, editable), print log with gram deduction/undo, true-cost calculator, low-stock warnings, export/import.
- Glass Notes: notes/tags/pin/search + tasks due/priority/filters, local only, export/import.
- Glass Music: plays user's own audio files, queue/shuffle/repeat/seek, MediaSession, visualiser, IndexedDB file storage with session fallback.
- Glass Sky: on-device Sun/Moon/twilight maths + Open-Meteo Best Sky Window, cached forecast. Approximate; no planets.
- Glass Coast: live Open-Meteo marine+forecast (Eastbourne/Brighton/GPS/manual), sea score, beach window. NO UKHO tide times - modelled sea level only, labelled.
- Glass AI: local offline tools (not a language model) + Pollinations free online (verified 31 Dec 2026, rate-limited ~1/45s, 30/day/IP best-effort, data leaves device) + bring-your-own-key OpenAI-compatible (key local only). No embedded key, nothing spent.
- Project Glass hub + Glass OS: launcher linking separate apps + live Weather, install instructions, honest limits.

Limitations: not yet tested on Noah's iPhone; SW/install need HTTPS (published) or localhost; iOS may evict PWA storage; Pollinations free tier may change/end and is NOT high-usage; BYOK may hit CORS; Coast tides need UKHO; astronomy approximate (moonrise/set ~+/-30min).

- Glass Weather (Project Glass edition): `glass-weather/` — duplicate of root Glass Weather v12 with ☰ Apps nav; original at repo root unchanged.

## 31 Dec 2026 evening upgrade
- Glass AI custom: Auto fallback Pollinations (verified) -> LLM7/OVH experimental, model/persona pickers, streaming, multi-chat, copy/regenerate/edit, DeepSeek/OpenAI/custom BYOK presets (DeepSeek needs own key/balance, no free no-key), local tools. Third-party providers see text; no no-collection claim online.
- Darts voice caller/checkout trainer/share; Chess openings/analysis arrow/eval graph/PGN/FEN; Print AMS planner/queue/maintenance/labels; Notes markdown/checklists/focus timer/backup reminder.
- Hub search/recent/theme preview; Music sleep timer/speed/lyrics/playlist export; Sky planets/ISS position/observation log; Coast favourites/compare/walk planner; OS spotlight/widgets/snap; internal Weather favourites/chart/heads-up banner.
