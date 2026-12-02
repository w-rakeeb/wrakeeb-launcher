# Wrakeeb Launcher v0.8.0

## Appearance

Sage, Paper, Carbon, Cobalt, Ember and Stone each have a distinct light palette and dark palette. Light and Dark stay fixed, and System follows Windows live. A previously saved preset retains its earlier appearance until you choose a mode. The tray uses the same settings as the main window. Ctrl+K can toggle Light and Dark while keeping the current preset.

Lucide remains the default. Tabler changes the launcher’s UI glyphs, and Its Hover supplies animated versions of common actions using Tabler for the rest of its set. Reduced motion disables icon interaction animations. The Windows caption buttons and app logos keep their existing artwork.

## Component sources

- **Mode, icon pack and card size controls** use [shadcn/ui Radio Group](https://ui.shadcn.com/docs/components/radio-group) and [Slider](https://ui.shadcn.com/docs/components/slider) source structures, with individual Radix primitives and launcher styling.
- **Sliding mode marker** incorporates the selection measurement and moving pill from [designs.here Segmented Control](https://designs.here/designs/segmented-control/).
- **Card size track** incorporates the filled bar track from [Bencho Wake Slider](https://bencho.dev/blocks/wake-slider). Radix handles focus, arrows, Home, End, pointer capture and committing changes.
- **Theme preset press feedback** incorporates the press scale and spring from [beUI Button Base](https://beui.dev/components/motion/button/base).
- **The icon packs** use [Lucide](https://lucide.dev/icons/), local [Tabler icon paths](https://tabler.io/icons), and selected [Its Hover React components](https://www.itshover.com/icons). Third-party code and assets are served locally. Source revisions and license notices are in the [license source manifest](references/upstream-license-sources.json).
- [shadcncraft Section Heading](https://shadcncraft.com/components/pro-marketing/section-heading) guided the layout. [OpenMotion](https://open-design.ai/motion/) is a video tool and [Octet Labs](https://octet.design/labs/) supplies palette and contrast tools. The launcher runs its own interaction and theme code for those roles.

## Verification

- 55 automated checks passed across Vitest, Rust and Playwright. Coverage includes all six preset pairs, live System switching, icon pack persistence, keyboard slider commits and preference validation.
- Default text, muted text and accent tokens measured at least 4.95:1 against each variant's three base surfaces. Appearance was reviewed at 1280 and 390 pixels.
- The Windows native smoke test uses an isolated library and monitor 2. The setup and portable builds use the same embedded UI.
- The packaged Windows 11 executable passed native controls on monitor 2 with an isolated library. Paper switched modes, Tabler and Its Hover applied to the tray, and the original live library hash matched after the desktop upgrade and restart.
