---
name: "Kestrel Warm CRM"
description: "A warm, high-contrast shadcn-inspired CRM design system pairing a deep espresso navigation frame with crisp cream surfaces and terracotta accents."
---

## Overview

Kestrel Warm CRM translates the clean structural clarity of shadcn UI into a tactile, warm-toned enterprise workspace. Inspired by high-contrast split-frame dashboards, it anchors navigation in a deep espresso sidebar while keeping operational data, product pipelines, and adjustment ledgers on bright, breathable warm-linen surfaces.

The design system balances **warmth** and **precision**: hairline borders, tabular numerals, and disciplined spacing keep dense financial and inventory workflows effortless to scan without feeling sterile or clinical.

## Colors

The palette is built on a warm burnt-amber primary (`#903F00` / `#B45309`), a terracotta secondary (`#A53C19`), and warm stone neutrals ranging from espresso obsidian (`#17130F`) to sunlit ivory (`#FFF8F5`). Semantic status tones (`success`, `warning`, `error`) are reserved strictly for transaction states, stock health, and validation feedback.

```yaml
colors:
  success: "#166534"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#92400E"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  sidebar-bg: "#17130F"
  sidebar-surface: "#231F1B"
  sidebar-text: "#F9EFE8"
  sidebar-muted: "#A48C7F"
  sidebar-border: "#342F2B"
  light:
    primary: "#903F00"
    on-primary: "#FFFFFF"
    primary-container: "#B45309"
    on-primary-container: "#FFF1EB"
    secondary: "#A53C19"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDBD1"
    on-secondary-container: "#6B1A00"
    tertiary: "#78350F"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FEF3C7"
    on-tertiary-container: "#451A03"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F5"
    on-background: "#1F1B17"
    surface: "#FFF8F5"
    surface-dim: "#E2D8D2"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FCF2EB"
    surface-container: "#F6ECE6"
    surface-container-high: "#F0E6E0"
    surface-container-highest: "#EAE1DA"
    on-surface: "#1F1B17"
    surface-variant: "#FADDCE"
    on-surface-variant: "#564338"
    outline: "#897267"
    outline-variant: "#DDC1B3"
    inverse-surface: "#1F1B17"
    inverse-on-surface: "#F9EFE8"
    inverse-primary: "#FFB68E"
  dark:
    primary: "#FFB68E"
    on-primary: "#532200"
    primary-container: "#B45309"
    on-primary-container: "#FFF1EB"
    secondary: "#FFB59F"
    on-secondary: "#5F1600"
    secondary-container: "#882705"
    on-secondary-container: "#FFDBD1"
    tertiary: "#FCD34D"
    on-tertiary: "#451A03"
    tertiary-container: "#78350F"
    on-tertiary-container: "#FEF3C7"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#17130F"
    on-background: "#EAE1DA"
    surface: "#17130F"
    surface-dim: "#110D0A"
    surface-bright: "#3E3834"
    surface-container-lowest: "#110D0A"
    surface-container-low: "#1F1B17"
    surface-container: "#231F1B"
    surface-container-high: "#2E2925"
    surface-container-highest: "#393430"
    on-surface: "#EAE1DA"
    surface-variant: "#564338"
    on-surface-variant: "#DDC1B3"
    outline: "#A48C7F"
    outline-variant: "#564338"
    inverse-surface: "#EAE1DA"
    inverse-on-surface: "#342F2B"
    inverse-primary: "#9B4500"
```

## Typography

**Red Hat Display** anchors page titles and key metrics with crisp geometric poise. **Instrument Sans** handles all UI controls, table cells, and body copy for high legibility at compact sizes. **Source Code Pro** is used for SKUs, transaction IDs, and tabular financial deltas.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Display"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.15px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens use a persistent 240px dark espresso sidebar (`sidebar-bg`) framing a rounded light-mode main workspace (`rounded-xl`). Content inside the workspace follows a strict 4px/8px grid with 24px page padding and 16px–24px card gutters.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Following the shadcn aesthetic, depth is communicated primarily through crisp 1px `outline-variant` borders (`#DDC1B3`) and subtle tonal surface stepping (`surface-container-low` -> `surface-container-lowest`) rather than heavy drop shadows. Featured dark cards (`inverse-surface`) create focal contrast without requiring extra shadow weight.

## Shapes

Sharp-yet-approachable shadcn geometry: `rounded-md` (`8px`) for buttons, inputs, and table containers; `rounded-lg` (`12px`) for cards and panels; `rounded-xl` (`20px`) for the outer workspace frame; and `rounded-full` for status pills, avatars, and primary pill actions.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and understated—120ms ease-out for hover states, border highlights, and button presses; 200ms cubic-bezier for panel or tab switches.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is direct, operational, and sentence-case. Action buttons use concrete verb phrases (`Sign in to workspace`, `Add product`, `New adjustment`, `Approve`). All currency, percentages, SKUs, and transaction deltas use `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
