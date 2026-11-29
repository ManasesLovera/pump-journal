# Pump Journal

An iOS-first breast milk pumping tracker that helps mothers log pumping sessions, follow
their milk production, keep a consistent pumping schedule and run power pumping
routines.

> [!IMPORTANT]
> **Status: project foundation only.** The Expo app, navigation, tooling and design
> tokens are set up. **No product features are implemented yet** — the app currently
> launches to a single placeholder screen.

## Product Vision

Pump Journal should feel like a friendly, modern maternal wellness companion — calm,
warm and fast to use with one hand — rather than a clinical medical application. It is
**local-first**: all data stays on the device, with no account or backend required.

## Core Features

All features below are **planned**. None are implemented.

| Feature           | Planned scope                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Pumping sessions  | Start/stop timer, session duration, volume entry (Nothing, 0.5 oz, 1 oz, custom), optional left/right/both side           |
| Pumping reminders | Local notification when more than 2 hours (configurable) have passed since the last session                               |
| Power pumping     | Optional routine — 20 min pump / 10 min rest for 60 min by default — with automatic transitions, pause, resume and cancel |
| Dashboard         | Today's production, last session, next reminder, quick start, today's history                                             |
| Insights          | Daily and weekly production, average session duration, session count, trends                                              |

## Technology Stack

| Category         | Technology                                | Version |
| ---------------- | ----------------------------------------- | ------- |
| Framework        | React Native                              | 0.88    |
| Platform         | Expo                                      | SDK 58  |
| Language         | TypeScript (strict)                       | 6.0     |
| Navigation       | Expo Router                               | 58      |
| Package manager  | npm                                       | —       |
| State management | Zustand                                   | 5       |
| Local database   | Expo SQLite                               | 58      |
| Notifications    | Expo Notifications                        | 58      |
| Icons            | Lucide React Native                       | 1.x     |
| Charts           | Victory Native (+ React Native Skia)      | 43      |
| Styling          | React Native `StyleSheet` + design tokens | —       |
| Fonts            | DM Sans, Lora (`@expo-google-fonts`)      | —       |
| Tooling          | ESLint (`eslint-config-expo`), Prettier   | 9 / 3   |

Zustand, Expo SQLite, Expo Notifications, Lucide and Victory Native are **installed but
not yet used**.

## Prerequisites

- **Node.js** 22.13+ or 24.3+ (developed on Node 24 LTS) and **npm**.
- **Expo Go** installed on your iPhone from the App Store, matching SDK 58.
- Your Linux machine and iPhone on the **same Wi-Fi network** (or use tunnel mode, see
  below).
- No Xcode or Mac is required for development with Expo Go.

## Installation

```bash
git clone <repository-url> pump-journal
```

```bash
cd pump-journal
```

```bash
npm install
```

No environment variables are required at this stage, so there is no `.env` file. If
one is added later, only `EXPO_PUBLIC_`-prefixed variables are exposed to the app, and
real values belong in `.env.local` (git-ignored).

## Development

| Command                | Purpose                                                           |
| ---------------------- | ----------------------------------------------------------------- |
| `npm start`            | Start the Expo dev server (Metro) and show the QR code            |
| `npm run web`          | Run in a desktop browser (handy for quick layout checks on Linux) |
| `npm run typecheck`    | TypeScript check (`tsc --noEmit`)                                 |
| `npm run lint`         | ESLint via `expo lint`                                            |
| `npm run format`       | Format all files with Prettier                                    |
| `npm run format:check` | Verify formatting without writing                                 |
| `npm run validate`     | Typecheck + lint + format check                                   |
| `npm run doctor`       | Run `expo-doctor` to check dependency and config health           |

Add libraries with `npx expo install <package>` (not plain `npm install`) so versions
stay compatible with the Expo SDK.

## Expo Go Setup (Linux + iPhone)

1. Install **Expo Go** on the iPhone from the App Store.
2. On Linux, start the dev server:

   ```bash
   npm start
   ```

3. Open the iPhone **Camera** app and scan the QR code printed in the terminal; tap the
   banner to open the project in Expo Go.
