import { useLayoutEffect, useSyncExternalStore } from "react";
import type { Preferences } from "./catalog";
import { accessibleAccent, accentForeground } from "./preferences";

type Specimen = {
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
};

export const specimenThemes = {
  sage: { name: "Sage", face: "Inter", font: "Launcher Inter", light: false, ground: "#151c17", surface: "#1e2821", raised: "#2b372e", ink: "#eff4ed", muted: "#b8c8b8", accent: "#abc7a7" },
  paper: { name: "Paper", face: "Instrument Serif", font: "Launcher Inter", display: "Launcher Instrument Serif", light: true, ground: "#f1efe8", surface: "#faf8f2", raised: "#e7e3d9", ink: "#24231f", muted: "#605b51", accent: "#555848" },
  carbon: { name: "Carbon", face: "Geist", font: "Launcher Geist", light: false, ground: "#181818", surface: "#212121", raised: "#303030", ink: "#f4f4f4", muted: "#bcbcbc", accent: "#dddddd" },
  cobalt: { name: "Cobalt", face: "Satoshi", font: "Launcher Satoshi, Launcher Geist", light: false, ground: "#161927", surface: "#202437", raised: "#2e334c", ink: "#f1f2ff", muted: "#bec3dc", accent: "#adb8ff" },
  ember: { name: "Ember", face: "Cal Sans", font: "Launcher Inter", display: "Launcher Cal Sans", light: false, ground: "#211917", surface: "#2b211e", raised: "#392a25", ink: "#fff2eb", muted: "#d2b9ac", accent: "#ffad95" },
  stone: { name: "Stone", face: "General Sans", font: "Launcher General Sans, Launcher Inter", light: true, ground: "#e9e4db", surface: "#f5f1e8", raised: "#ddd6ca", ink: "#25231f", muted: "#5d574e", accent: "#625442" },
} satisfies Record<string, Specimen>;

export type SpecimenTheme = keyof typeof specimenThemes;
export const specimenEntries = Object.entries(specimenThemes) as [
  SpecimenTheme,
  Specimen,
][];

function specimen(theme: string) {
  return Object.hasOwn(specimenThemes, theme)
    ? specimenThemes[theme as SpecimenTheme] as (typeof specimenEntries)[number][1]
    : undefined;
}

const alternatePalettes = {
  sage: { ground: "#eaf0e7", surface: "#f6f8f3", raised: "#dbe5d8", ink: "#263629", muted: "#4a6050", accent: "#365c42" },
  paper: { ground: "#1c1b18", surface: "#26241f", raised: "#343128", ink: "#f6efe1", muted: "#c5bbab", accent: "#d8c9a5" },
  carbon: { ground: "#eeeeee", surface: "#fafafa", raised: "#dedede", ink: "#232323", muted: "#535353", accent: "#444444" },
  cobalt: { ground: "#eef0fd", surface: "#f8f8ff", raised: "#dce1f8", ink: "#222745", muted: "#4e557b", accent: "#3e4694" },
  ember: { ground: "#f9ede6", surface: "#fff8f3", raised: "#f1dcd0", ink: "#422922", muted: "#735045", accent: "#8b3e2f" },
  stone: { ground: "#211f1c", surface: "#2c2924", raised: "#3a352e", ink: "#f4eee4", muted: "#c5bbae", accent: "#d5bf9c" },
} satisfies Record<SpecimenTheme, Pick<(typeof specimenEntries)[number][1], "ground" | "surface" | "raised" | "ink" | "muted" | "accent">>;

type Appearance = Pick<Preferences, "theme" | "colorMode" | "accent" | "customAccent" | "interfaceStyle" | "reduceMotion">;
const systemScheme = () => window.matchMedia("(prefers-color-scheme: dark)");
function subscribeScheme(change: () => void) {
  const query = systemScheme();
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}
const ignoreScheme = () => () => {};

export function resolveColorMode(theme: string, mode: Preferences["colorMode"], systemDark: boolean) {
  if (mode === "system") return systemDark ? "dark" : "light";
  return mode ?? (theme === "light" || specimen(theme)?.light ? "light" : "dark");
}

export function presetPalette(theme: SpecimenTheme, light: boolean): Specimen {
  const preset = specimenThemes[theme];
  return light === preset.light ? preset : { ...preset, ...alternatePalettes[theme], light };
}

export function useAppearance(preferences?: Appearance) {
  const { theme = "discord", colorMode, accent, customAccent, interfaceStyle = "classic", reduceMotion } = preferences ?? {};
  const systemDark = useSyncExternalStore(
    colorMode === "system" ? subscribeScheme : ignoreScheme,
    () => colorMode === "system" && systemScheme().matches,
  );
  const mode = resolveColorMode(theme, colorMode, systemDark);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("reduce-motion", !!reduceMotion);
    applyAppearance(theme, mode, accent, customAccent, interfaceStyle);
  }, [theme, mode, accent, customAccent, interfaceStyle, reduceMotion]);
  return { mode, systemDark };
}

function applyAppearance(
  theme: NonNullable<Preferences["theme"]>,
  mode: "light" | "dark",
  accentChoice: Preferences["accent"],
  customAccent: Preferences["customAccent"],
  interfaceStyle: NonNullable<Preferences["interfaceStyle"]>,
) {
  const root = document.documentElement;
  const light = mode === "light";
  const preset = specimen(theme);
  const palette = preset ? presetPalette(theme as SpecimenTheme, light) : undefined;
  const effectiveTheme = preset ? theme : light ? "light" : theme === "light" ? "discord" : theme;
  root.dataset.theme = effectiveTheme;
  root.dataset.interface = interfaceStyle;
  root.dataset.colorMode = mode;
  const colors = { blue: "#4055d6", teal: "#087f72", red: "#b93445", amber: "#946000", default: undefined };
  const chosen = customAccent || colors[accentChoice ?? "default"];
  const accent = chosen ? accessibleAccent(chosen, effectiveTheme, palette?.raised, light) : palette?.accent;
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
