# Wrakeeb Launcher v0.9.0

## Design

Wrakeeb is a desktop library for installing and running a collection of utilities and scripts. The new shell uses a distinct navigation surface, content canvas, and raised controls. The project screenshots carry the visual detail in Discover and app pages. Settings uses one horizontal navigation row and shows preset selection and customization together at desktop widths.

The six palettes have specific light and dark color sets. Paper Dark starts on neutral #0e0f11 with a warm accent. Palette, typeface and interface design can be changed independently. For example, Paper can keep its Instrument Serif headings with Carbon colors and the Claude layout. Light, Dark and System apply to the chosen palette. Reset overrides returns palette, typography and accent to preset behavior. Satoshi and General Sans continue to use a local font when available.

Buttons and options use the same interaction timing. Hover reinforces the control surface, press gives a small offset, and menus use a short fade and rise. Windows and launcher reduced-motion settings suppress the movement. Routine preference saves update the status beside the Settings search.

The original amber R was copied from the bio website's `public/favicon.svg`. The launcher SVG is identical to both local bio site source copies. The Windows package and the tray use raster sizes derived from the same mark.

## References

- [Fluent 2 Button](https://fluent2.microsoft.design/components/web/react/core/button/usage) and [Motion](https://fluent2.microsoft.design/motion) guided control priority and interaction feedback. [Spectrum’s background layers](https://spectrum.adobe.com/foundations/color/background-layers) guided layered palette roles.
- [Linear’s design write-up](https://linear.app/now/how-we-redesigned-the-linear-ui) and the open-source [KDE Discover](https://github.com/KDE/discover) informed navigation alignment and keeping real library content prominent.
- The launcher retains the [shadcn/ui](https://ui.shadcn.com/) Radix controls, [Bencho Wake Slider](https://bencho.dev/blocks/wake-slider) track, and [designs.here](https://designs.here/designs/segmented-control/) selection indicator, with launcher-wide interaction timing. [beUI’s press feedback](https://beui.dev/components/motion/button/base), [shadcncraft’s heading hierarchy](https://shadcncraft.com/components/pro-marketing/section-heading), [Octet Labs](https://octet.design/labs/), and [OpenMotion](https://open-design.ai/motion/) were reviewed as references. The v0.8.0 notes record the earlier component sources and licenses.
- [Unslop by Damir Sokolovsky](https://heydamir.design/unslop) and the app-screen taste skill guided the visual review.

## Verification

The production frontend passed 9 catalog and contrast checks, 25 Rust checks, and 24 Playwright checks. The layout matrix covered 216 combinations across six presets, two modes, two interface designs, three pages, and three widths. Dark base surfaces measured below 0.01 relative luminance, and the palette contrast checks covered text and actions on all three base layers. Light, dark and mixed appearance states and app pages were reviewed using rendered screenshots.

The Windows 11 production executable passed the native controls test using an isolated library on monitor 2. The tray used the mixed Carbon palette, and the installed executable's Windows icon was inspected. The portable archive was checked against the tested executable. The live library and settings hash matched the backup after deploying and reopening v0.9.0 from the existing desktop shortcut target. The x64 setup was built and version-checked.
