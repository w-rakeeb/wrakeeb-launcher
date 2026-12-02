# Wrakeeb Launcher v0.7.0 and v0.7.1

Version 0.7.1 corrects neutral button contrast on the new presets. The tray checks cover the Exit and Dismiss controls in Paper and Stone.

The local Windows build retains the Original and Claude interface choices. Its theme and accent apply to both designs and the tray. Previous versions and their local rollback files remain available.

## Appearance

| Preset | Palette | Typography |
| --- | --- | --- |
| Sage | Muted forest green | Inter |
| Paper | Warm ivory | Instrument Serif headings, Inter controls and body |
| Carbon | Neutral charcoal | Geist |
| Cobalt | Indigo with periwinkle controls | Installed Satoshi, with Geist as the fallback |
| Ember | Warm brown with coral controls | Cal Sans headings, Inter controls and body |
| Stone | Limestone | Installed General Sans, with Inter as the fallback |

Inter, Geist, Instrument Serif and Cal Sans ship under the SIL Open Font License. All fonts resolve from the package or the system. Font notices and upstream links are in [Third-party notices](THIRD-PARTY-NOTICES.txt) and the [license source manifest](references/upstream-license-sources.json).

The grid and list switch uses the [shadcn/ui Button Group](https://ui.shadcn.com/docs/components/base/button-group) structure on the existing daisyUI Join. The launcher uses its own implementations for the heading hierarchy, selection feedback, compact navigation, motion and palette rules. References were [shadcncraft](https://shadcncraft.com/), [Bencho](https://bencho.dev/), [OpenMotion](https://open-design.ai/motion/), [designs.here](https://designs.here/) and [Octet Labs](https://octet.design/labs/). The [Unslop](https://heydamir.design/unslop) workflow by Damir Sokolovsky guided the design pass.

## Performance and verification

Catalog search took a median of **9.6 ms** to update visible results, down from **131.1 ms** on v0.6.2. Both measurements used local production previews, Edge, the same 10 catalog entries and nine searches for StickyN at 1280 × 840. This measures input-to-result updates. Claude covers also skip canvas readback, and running-app polling pauses when a window is hidden.

- The 52 automated checks cover the catalog, Rust workflows and browser UI. The tray matrix covers both interface designs across all 11 themes.
- 108 combinations of the six new themes, two designs, three pages and three widths stayed within the viewport. Default text and button color tokens measured at least 4.95:1 across the new palettes. Browser widths were 390, 900 and 1440 pixels.
- Windows native checks use the isolated `runtime` profiles and monitor 2. [The native test](../tests/native-controls.mjs) checks the embedded Paper font, light-theme labels, tray updates, and normal application-close and uninstall controls using a test fixture.
