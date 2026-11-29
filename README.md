# Pump Journal

An iOS-first breast milk pumping tracker that helps mothers log pumping sessions, follow
their milk production, keep a consistent pumping schedule and run power pumping
routines.

> [!IMPORTANT]
> **Status: functional MVP.** All core features below work offline on iOS through Expo
> Go. The app icon, splash artwork and bundle identifier are still placeholders.

## Product Vision

Pump Journal should feel like a friendly, modern maternal wellness companion — calm,
warm and fast to use with one hand — rather than a clinical medical application. It is
**local-first**: all data stays on the device, with no account or backend required.

## Core Features

| Feature          | What it does                                                                                                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Onboarding       | Asks only for the mother's name on first launch                                                                                        |
| Dashboard        | Greeting, today's volume and session count, average time between sessions, time since last extraction, next reminder, today's sessions |
| Pumping sessions | Timestamp-based stopwatch with pause/resume, left/right/both side, volume entry (Nothing, 0.5, 1, 1.5, 2 oz or custom)                 |
| Power pumping    | 20 min pump / 10 min rest, twice (60 min), automatic phase changes, haptics and sound alerts, pause, resume, finish early, cancel      |
| Reminders        | Local notification a configurable interval (default 2 hours) after the last completed session                                          |
| History          | Sessions grouped by local day with daily totals; delete with confirmation                                                              |
| Insights         | Today's overview, last 7 days per-day volume and sessions, bar chart, weekly totals and averages                                       |
| Settings         | Name, reminders on/off and interval, notification permission, oz/ml units, delete all data                                             |

Volumes are always stored in ounces (`volume_oz`) and converted to ml only for display
and input.

## Screenshots

Mobile screens at iPhone size (390 × 844), with example sessions entered in a test
browser. The weekly bar chart on Insights is drawn natively and only appears on the
iPhone, so it is not visible here.

| Onboarding                                        | Home                                  | Pumping session                                             |
| ------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------- |
| ![Onboarding](docs/screenshots/01-onboarding.png) | ![Home](docs/screenshots/02-home.png) | ![Pumping session](docs/screenshots/03-pumping-session.png) |

| Volume entry                                          | Power pumping                                           | Power pumping (rest)                                                    |
| ----------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------- |
| ![Volume entry](docs/screenshots/04-volume-entry.png) | ![Power pumping](docs/screenshots/05-power-pumping.png) | ![Power pumping rest phase](docs/screenshots/06-power-pumping-rest.png) |

| History                                     | Insights                                      | Settings                                      |
| ------------------------------------------- | --------------------------------------------- | --------------------------------------------- |
| ![History](docs/screenshots/07-history.png) | ![Insights](docs/screenshots/08-insights.png) | ![Settings](docs/screenshots/09-settings.png) |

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
| Charts           | Victory Native (+ React Native Skia)      | 42      |
| Styling          | React Native `StyleSheet` + design tokens | —       |
| Fonts            | DM Sans, Lora (`@expo-google-fonts`)      | —       |
| Tooling          | ESLint (`eslint-config-expo`), Prettier   | 9 / 3   |

Victory Native is pinned to **42.x**: version 43 requires the renamed `react-native-skia`
package, which Expo Go does not include. Haptics use `expo-haptics`.

## Prerequisites

