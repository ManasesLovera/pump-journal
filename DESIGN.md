# Pump Journal — Design System

> Visual identity and UI conventions for Pump Journal. This document is the source of
> truth for how the app looks and feels. The code-side source of truth for values is
> `src/constants/` — when a value changes, update both.

## Table of Contents

1. [Design Principles](#design-principles)
2. [Visual Inspiration](#visual-inspiration)
3. [Color](#color)
4. [Typography](#typography)
5. [Layout](#layout)
6. [Iconography](#iconography)
7. [Components](#components)
8. [Screen Design Direction](#screen-design-direction)
9. [Accessibility](#accessibility)
10. [Writing Tone](#writing-tone)
11. [Design Tokens in Code](#design-tokens-in-code)

## Design Principles

Pump Journal is a **modern maternal wellness companion**, not a medical device. Every
screen should feel calm, warm and quick to use — often with one hand, often at night,
often while tired.

| Principle                      | What it means in practice                                                  |
| ------------------------------ | -------------------------------------------------------------------------- |
| Soft and welcoming             | Pastel surfaces, rounded shapes, warm cream background.                    |
| Friendly, elegant, trustworthy | Navy for anything important; restrained accents; precise numbers.          |
| Readable first                 | Pastels are for surfaces only. Text always sits on strong contrast.        |
| Minimal                        | One primary action per screen. Remove before adding.                       |
| One-handed                     | Primary actions live in the bottom half of the screen, within thumb reach. |
| Glanceable                     | The most important number on a screen is the largest thing on it.          |

### Things We Avoid

- Clinical, hospital-like aesthetics (cold blues, stark white grids, medical iconography).
- Excessive pink — peach is an accent, not a theme.
- Heavy or frequent illustrations. Use at most one small illustration, on empty states.
- Gradients that carry no meaning.
- Glassmorphism, blur and translucent layers.
- Heavy or stacked shadows.
- Emoji as interface icons.

## Visual Inspiration

The visual language is inspired by the **Leva — Mom & Baby Tracking** reference: soft
pastel card surfaces on a warm off-white background, deep navy for emphasis, generous
rounding and calm whitespace.

We borrow the **visual language only**. Pump Journal must not reuse Leva's branding,
logo, illustrations, copy or exact screen layouts.

## Color

### Palette

| Token          | Hex       | Usage                                                 |
| -------------- | --------- | ----------------------------------------------------- |
| Primary Navy   | `#29365F` | Primary text emphasis, primary buttons, active states |
| Soft Navy      | `#414F78` | Secondary emphasis, pressed states, chart series      |
| Peach          | `#F8E5E1` | Main accent surface (hero card, active session)       |
| Soft Peach     | `#FBEFEB` | Secondary accent backgrounds                          |
| Lavender       | `#EAE5F1` | Cards and highlights (stats, insights)                |
| Soft Blue      | `#E7ECF5` | Supporting surfaces (reminders, info)                 |
| Cream          | `#FFFAF7` | Main app background                                   |
| White          | `#FFFFFF` | Cards and elevated surfaces                           |
| Text Primary   | `#34384A` | Body text, values                                     |
| Text Secondary | `#858493` | Labels, captions, metadata                            |
| Border         | `#EEE8E8` | Dividers, input borders, card outlines                |

### Semantic Roles

Components consume semantic tokens (`colors.*` in `src/constants/colors.ts`), never raw
hex values. This keeps intent stable if a palette value changes.

| Semantic token      | Maps to        | Role                                |
| ------------------- | -------------- | ----------------------------------- |
| `background`        | Cream          | Screen background                   |
| `surface`           | White          | Default card                        |
| `surfaceAccent`     | Peach          | Hero / active-session card          |
| `surfaceAccentSoft` | Soft Peach     | Secondary accent areas              |
| `surfaceHighlight`  | Lavender       | Stat and insight cards              |
| `surfaceSupport`    | Soft Blue      | Reminder and informational cards    |
| `primary`           | Primary Navy   | Primary actions, focus, active tab  |
| `primaryMuted`      | Soft Navy      | Pressed primary, secondary emphasis |
| `textPrimary`       | Text Primary   | Main text                           |
| `textSecondary`     | Text Secondary | Supporting text                     |
| `textEmphasis`      | Soft Navy      | Highlighted inline values           |
| `textOnPrimary`     | White          | Text on navy                        |
| `border`            | Border         | Hairlines and outlines              |

### Color Usage Rules

- **Pastels are surfaces, never text.** Peach, Lavender, Soft Blue and Soft Peach do not
  meet text contrast requirements on Cream or White.
- **Navy is for meaning.** Use Primary Navy for the single primary action and for
  selected/active states — not for decoration.
- **Text Secondary** is for supporting text at 14 pt and above; on Cream it is suitable
  for secondary labels but not for long body copy.
- **Destructive and warning colors** are not yet part of the palette. When needed
  (cancel power pumping, delete session), add a muted terracotta and document it here
  first.
- **Dark mode** is out of scope for the first release. The app is locked to light
  appearance in `app.json` (`userInterfaceStyle: "light"`).

## Typography

### Typefaces

| Family      | Role                                                      | Loaded via                   |
| ----------- | --------------------------------------------------------- | ---------------------------- |
| **DM Sans** | Primary interface typeface: all UI text, numbers, buttons | `@expo-google-fonts/dm-sans` |
| **Lora**    | Occasional editorial headings and emotional accents       | `@expo-google-fonts/lora`    |

Lora should appear **at most once per screen** — a greeting, an encouraging message, or
an empty-state headline. Never use Lora for numbers, buttons or form labels.

### Loaded Weights

| Token           | Font        | Weight |
| --------------- | ----------- | ------ |
| `sansRegular`   | DM Sans     | 400    |
| `sansMedium`    | DM Sans     | 500    |
| `sansSemiBold`  | DM Sans     | 600    |
| `sansBold`      | DM Sans     | 700    |
| `serifMedium`   | Lora        | 500    |
| `serifSemiBold` | Lora        | 600    |
| `serifItalic`   | Lora Italic | 400    |

Only these faces are loaded. Adding a weight means adding it in
`src/app/_layout.tsx` and in `fontFamily` in `src/constants/typography.ts`.

### Type Scale

| Style        | Font             | Size / Line height        | Usage                                |
| ------------ | ---------------- | ------------------------- | ------------------------------------ |
| `display`    | Lora SemiBold    | 34 / 42                   | Greeting, rare editorial headline    |
| `title`      | DM Sans Bold     | 28 / 36                   | Screen titles                        |
| `heading`    | DM Sans SemiBold | 22 / 30                   | Section headings, key card values    |
| `subheading` | DM Sans SemiBold | 18 / 26                   | Card titles                          |
| `body`       | DM Sans Regular  | 16 / 24                   | Default text                         |
| `bodyStrong` | DM Sans Medium   | 16 / 24                   | Emphasised body, list primary text   |
| `label`      | DM Sans Medium   | 14 / 20                   | Buttons (small), field labels, chips |
| `caption`    | DM Sans Regular  | 12 / 16                   | Timestamps, chart axes, metadata     |
| `editorial`  | Lora Italic      | 18 / 26                   | Encouraging notes, quotes            |
| `timer`      | DM Sans SemiBold | 56 / 64, tabular numerals | Running timers                       |

### Typography Rules

- Numbers that change over time (timers, counters) always use **tabular numerals** so
  they do not jitter.
- Use sentence case everywhere. No all-caps headings; small uppercase overlines are
  allowed only for chart legends, with `letterSpacing: 0.5`.
- Respect Dynamic Type: never disable font scaling. Layouts must tolerate at least
  130% text size without truncating primary values.

## Layout

### Spacing Scale

Base unit is **4 pt**. Use only scale values.

| Token  | Value | Typical usage                             |
| ------ | ----- | ----------------------------------------- |
| `xxs`  | 4     | Icon-to-label gap                         |
| `xs`   | 8     | Tight stacks, chip gaps                   |
| `sm`   | 12    | Inner gaps inside cards                   |
| `md`   | 16    | Card padding (compact), list item padding |
| `lg`   | 20    | Screen horizontal padding, card padding   |
| `xl`   | 24    | Gap between cards                         |
| `xxl`  | 32    | Gap between sections                      |
| `xxxl` | 40    | Large vertical breathing room             |
| `huge` | 56    | Hero spacing around timers                |

### Corner Radii

| Token  | Value | Usage                                     |
| ------ | ----- | ----------------------------------------- |
| `sm`   | 8     | Small chips, badges                       |
| `md`   | 12    | Inputs, small buttons                     |
| `lg`   | 16    | List rows, secondary cards                |
| `xl`   | 24    | Primary cards, modals, bottom sheets      |
| `pill` | 999   | Primary buttons, segmented controls, tags |

### Touch Targets

| Token           | Value | Usage                                        |
| --------------- | ----- | -------------------------------------------- |
| `min`           | 44    | Absolute minimum for any tappable element    |
| `comfortable`   | 52    | Chips, list rows, quick-volume buttons       |
| `primaryAction` | 56    | Primary buttons and the Start Session action |

### Layout Rules

- Screen horizontal padding: **20 pt** (`screenPadding`).
- Content stacks vertically in cards; avoid more than two columns of cards.
- Place the screen's primary action in the **bottom third**, above the tab bar.
- Respect safe areas on every screen.
- Prefer whitespace over dividers. Use a `border` hairline only when grouping is
  otherwise unclear.
- **Elevation:** cards are flat by default — distinguished by surface color or a 1 pt
  `border` outline. A single soft shadow (navy at ~6% opacity, 8 pt blur, 2 pt offset)
  is allowed only on floating elements such as the primary action and bottom sheets.

## Iconography

- Library: **Lucide** (`lucide-react-native`).
- Default size 24 pt, stroke width 2 (1.75 for 20 pt and below).
- Color inherits from the text color of its context; active icons use `primary`.
- Icons always accompany a text label for primary actions; standalone icon buttons
  need an `accessibilityLabel`.
- Never use emoji as icons.

## Components

Conventions for components to be built. None of these exist in code yet.

### Primary Button

- Background `primary`, text `textOnPrimary`, `label`-weight DM Sans SemiBold 16.
- Height 56, `pill` radius, full width inside its container on mobile.
- Pressed: background `primaryMuted`. Disabled: 40% opacity, no shadow.
- Optional leading Lucide icon, 20 pt.

### Secondary Button

- Background `surface`, 1 pt `border` outline, text `primary`.
- Height 52, `pill` radius.
- Pressed: background `surfaceAccentSoft`.
- Tertiary (text-only) buttons use `primary` text with no container.

### Input Fields

- Height 52, `md` radius, background `surface`, 1 pt `border`.
- Label above the field (`label`, `textSecondary`), value in `body` / `textPrimary`.
- Focus: border becomes `primary` at 1.5 pt. No glow.
- Numeric inputs (volume, intervals) use the numeric keypad and show the unit as a
  suffix inside the field (`oz`).
- Helper and error text sit below in `caption`.

### Selection Controls

- **Chips / quick-volume options** (Nothing, 0.5 oz, 1 oz, Custom): height 52, `pill`
  radius, background `surface` with `border`. Selected: background `primary`, text
  `textOnPrimary`.
- **Segmented control** (Left / Right / Both): `pill` track in `surfaceSupport`,
  selected segment is a `surface` pill with `primary` text.
- **Toggles**: native `Switch` tinted `primary`.
- Every selection change gives light haptic feedback (future).

### Cards

- Background from the surface tokens; `xl` radius; padding `lg`.
- Title in `subheading`, metadata in `caption` / `textSecondary`.
- One color per card. Assign surface colors by meaning, not decoration:

| Card type                 | Surface                       |
| ------------------------- | ----------------------------- |
| Hero / active session     | `surfaceAccent` (Peach)       |
| Stats and insights        | `surfaceHighlight` (Lavender) |
| Reminders and info        | `surfaceSupport` (Soft Blue)  |
| Lists and neutral content | `surface` (White)             |

### Navigation Bar

- Bottom tab bar with 4 tabs: **Home**, **History**, **Insights**, **Settings**.
- Background `surface`, top hairline `border`.
- Icons 24 pt Lucide; active `primary` with label, inactive `textSecondary`.
- Starting a session is a primary action on Home, not a tab.
- Stack headers: large title in `title` style on Cream, no header shadow.

### Timer Displays

- Centered, `timer` text style with tabular numerals, `primary` color.
- Format `MM:SS`, switching to `H:MM:SS` past one hour.
- Encircled by a thin progress ring (Soft Navy on Lavender track) where progress is
  meaningful (power pumping intervals). The ring animates smoothly, never ticks.
- The current state (Pumping / Resting / Paused) appears above the time as a `label`
  chip.

### Statistics

- Value in `heading` (or `title` for the single hero stat), unit in `label` /
  `textSecondary` beside it: **12.5** oz.
- Label below the value in `caption`.
- Trend indicators use an arrow icon plus text ("+1.5 oz vs. yesterday"); never rely on
  color alone.

### Charts

- Library: **Victory Native** (Skia-based).
- Bars with 8 pt top rounding; series color `primary`, comparison series `primaryMuted`
  at 40%; chart background transparent on a Lavender or White card.
- Horizontal gridlines only, 1 pt `border`; no vertical gridlines; axes in `caption`.
- Highlight the current day/week; tapping a bar shows its value in a small tooltip.
- Always pair a chart with the headline number it summarises.

### Modal Dialogs

- Prefer **bottom sheets** for task input (logging volume, choosing breast side).
- Sheet: `surface`, `xl` top radius, drag indicator, padding `xl`, primary action at
  the bottom.
- Centered alert dialogs only for destructive confirmations (cancel power pumping,
  delete a session): title, one-sentence explanation, two stacked buttons with the safe
  option as primary.
- Scrim: navy at 30% opacity. No blur.

### Empty States

- Centered within the available space; one small line illustration or a 48 pt Lucide
  icon in `primaryMuted`.
- Headline in Lora (`display` scaled down to `heading` size is acceptable), one line of
  supportive copy in `body` / `textSecondary`, and a single primary action.
- Example tone: "No sessions yet today" / "When you're ready, start a session and it
  will appear here."

### Notifications and Reminders

- **In-app reminder card:** `surfaceSupport` card with a bell icon, the time until the
  next reminder ("Next reminder in 45 min"), and a tertiary "Change" action.
- **Overdue state:** the card switches to `surfaceAccent` with gentle copy — never red,
  never alarming.
- **System notifications:** short, kind and actionable. Title "Time to pump", body "It's
  been 2 hours since your last session." No guilt-inducing language.

## Screen Design Direction

Structural intent only. None of these screens are implemented yet.

### Home and Dashboard

1. Greeting in Lora (`display`) with the date in `caption`.
2. Hero card (Peach): today's total volume as the hero stat, number of sessions.
3. Two-up stat row (Lavender): last session (time ago, volume) and next reminder.
4. Today's sessions: compact list of White rows (time, duration, volume, side).
5. Floating **Start session** primary button above the tab bar.

### Pumping Session and Timer

1. Minimal header with close action.
2. Centered large timer with state chip; side selector (Left / Right / Both) below.
3. Bottom: primary Stop button, secondary Pause.
4. On stop: bottom sheet with quick-volume chips (Nothing, 0.5 oz, 1 oz, Custom),
   optional note, and Save.

### Power Pumping

1. Routine summary at top ("20 min pump · 10 min rest · 60 min total").
2. Progress ring timer showing the current interval and overall progress segments.
3. Interval timeline below: segmented bar of pump/rest blocks, current block
   highlighted.
4. Controls: Pause/Resume (primary), Cancel (tertiary, confirms via dialog).

### Session History

1. Day-grouped list with sticky day headers showing the day's total.
2. Rows: time, duration, volume, side icon; tap opens a detail sheet for edits.
3. Empty state when no sessions exist.

### Insights

1. Period toggle (Day / Week) as a segmented control.
2. Headline stat card with trend line text.
3. Bar chart of production for the period.
4. Stat grid: average session duration, sessions count, average volume per session.

### Settings

1. Grouped White cards with list rows.
2. Sections: Reminders (interval, enable), Power pumping (durations), Units
   (oz / ml, future), About.
3. Rows: label left, value or switch right, chevron for drill-in.

## Accessibility

- Text contrast meets **WCAG 2.1 AA** (4.5:1 body, 3:1 large text). Navy and Text
  Primary on Cream/White pass comfortably; pastels are never used for text.
- All interactive elements are at least 44 × 44 pt.
- Every icon-only control has an `accessibilityLabel`; stateful controls expose
  `accessibilityState`.
- Do not convey information by color alone (trends, selected states also use text,
  weight or icons).
- Support Dynamic Type and VoiceOver; timers announce state changes, not every second.
- Respect Reduce Motion: replace ring and transition animations with fades.

## Writing Tone

- Warm, short and supportive; speak to the user as "you".
- Neutral about quantities — never judge low output ("Logged 0.5 oz" not "Only 0.5 oz").
- Avoid medical claims and clinical vocabulary.
- Units shown consistently (`oz` for now).

## Design Tokens in Code

| File                          | Contents                                             |
| ----------------------------- | ---------------------------------------------------- |
| `src/constants/colors.ts`     | `palette` (raw values) and `colors` (semantic roles) |
| `src/constants/typography.ts` | `fontFamily`, `fontSize`, `lineHeight`, `textStyles` |
| `src/constants/spacing.ts`    | `spacing`, `radius`, `touchTarget`, `screenPadding`  |

Usage example:

```tsx
import { StyleSheet } from 'react-native';

import { colors } from '@/constants/colors';
import { radius, spacing } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceHighlight,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  value: {
    ...textStyles.heading,
    color: colors.textPrimary,
  },
});
```

Rules:

- No hard-coded hex values, font names or spacing numbers in components.
- New tokens are added to the constants file **and** documented here in the same change.