4. If the phone cannot reach your computer (different networks, firewall, VPN), use a
   tunnel instead:

   ```bash
   npx expo start --tunnel
   ```

5. If a firewall is active on Linux, allow Metro's port, for example with `ufw`:

   ```bash
   sudo ufw allow 8081/tcp
   ```

Saving a file reloads the app on the phone automatically. Shake the phone to open the
developer menu.

> [!NOTE]
> All current dependencies run in Expo Go. If a future library needs custom native
> code, the project will move to a development build (`npx eas-cli@latest build
--profile development --platform ios`), which can be built in the cloud from Linux.

## Project Structure

```text
pump-journal/
├── src/
│   ├── app/                  # Expo Router routes (every file is a screen)
│   │   ├── _layout.tsx       # Root layout: fonts, splash screen, stack navigator
│   │   └── index.tsx         # Placeholder entry screen
│   ├── components/
│   │   ├── ui/               # Design-system primitives (buttons, cards, …) — empty
│   │   └── shared/           # Composite, app-specific components — empty
│   ├── constants/
│   │   ├── colors.ts         # Palette + semantic color tokens
│   │   ├── typography.ts     # Font families, sizes, text styles
│   │   └── spacing.ts        # Spacing, radii, touch targets
│   ├── hooks/                # Custom hooks — empty
│   ├── services/             # SQLite, notifications, etc. — empty
│   ├── store/                # Zustand stores — empty
│   ├── types/                # Shared TypeScript types — empty
│   └── utils/                # Pure helpers — empty
├── assets/
│   ├── expo.icon/            # iOS app icon (placeholder from Expo template)
│   └── images/               # App icon, splash and favicon (placeholders)
├── AGENTS.md                 # Guidance for AI coding agents (from Expo template)
├── DESIGN.md                 # Design system
├── README.md
├── app.json                  # Expo app configuration
├── eslint.config.js
├── .prettierrc.json
├── package.json
└── tsconfig.json             # Strict mode, `@/*` → `src/*` path alias
```

Routes live in `src/app/` rather than a root `app/` folder — this is the current Expo
Router default and keeps all source code under `src/`. Fonts are loaded from the
`@expo-google-fonts` packages, so there is no `assets/fonts/` folder.

Empty folders contain a `.gitkeep` so they are tracked by git.

## Design System

See **[DESIGN.md](DESIGN.md)** for the visual identity: principles, color palette, type
scale, spacing, component conventions and screen direction. Design tokens live in
`src/constants/` and must be used instead of hard-coded values.

## Roadmap

| Phase               | Scope                                                              | Status  |
| ------------------- | ------------------------------------------------------------------ | ------- |
| 0. Foundation       | Expo + TypeScript + Router, tooling, design tokens, docs           | Done    |
| 1. Data layer       | SQLite schema and migrations, session repository, Zustand stores   | Planned |
| 2. UI primitives    | Buttons, cards, inputs, chips, timer display, tab bar              | Planned |
| 3. Pumping sessions | Timer, volume entry, side selection, session history               | Planned |
| 4. Dashboard        | Today's summary, last session, next reminder, quick start          | Planned |
| 5. Reminders        | Local notifications, configurable interval, permission flow        | Planned |
| 6. Power pumping    | Interval routine with transitions, pause/resume/cancel             | Planned |
| 7. Insights         | Daily/weekly charts and statistics                                 | Planned |
| 8. Release prep     | App icon and splash, real bundle identifier, EAS build, TestFlight | Planned |

## Current Status

### Implemented

- Expo SDK 58 project with TypeScript strict mode and Expo Router.
- Root layout that loads DM Sans and Lora and holds the splash screen until fonts load.
- A single placeholder screen confirming routing, fonts and tokens work.
- Centralized design tokens (color, typography, spacing).
- ESLint, Prettier and validation scripts.
- `README.md` and `DESIGN.md`.

### Not Implemented

- Every product feature listed under [Core Features](#core-features).
- Database schema, persistence, state stores, notifications and charts.
- Final app icon, splash artwork and production bundle identifier
  (`com.example.pumpjournal` is a placeholder).
