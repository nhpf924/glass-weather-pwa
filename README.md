# Glass Weather PWA

Calm blue-and-white liquid glass weather app, published with GitHub Pages.

**Live app:** https://nhpf924.github.io/glass-weather-pwa/

## Features
- Current conditions, next 24 hours and 10-day forecast from [Open-Meteo](https://open-meteo.com/)
- **Best Sky Window**: hourly score timeline and the best time to be outside, with rain/leave-by guidance
- Animated rain radar map ([RainViewer](https://www.rainviewer.com/) tiles over OpenStreetMap) — drag to pan, pinch/button zoom, full-screen mode
- 10-day forecast sits directly under the next-24-hours section
- Air quality map and AQI number with PM2.5/PM10/NO2/ozone/pollen (Open-Meteo Air Quality API)
- Moon phase, illumination, position (altitude/azimuth), moonrise/moonset and Sun arc, calculated on-device
- Apple Weather-style scroll cards: precipitation, feels-like, humidity/dew point, UV, visibility, pressure trend, wind compass, cloud cover
- Everything is free — no premium tier, no codes, no account
- Default place: Berlin (52.52, 13.41)
- Celsius/Fahrenheit and km/h/mph settings
- Location by phone GPS (only when you tap the button) or town search
- Installable PWA: Home Screen icon, standalone full-screen launch and offline app shell
- Settings saved only in your browser on this device; no account, password or tracking

## Install on iPhone
Tap **Install app** in the app for a guided sheet, or:
1. Open the live app in Safari.
2. Tap **Share**.
3. Tap **Add to Home Screen**, keep **Open as Web App** on, then tap **Add**.

On Android/desktop Chrome or Edge, use the in-app **Install app** button if offered, or the browser menu's Install option.

## Notes
This static GitHub Pages version intentionally has no email sign-in: GitHub Pages cannot securely store accounts. The optional name/email field in Settings is a local label only and never leaves the device.

Real PNG icons live in `icons/` (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-512.png`, `favicon-64.png`) because iOS ignores SVG home-screen icons. Base64 copies (`icons/*.png.b64`) are kept so the `Decode PNG icons` workflow can regenerate them.