- **Node.js** 22.13+ or 24.3+ (developed on Node 24 LTS) and **npm**.
- **Expo Go** installed on your iPhone from the App Store, matching SDK 58.
- A free **Expo account** ([expo.dev/signup](https://expo.dev/signup)), used to sign in
  to Expo Go.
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
2. Create a free Expo account at [expo.dev/signup](https://expo.dev/signup) if you don't
   have one, then sign in to Expo Go with it.
3. On Linux, start the dev server:

   ```bash
   npm start
   ```

4. Open the iPhone **Camera** app and scan the QR code printed in the terminal; tap the
   banner to open the project in Expo Go.
5. If the phone cannot reach your computer (different networks, firewall, VPN), use a
   tunnel instead:

   ```bash
   npx expo start --tunnel
   ```

6. If a firewall is active on Linux, allow Metro's port, for example with `ufw`:

   ```bash
   sudo ufw allow 8081/tcp
   ```

Saving a file reloads the app on the phone automatically. Shake the phone to open the
developer menu.

> [!NOTE]
> All current dependencies run in Expo Go. If a future library needs custom native
> code, the project will move to a development build
> (`npx eas-cli@latest build --profile development --platform ios`), which can be built
> in the cloud from Linux.

## Everyday Use Without a Computer (EAS Update)

The app is used day to day through **Expo Go**, loading a version published with
**EAS Update**. The code is hosted on Expo's servers, so the phone does not need the
development computer or `npm start`.

```text
Development:  iPhone (Expo Go)  ──>  computer running npm start
Everyday use: iPhone (Expo Go)  ──>  Expo's servers (published with eas update)
```

This was chosen over an installed app because installing an iPhone app requires the
paid Apple Developer Program (US$99/year), or a Mac plus a sideloading tool that
re-signs the app every 7 days. EAS Update and Expo Go are free.

### EAS Update One-Time Setup (Done)

1. Sign in the computer to the Expo account:

   ```bash
   npx eas-cli@latest login
   ```

2. Link the project and configure updates:

   ```bash
   npx eas-cli@latest update:configure
   ```

   This installed `expo-updates` and added to `app.json`:

   | Field                 | Value                            | Purpose                                    |
   | --------------------- | -------------------------------- | ------------------------------------------ |
   | `extra.eas.projectId` | The EAS project ID               | Links the project to the Expo account      |
   | `updates.url`         | `https://u.expo.dev/<projectId>` | Where published updates are served from    |
   | `runtimeVersion`      | `"1.0.0"` (pinned since 1.0.1)   | Which updates the phone accepts; see below |

   These values are public identifiers, not secrets, and are safe to commit.

3. Publish the first version:

   ```bash
   npx eas-cli@latest update --channel production --message "First version" --environment production
   ```

   This created the `production` branch on EAS. The bundle is written to `dist/`
   (git-ignored) before upload.

### Phone Setup (Done)

1. Install **Expo Go** from the App Store.
2. Sign in to Expo Go with the **same Expo account that owns the project**. Expo Go only
   opens published projects owned by the signed-in account or one of its organizations.
3. Open the update's page on expo.dev (the link printed by `eas update`), click
   **Preview**, and scan the QR code with the iPhone Camera.
4. From then on, open Pump Journal from Expo Go's project list.

All data (sessions, settings, the running timer) lives in SQLite on the phone, so it is
not affected by publishing updates.

### Publishing a New Version

After changing the app, validate and publish:

```bash
npm run validate
```

```bash
npx eas-cli@latest update --channel production --message "Describe the change" --environment production
```

The phone downloads the new version the next time Pump Journal is opened in Expo Go;
close and reopen it if the change does not appear. To check what is published:

```bash
npx eas-cli@latest update:list
```

### EAS Update Notes and Limits

- **Free plan:** EAS Update does not use EAS Build credits. The free plan covers 1,000
  monthly active users and 100 GiB of bandwidth; one phone uses a tiny fraction.
- **`runtimeVersion` is pinned to `"1.0.0"`.** `update:configure` set it to the
  `appVersion` policy, which would change it whenever `version` changes and stop the
  phone from receiving new updates. Pinning it lets `version` (1.0.1, 1.0.2, …) change
  freely. Only change `runtimeVersion` after a native change, such as an SDK upgrade.
- **SDK upgrades:** Expo Go on the App Store updates to new Expo SDKs. When it stops
  supporting SDK 58, upgrade the project (`npx expo install expo@latest`, then
  `npx expo install --fix`), test, and publish again.
- **Account:** if Expo Go on the phone is signed out or uses another account, the
  project will not open. Sign back in with the owner account.
- **Internet:** the phone needs internet to download a new version. Opening the app
  fully offline has not been verified.

## Project Structure

```text
pump-journal/
├── src/
│   ├── app/                      # Expo Router routes (every file is a screen)
│   │   ├── _layout.tsx           # Root stack: fonts, data loading, reminder sync
│   │   ├── onboarding.tsx        # First-launch name prompt
│   │   ├── pump.tsx              # Pumping session timer + volume entry (modal)
│   │   ├── power.tsx             # Power pumping routine + volume entry (modal)
│   │   └── (tabs)/               # Home, History, Insights, Settings
│   ├── components/
│   │   ├── ui.tsx                # Screen, Card, Button, Chip, Segmented, Stat, …
│   │   └── sessions.tsx          # SessionRow, VolumeEntry
│   ├── constants/                # Design tokens: colors, typography, spacing
│   ├── hooks/use-now.ts          # Ticking clock that refreshes on foreground
│   ├── services/
│   │   ├── db.ts                 # SQLite schema and queries
│   │   └── notifications.ts      # Permission, reminder and phase-alert scheduling
│   ├── store/app.ts              # Zustand snapshot of SQLite data
│   └── utils/format.ts           # Formatting, units and statistics
├── metro.config.js               # Web support for expo-sqlite (wasm + headers)
├── DESIGN.md
├── README.md
└── app.json
```

Routes live in `src/app/` rather than a root `app/` folder — this is the current Expo
Router default. Fonts are loaded from the `@expo-google-fonts` packages.

### How Data and Timers Work

- **SQLite is the source of truth.** Two tables: `user_settings` (one row: name,
  reminder settings, unit and the in-progress timer as JSON) and `pumping_sessions`
  (ISO 8601 timestamps, indexed by start and end). Zustand holds the last loaded
  snapshot so screens re-render after every write.
- **Timers never count in JavaScript.** Elapsed time is computed from stored
  timestamps (`now - startedAt - pausedMs`), so it stays correct after backgrounding,
  screen lock or an app restart. An unfinished session reopens automatically on launch.
- **Notifications are native scheduled notifications.** Saving or deleting a session,
  changing settings and returning to the foreground all cancel and reschedule the single
  pending reminder from the last session's end time. Power pumping schedules one
  notification per phase change.

## Design System

See **[DESIGN.md](DESIGN.md)** for the visual identity: principles, color palette, type
scale, spacing, component conventions and screen direction. Design tokens live in
`src/constants/` and must be used instead of hard-coded values.

## Roadmap

| Phase           | Scope                                                                       | Status  |
| --------------- | --------------------------------------------------------------------------- | ------- |
| 0. Foundation   | Expo + TypeScript + Router, tooling, design tokens, docs                    | Done    |
| 1. MVP          | Onboarding, sessions, power pumping, reminders, history, insights, settings | Done    |
| 2. Everyday use | Publish with EAS Update and open in Expo Go without a computer              | Done    |
| 3. Release prep | App icon and splash, real bundle identifier, paid EAS build (optional)      | Planned |

## Known Limitations

- **Phase alerts and reminders need notification permission.** Without it the app
  works normally but cannot alert you; the dashboard still shows when the next session
  is due.
- **Overdue reminders are not re-sent.** If the reminder time has already passed when
  the app reconciles, nothing is scheduled; the dashboard shows the overdue state.
- **No background JavaScript.** Haptics on phase changes only fire while the app is
  open; in the background the scheduled notification (with sound) does the job.
- **iOS silent mode and Focus** can mute or hold notification sounds.
- **Web is for development only.** `npm run web` works for quick checks, but
  notifications are unavailable and the Insights chart is hidden because Skia needs
  CanvasKit on web.
