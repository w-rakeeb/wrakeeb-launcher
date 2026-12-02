import type { Preferences } from "./catalog";
import { accessibleAccent, accentForeground } from "./preferences";

export const specimenThemes = {
  sage: { name: "Sage", face: "Inter", font: "Launcher Inter", light: false, ground: "#151c17", surface: "#1e2821", raised: "#2b372e", ink: "#eff4ed", muted: "#b8c8b8", accent: "#abc7a7" },
  paper: { name: "Paper", face: "Instrument Serif", font: "Launcher Inter", display: "Launcher Instrument Serif", light: true, ground: "#f1efe8", surface: "#faf8f2", raised: "#e7e3d9", ink: "#24231f", muted: "#605b51", accent: "#555848" },
  carbon: { name: "Carbon", face: "Geist", font: "Launcher Geist", light: false, ground: "#181818", surface: "#212121", raised: "#303030", ink: "#f4f4f4", muted: "#bcbcbc", accent: "#dddddd" },
  cobalt: { name: "Cobalt", face: "Satoshi", font: "Launcher Satoshi, Launcher Geist", light: false, ground: "#161927", surface: "#202437", raised: "#2e334c", ink: "#f1f2ff", muted: "#bec3dc", accent: "#adb8ff" },
  ember: { name: "Ember", face: "Cal Sans", font: "Launcher Inter", display: "Launcher Cal Sans", light: false, ground: "#211917", surface: "#2b211e", raised: "#392a25", ink: "#fff2eb", muted: "#d2b9ac", accent: "#ffad95" },
  stone: { name: "Stone", face: "General Sans", font: "Launcher General Sans, Launcher Inter", light: true, ground: "#e9e4db", surface: "#f5f1e8", raised: "#ddd6ca", ink: "#25231f", muted: "#5d574e", accent: "#625442" },
} satisfies Record<string, {
  name: string;
  face: string;
  font: string;
  display?: string;
  light: boolean;
  ground: string;
  surface: string;
  raised: string;
  ink: string;
  muted: string;
  accent: string;
}>;

export type SpecimenTheme = keyof typeof specimenThemes;
export const specimenEntries = Object.entries(specimenThemes) as [
  SpecimenTheme,
  (typeof specimenThemes)[SpecimenTheme] & { display?: string },
][];

function specimen(theme: string) {
  return Object.hasOwn(specimenThemes, theme)
    ? specimenThemes[theme as SpecimenTheme] as (typeof specimenEntries)[number][1]
    : undefined;
}

export function isLightTheme(theme: string) {
  return theme === "light" || specimen(theme)?.light === true;
}

export function themeAccent(color: string, theme: string) {
  const palette = specimen(theme);
  return accessibleAccent(color, theme, palette?.raised, palette?.light);
}

export function applyAppearance(preferences?: Pick<Preferences, "theme" | "accent" | "customAccent" | "interfaceStyle">) {
  const root = document.documentElement;
  const theme = preferences?.theme ?? "discord";
  const palette = specimen(theme);
  root.dataset.theme = theme;
  root.dataset.interface = preferences?.interfaceStyle ?? "classic";
  root.dataset.colorMode = isLightTheme(theme) ? "light" : "dark";
  const colors = { blue: "#4055d6", teal: "#087f72", red: "#b93445", amber: "#946000", default: undefined };
  const chosen = preferences?.customAccent || colors[preferences?.accent ?? "default"];
  const accent = chosen ? themeAccent(chosen, theme) : palette?.accent;
  const foreground = accent ? accentForeground(accent) : undefined;
  const tokens = {
    "--color-base-100": palette?.ground,
    "--color-base-200": palette?.surface,
    "--color-base-300": palette?.raised,
    "--color-base-content": palette?.ink,
    "--color-neutral": palette?.raised,
    "--color-neutral-content": palette?.ink,
    "--color-primary": accent,
    "--color-accent": accent,
    "--color-primary-content": foreground,
    "--color-accent-content": foreground,
    "--muted": palette?.muted,
    "--subtle": palette?.muted,
    "--rule": palette ? "color-mix(in srgb, var(--color-base-content) 11%, transparent)" : undefined,
    "--launcher-font": palette?.font,
    "--launcher-display": palette?.display,
  };
  for (const [key, value] of Object.entries(tokens)) {
    if (value) root.style.setProperty(key, value);
    else root.style.removeProperty(key);
  }
}
