# Solisona landing visual system

Pinned by the landing brief and the reference composition. This surface uses matte charcoal, a small number of smoky-teal instrument surfaces, conceptual engineering diagrams, quiet hairlines, and seafoam reserved for actions and current selections.

## Ground

- Canvas `#0B0F12`
- Elevated / surface `#11171B`
- Hairline `rgba(238, 244, 245, 0.10)`
- Hairline strong `rgba(155, 179, 184, 0.42)`
- Selected fill `rgba(79, 209, 197, 0.12)`
- Instrument fill: smoky-teal gradient over `#11171B`
- Primary text `#EEF4F5`
- Secondary text `#9BB3B8`
- Accents `#4FD1C5` and `#64E3D6`
- Porcelain companion band `#F5F8F8` with ink `#0E1619`, muted `#44585D`, accent `#0E7470`

Dark remains the default. The porcelain band is used only for the Home ear-safety section. There is no global theme switch.

## Type

- Jost for display and body, weights 300 to 600, with `font-feature-settings: "ss01" 1` for the single-story `a`
- Page title `clamp(2.25rem, 4.6vw, 4rem)`, section title `clamp(1.875rem, 3.2vw, 2.875rem)`, item title `1.25rem`
- Lead `clamp(1.125rem, 1.4vw, 1.3125rem)`, body `1rem`, UI label `0.875rem`, metadata `0.8125rem`
- Large headings use weight 400, line height 1.05 to 1.12, and tracking `-0.025em`
- The `SOLISONA` wordmark is Jost 300 outlines with horizontal stencil gaps at 3 and 9 o'clock on both `O`s
- JetBrains Mono for chip names, telemetry, measurements, and revision stamps
- Tabular numerals on statistics, readouts, spec lists, charts, band sliders, and runtime values

## Space, radius, and motion

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px
- Section padding `clamp(64px, 7vw, 112px)`, 64 px on phones
- Radii: control 6 px, panel 10 px, stage 14 px
- Easing: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`
- Durations: press 120 ms, hover 160 ms, state 200 ms, route 220 ms, one focal reveal 600 ms
- Pressable controls scale to `0.97` on `:active`. Hover is gated to fine pointers. Motion uses transform and opacity only.

## Signature

Conceptual engineering diagrams of the acoustic field, isometric 3-layer stack, and signal blueprint, framed on the charcoal canvas, plus dual acoustic waves and a dotted cardioid polar plot. The diagrams are architecture drawings, not photographs of a built aid. Motion stops when `prefers-reduced-motion` is set. One ambient waveform loop remains on Home, with a Pause control. The beamformer waveform is a static trace.
