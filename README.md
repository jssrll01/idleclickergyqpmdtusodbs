# Idle Clicker

An idle business clicker built with React and Vite. Start a lemonade stand, hire a team, unlock ten businesses and grow an empire, even while the app is closed. Virtual currency only: no payments, no ads, no accounts, no gambling mechanics.

## Features

- Tap to earn with critical taps, combo meter and floating values
- Ten business ladder with per-level cost scaling and milestone multipliers
- Click, global, per-business and research upgrades with buy x1, x10, x100 and Max
- Staff roles (Manager, Accountant, Marketer, Engineer, Trainer) with training and assignments
- Offline earnings with an adjustable cap, efficiency upgrades and a welcome-back summary
- 30+ achievements, daily challenges, long-term milestones and a 7 day bonus streak
- Reinvest system for permanent income shares
- Lucky bonuses, golden opportunities, market events and timed boosts
- SVG charts, per-business profit breakdown and records
- Customization: accent presets, number format, currency, motion, density, layout, left-handed mode, sound and haptics
- Export and import saves with checksum validation, rolling backup save, storage indicator
- Installable PWA with offline support and update prompt

## Tech

React 18, Vite 5, Zustand, React Router (HashRouter), lucide-react. Saves live in localStorage only.

## Project structure

    src/pages        one file per page
    src/components   shared UI, charts, shell
    src/components/ui  buttons, controls, modals, inputs
    src/hooks        game loop, settings, shortcuts, protection
    src/lib          economy, formatting, storage, PWA, sound
    src/store        game store, UI store, default state and validation
    src/data         businesses, upgrades, staff, achievements, milestones, events
    public           manifest, service worker, icons, headers
    scripts          economy self-test and icon generator

## Run locally

    npm install
    npm run dev

Other scripts:

    npm run selftest   economy simulation and validation checks
    npm run build      production build into dist
    npm run preview    serve the production build
    npm run deploy     wrangler deploy (needs Cloudflare login)

## Icons

    python3 scripts/make-icons.py

The script uses only the Python standard library. It writes the SVG source plus PNG sizes (192, 512, maskable 512, apple-touch 180, favicon 32 and 16) into public and prints a verification list. If Python is missing on Alpine, run: apk add python3

## Economy

    cost of n levels at level L   = baseCost * g^L * (g^n - 1) / (g - 1) * costMultiplier
    business income per second    = level * baseIncome * milestoneMult * upgrades * staff * synergy * global * events
    milestoneMult                 = 2 ^ (milestone levels reached)   levels 25, 50, 100, 200 ... 1000
    click value                   = (1 + clickAdd + passiveIps * clickPct) * clickMult * global * events
    offline earnings              = ips * min(away, cap) * efficiency   (cap 4 hours, efficiency 30 percent by default)
    reinvest shares               = floor(sqrt(lifetime / 1e9)) minus shares owned, each share adds 5 percent income

All values are doubles clamped to 1e300 so NaN and Infinity never reach the UI. Run npm run selftest to verify the numbers.

## Protection notes

Right-click, text selection, developer tool shortcuts and zoom gestures are disabled. These are deterrents only. Anyone with a browser can still inspect the page or edit localStorage, so treat saves as untrusted and never attach real value to them.

## Deploy to Cloudflare Workers

The app is a static site served by Workers static assets.

wrangler.jsonc (already in the repo):

    name: idleclickerxcl
    compatibility_date: 2025-09-01
    assets.directory: ./dist
    assets.not_found_handling: single-page-application

Dashboard settings (Workers and Pages, Create, Import a repository):

- Repository: jssrll01/idleclickergyqpmdtusodbs
- Project name: idleclickerxcl (must match the name in wrangler.jsonc)
- Production branch: main
- Root directory: leave empty (repository root)
- Build command: npm run build
- Deploy command: npx wrangler deploy
- Build variable: NODE_VERSION = 20 (the repo also has .nvmrc with 20)

Routing and caching:

- The app uses HashRouter, so deep links never return 404 on refresh. not_found_handling is also set to single-page-application as a safety net.
- vite base is ./ so assets, manifest and service worker resolve on any path.
- public/_headers sets no-cache for index.html, sw.js and the manifest, and long immutable caching for hashed files in assets.
- The service worker only caches static files and navigations. It never touches localStorage, so saves are safe.

Troubleshooting:

- Build output not found: confirm assets.directory is ./dist and that npm run build creates dist.
- Name mismatch error: the Worker name in the dashboard must equal "name" in wrangler.jsonc.
- Missing wrangler config: wrangler.jsonc must be committed at the repository root.
- Node version errors: set NODE_VERSION to 20 or higher.
- Lockfile errors: commit package-lock.json and do not add it to .gitignore.
- Blank page after deploy: hard refresh once, because an old service worker may serve a stale shell. A new version triggers the update prompt automatically.
- Missing icons: run python3 scripts/make-icons.py and commit the files in public.

## Git

    git init
    git add .
    git commit -m "Idle Clicker v3.0.0"
    git branch -M main
    git remote add origin https://github.com/jssrll01/idleclickergyqpmdtusodbs.git
    git push -u origin main
