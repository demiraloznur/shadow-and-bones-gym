---
name: "Shadow and Bones Gym"
description: "High-contrast industrial strength-training design system built on pure black, lime-volt accent, and monumental condensed display typography."
---

## Overview

**SHADOW AND BONES GYM** is a stark, disciplined, high-contrast strength-training web experience for adults in Turkey. The visual language pairs monumental condensed headlines in **Barlow Condensed** with crisp **Instrument Sans** UI copy over pure `#000000` black space, punctuated by a single `#C9F23A` accent for primary actions, active states, and one full-bleed schedule band.

The aesthetic is **High-Contrast / Industrial Minimalism**: zero gradients, zero neon glow, zero glassmorphism, and zero decorative clutter. Every section frames a single photorealistic adjustable dumbbell in a distinct mechanical state, keeping generous negative space around both the hardware and the typography.

## Colors

The palette is strictly limited to seven monochrome and lime-volt tokens. No other hues, gradients, or translucent blurs are permitted. Text placed on `#C9F23A` (`accent`) must always be `#000000` (`on-accent`), never white.

- **Background (`#000000`):** Primary canvas and sticky header background.
- **Surface (`#11120F`):** Raised panels, form inputs, and membership columns.
- **Border (`#2A2C26`):** Hairline `1px` dividers.
- **Control border (`#74796C`):** Input, select and checkbox outlines (3:1 contrast needed).
- **Accent (`#C9F23A`):** Primary buttons, key numbers, active/hover states, focus outlines, and the full-bleed weekly schedule section.
- **On-Background / On-Surface (`#F4F6EE`):** Primary readable text on dark surfaces.
- **On-Surface-Muted (`#A3A89B`):** Secondary descriptions, labels, and inactive metadata.

```yaml
colors:
  background: "#000000"
  on-background: "#F4F6EE"
  surface: "#11120F"
  on-surface: "#F4F6EE"
  on-surface-muted: "#A3A89B"
  border: "#2A2C26"
  control-border: "#74796C"
  primary: "#C9F23A"
  on-primary: "#000000"
  accent: "#C9F23A"
  on-accent: "#000000"
```

## Typography

Headlines use **Barlow Condensed** (ExtraBold `800`, uppercase, `1.12` line-height on multi-line headings so Turkish Ç/Ş and İ/Ğ never collide) at monumental scale (`120px–200px` in the hero and footer, `72px–112px` in sections). Body copy and UI controls use **Instrument Sans** at `16px–18px` with `1.5` line-height and a maximum measure of 60 characters (`max-w-[60ch]`).

```yaml
typography:
  display-footer:
    fontFamily: "Barlow Condensed"
    fontSize: 200px
    fontWeight: 800
    lineHeight: 0.85
    letterSpacing: -0.02em
  display-footer-mobile:
    fontFamily: "Barlow Condensed"
    fontSize: 72px
    fontWeight: 800
    lineHeight: 0.9
  display-hero:
    fontFamily: "Barlow Condensed"
    fontSize: 168px
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: -0.02em
  display-hero-mobile:
    fontFamily: "Barlow Condensed"
    fontSize: 76px
    fontWeight: 800
    lineHeight: 1.12
  display-section:
    fontFamily: "Barlow Condensed"
    fontSize: 96px
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: -0.015em
  display-section-mobile:
    fontFamily: "Barlow Condensed"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 1.12
  headline-lg:
    fontFamily: "Barlow Condensed"
    fontSize: 72px
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: "Barlow Condensed"
    fontSize: 36px
    fontWeight: 800
    lineHeight: 1.0
  headline-md:
    fontFamily: "Barlow Condensed"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 0.95
  headline-md-mobile:
    fontFamily: "Barlow Condensed"
    fontSize: 24px
    fontWeight: 800
    lineHeight: 1.0
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.3
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.5
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.2
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
```

## Layout & Spacing

The desktop canvas is designed at `1440px` wide using a **12-column grid** with `80px` horizontal side margins, `24px` column gutters, and generous empty black space. Sections vary their spatial composition—diagonal hero overlap, horizontal exploded diagram, full-width ruled rows, full-bleed accent timetable, baseline-aligned membership columns, and split trial-booking layout.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  section-y: 120px
  page-margin: 80px
```

## Elevation & Depth

Depth is achieved exclusively through **tonal contrast** (`#000000` canvas vs. `#11120F` raised surfaces) and **hairline structural borders** (`1px solid #2A2C26`). Drop shadows, outer glows, gradients, and backdrop-blur glassmorphism are never used.

## Shapes

Images, section panels, and timetable blocks use **square corners (`0px`)**. Interactive controls—buttons, form inputs, and select fields—use a crisp **`4px` border radius**.

```yaml
rounded:
  none: 0px
  control: 4px
```

## Motion & Micro-interaction

Transitions are crisp, mechanical, and restrained—no bounce, no looping animations, and no decorative motion. Interactive state changes (hover row inversion, button press, focus ring) resolve in `150ms`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Language:** Brand name ("SHADOW AND BONES GYM") stays in English; all visible copy is in natural, idiomatic Turkish with proper characters (`İ, ı, Ğ, Ş, Ö, Ü, Ç`).
- **Tone:** Calm, direct, and grounded—no hype, no buzzwords, no exclamation-heavy marketing clichés.
- **Clarity:** Every button and link names a concrete action ("Ücretsiz dene", "Programları gör", "Planı seç", "Randevu iste"). All interactive controls maintain a minimum `44px` touch/click target height and visible `2px` `#C9F23A` focus outlines.

