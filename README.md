# Herbarium Bellows

A botanical-forge 2D strategy game set inside layered glass conservatories. Align pressed-flora bellows and regulate air pressure to keep every forge hearth within its safe temperature range without alerting patrolling sentries or letting drifting spores choke your conduits.

## Objective

- Route warm airflow from pressed-flora bellows through glass-and-brass conduits to each forge hearth.
- Keep **all hearths** inside their safe target temperature range (`STABLE`) long enough to fill the **Stability** meter to `100%`.
- **Level 1 (Glasshouse Apothecary):** Guided 4-step tutorial with 2 bellows and 2 hearths, free of hazards. Completing Level 1 unlocks Level 2.
- **Level 2 (Grand Iron & Orchid Wing):** Full conservatory with 4 bellows, 3 linked hearths, patrolling sentries, and cycling spore clouds.

## Controls

- **Mouse:** Click any bellows on the conservatory map (or its `#1–#4` chip in the side panel) to select it.
- **Select Bellows:** `1` – `4`
- **Rotate / Align Nozzle:** `Q` / `E`, `A` / `D`, or `Left` / `Right` Arrow (or bottom bar buttons)
- **Adjust Pressure:** `W` / `S` or `Up` / `Down` Arrow (or bottom bar buttons)
- **Pump Air Pulse:** `Space` (or **Pump Air** button)

## Hazards

- **Sound-Sensitive Sentries:** Patrol the central walkway in Level 2. Rotating or pumping bellows raises the **Sentry Alert** meter (especially when a sentry is nearby). Pause actions briefly to let the alert decay. Reaching `100%` alert ends the run.
- **Drifting Spore Clouds:** Move through the conservatory on a repeating cycle, contaminating any air paths they cross (`CHOKED`) and reducing airflow until the cloud passes.
- **Unsafe Hearth Timer:** Leaving any hearth too cool or too hot for too long breaches the conservatory.

## How to Open & Play

1. Open `index.html` directly in any modern desktop browser (Chrome, Edge, Firefox, Safari).
2. Or serve the folder with any static HTTP server (for example `npx serve .` or `python -m http.server`) and open the served URL.
