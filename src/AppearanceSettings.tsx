import { useEffect, useState, type CSSProperties } from "react";
import { Check, Download, IconPackContext, Library, Monitor, Moon, Search, Settings2, Sun } from "./icons";
import { ChoiceGroup, ChoiceItem, ModeChoiceGroup } from "./AppearanceControls";
import { classicThemes, resolveColorMode, specimenEntries } from "./appearance";
import type { Preferences } from "./catalog";

export function AppearanceSettings({ prefs, systemDark, disabled, change }: {
  prefs: Preferences;
  systemDark: boolean;
  disabled: boolean;
  change: (patch: Partial<Preferences>) => void;
}) {
  const chosenTheme = prefs.theme === "wrakeeb" ? "discord" : prefs.theme === "slate" ? "midnight" : prefs.theme ?? "discord";
  const chosenMode = prefs.colorMode ?? resolveColorMode(chosenTheme, undefined, systemDark);
  const design = prefs.interfaceStyle ?? "classic";
  const [accentInput, setAccentInput] = useState(prefs.customAccent ?? "");
  useEffect(() => setAccentInput(prefs.customAccent ?? ""), [prefs.customAccent]);
  const accentInputValid = !accentInput || /^#[0-9a-f]{6}$/i.test(accentInput);
  const customized = prefs.paletteOverride || prefs.typefaceOverride || prefs.customAccent || (prefs.accent && prefs.accent !== "default");

  return (
    <div className="appearance-layout">
      <section className="settings-section specimen-section">
        <div className="specimen-heading">
          <h2>Theme presets</h2>
          <ModeChoiceGroup className="join mode-options" aria-label="Color mode" value={chosenMode}
            disabled={disabled} onValueChange={(value) => change({ colorMode: value as Preferences["colorMode"] })}>
            {([["light", "Light", Sun], ["dark", "Dark", Moon], ["system", "System", Monitor]] as const).map(([value, label, Icon]) => (
              <ChoiceItem key={value} className="btn btn-sm join-item" value={value}
                onClick={() => { if (!prefs.colorMode && chosenMode === value) change({ colorMode: value }); }}>
                <Icon size={15} aria-hidden="true" />{label}
              </ChoiceItem>
            ))}
          </ModeChoiceGroup>
        </div>
        <div className="specimen-grid" role="group" aria-label="Type and color presets">
          {specimenEntries.map(([id, preset]) => {
            const mode = resolveColorMode(id, prefs.colorMode, systemDark);
            const palette = preset[mode];
            const opposite = preset[mode === "light" ? "dark" : "light"];
            return (
              <button key={id} type="button" className="btn specimen-card" aria-label={preset.name + " theme"}
                aria-pressed={chosenTheme === id} disabled={disabled} onClick={() => change({ theme: id })}>
                <span className="specimen-swatch" aria-hidden="true" style={{
                  "--sample-base": palette.ground,
                  "--sample-surface": palette.surface,
                  "--sample-raised": palette.raised,
                  "--sample-ink": palette.ink,
                  "--sample-accent": palette.accent,
                  "--sample-opposite": opposite.surface,
                  "--sample-font": preset.display ?? preset.font,
                } as CSSProperties}>
                  <span className="specimen-sample"><span>Aa</span><i /><b /></span>
                  <span className="specimen-counterpart" />
                </span>
                <span className="specimen-label">
                  <span><strong>{preset.name}</strong><small>{preset.face}</small></span>
                  {chosenTheme === id && <Check size={16} aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
        <details className="classic-presets" open={classicThemes.some(([id]) => chosenTheme === id) || undefined}>
          <summary>Classic palettes</summary>
          <div className="classic-options" role="group" aria-label="Classic theme presets">
            {classicThemes.map(([id, title]) => (
              <button key={id} type="button" className="btn btn-sm" aria-label={title + " theme"}
                aria-pressed={chosenTheme === id} disabled={disabled} onClick={() => change({ theme: id, colorMode: null })}>
                {title}
              </button>
            ))}
          </div>
        </details>
      </section>

      <section className="settings-section theme-customization">
        <div className="customize-heading">
          <h2>Customize theme</h2>
          <button className="btn btn-sm btn-ghost" type="button" disabled={disabled || !customized}
            onClick={() => change({ paletteOverride: null, typefaceOverride: null, accent: "default", customAccent: null })}>
            Reset overrides
          </button>
        </div>
        <div className="settings-panel customize-fields">
          <div className="appearance-field">
            <label htmlFor="palette-choice">Palette</label>
            <select id="palette-choice" className="select select-sm" value={prefs.paletteOverride ?? ""} disabled={disabled}
              onChange={(event) => change({ paletteOverride: (event.target.value || null) as Preferences["paletteOverride"] })}>
              <option value="">Match preset</option>
              {specimenEntries.map(([id, spec]) => <option value={id} key={id}>{spec.name}</option>)}
              {classicThemes.map(([id, title]) => <option value={id} key={id}>{title}</option>)}
            </select>
          </div>
          <div className="appearance-field">
            <label htmlFor="typeface-choice">Typeface</label>
            <select id="typeface-choice" className="select select-sm" value={prefs.typefaceOverride ?? ""} disabled={disabled}
              onChange={(event) => change({ typefaceOverride: (event.target.value || null) as Preferences["typefaceOverride"] })}>
              <option value="">Match preset</option>
              <option value="system">System UI</option>
              {specimenEntries.map(([id, spec]) => (
                <option value={id} key={id}>{spec.face}{id === "cobalt" || id === "stone" ? " (local)" : ""}</option>
              ))}
            </select>
          </div>
          <div className="appearance-field">
            <label htmlFor="accent-choice">Accent color</label>
            <select id="accent-choice" className="select select-sm" value={prefs.accent ?? "default"} disabled={disabled}
              onChange={(event) => change({ accent: event.target.value as Preferences["accent"], customAccent: null })}>
              <option value="default">Palette default</option>
              <option value="blue">Blue</option>
              <option value="teal">Teal</option>
              <option value="red">Red</option>
              <option value="amber">Amber</option>
            </select>
          </div>
          <form className="appearance-field accent-field" onSubmit={(event) => {
            event.preventDefault();
            if (!disabled && accentInputValid) change({ customAccent: accentInput || null });
          }}>
            <label htmlFor="custom-accent">Custom accent</label>
            <div>
              <input id="custom-accent" className="input input-sm" value={accentInput}
                onChange={(event) => setAccentInput(event.target.value)} placeholder="#A87846" maxLength={7}
                aria-invalid={!accentInputValid} aria-describedby={!accentInputValid ? "accent-error" : undefined}
                disabled={disabled} />
              <button className="btn btn-sm" type="submit" disabled={disabled || !accentInputValid}>Apply color</button>
            </div>
            {!accentInputValid && <p id="accent-error">Enter a six-digit hex color.</p>}
          </form>
          <div className="appearance-field">
            <span id="layout-choice">Interface design</span>
            <div className="join design-options" role="group" aria-labelledby="layout-choice">
              {([["classic", "Original"], ["claude", "Claude"]] as const).map(([id, name]) => (
                <button key={id} type="button" className="btn btn-sm join-item" aria-label={name + " design"}
                  aria-pressed={design === id} disabled={disabled} onClick={() => change({ interfaceStyle: id })}>{name}</button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="settings-section icon-pack-section">
        <div><h2>Icon pack</h2><p>Applies to the launcher and tray.</p></div>
        <ChoiceGroup className="icon-pack-grid" aria-label="Icon pack" value={prefs.iconPack ?? "lucide"}
          disabled={disabled} onValueChange={(value) => change({ iconPack: value as Preferences["iconPack"] })}>
          {([["lucide", "Lucide"], ["tabler", "Tabler"], ["its-hover", "Its Hover"]] as const).map(([pack, name]) => (
            <ChoiceItem key={pack} className="btn icon-pack-option" value={pack}>
              <IconPackContext.Provider value={pack}>
                <span className="icon-pack-sample" aria-hidden="true">
                  <Library size={16} /><Search size={16} /><Download size={16} /><Settings2 size={16} />
                </span>
              </IconPackContext.Provider>
              <span>{name}</span>
            </ChoiceItem>
          ))}
        </ChoiceGroup>
      </section>
    </div>
  );
}
