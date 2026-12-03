import { useLayoutEffect, useSyncExternalStore } from "react";
import type { Preferences } from "./catalog";
import { accessibleAccent, accentForeground } from "./preferences";

type Palette = { ground: string; surface: string; raised: string; ink: string; muted: string; accent: string };
type Specimen = {
  name: string;
  face: string;
  font: string;
  display?: string;
  defaultMode: "light" | "dark";
  light: Palette;
  dark: Palette;
};

const specimenThemes = {
  sage: {
    name: "Sage", face: "Inter", font: "Launcher Inter", defaultMode: "dark",
    light: { ground: "#edf1ee", surface: "#f9fbf9", raised: "#dce5df", ink: "#1f3228", muted: "#4a5d51", accent: "#22563e" },
    dark: { ground: "#0d1210", surface: "#151d19", raised: "#202d25", ink: "#eaf1eb", muted: "#a8baaf", accent: "#a2cdaf" },
  },
  paper: {
    name: "Paper", face: "Instrument Serif", font: "Launcher Inter", display: "Launcher Instrument Serif", defaultMode: "light",
    light: { ground: "#f2f0ea", surface: "#fdfbf7", raised: "#e9e4d9", ink: "#24231f", muted: "#5b584f", accent: "#685039" },
    dark: { ground: "#0e0f11", surface: "#18191b", raised: "#24252a", ink: "#f1ede5", muted: "#b7b3ab", accent: "#ddc69e" },
  },
  carbon: {
    name: "Carbon", face: "Geist", font: "Launcher Geist", defaultMode: "dark",
    light: { ground: "#eef0f2", surface: "#fcfdfe", raised: "#e0e4e8", ink: "#1f242a", muted: "#515963", accent: "#344658" },
    dark: { ground: "#0c0e11", surface: "#16191e", raised: "#222731", ink: "#ecf0f4", muted: "#aab4c2", accent: "#bbcfe3" },
  },
  cobalt: {
    name: "Cobalt", face: "Satoshi", font: "Launcher Satoshi, Launcher Geist", defaultMode: "dark",
    light: { ground: "#eff1f8", surface: "#fcfcff", raised: "#dfe5f8", ink: "#212944", muted: "#4d5877", accent: "#3a479d" },
    dark: { ground: "#0e1120", surface: "#161c30", raised: "#222c47", ink: "#ecf0ff", muted: "#adb9d8", accent: "#b4c3ff" },
  },
  ember: {
    name: "Ember", face: "Cal Sans", font: "Launcher Inter", display: "Launcher Cal Sans", defaultMode: "dark",
    light: { ground: "#f7eeeb", surface: "#fffaf8", raised: "#f0dfd8", ink: "#372421", muted: "#694b45", accent: "#8b392e" },
    dark: { ground: "#130f10", surface: "#1c1618", raised: "#2c2125", ink: "#f7ebea", muted: "#c0adad", accent: "#f3a89a" },
  },
  stone: {
    name: "Stone", face: "General Sans", font: "Launcher General Sans, Launcher Inter", defaultMode: "light",
    light: { ground: "#efede8", surface: "#fbfaf6", raised: "#e4dfd5", ink: "#28251f", muted: "#595449", accent: "#5a503d" },
    dark: { ground: "#101111", surface: "#1a1b1a", raised: "#282925", ink: "#eeeee7", muted: "#b5b7ad", accent: "#cbc9ab" },
  },
} satisfies Record<string, Specimen>;

export type SpecimenTheme = keyof typeof specimenThemes;
export const specimenEntries = Object.entries(specimenThemes) as [SpecimenTheme, Specimen][];
export const classicThemes = [
  ["discord", "Wrakeeb Dark"],
  ["graphite", "Graphite"],
  ["midnight", "Midnight"],
  ["obsidian", "AMOLED"],
  ["light", "Light"],
] as const;

function specimen(theme: string): Specimen | undefined {
  return Object.hasOwn(specimenThemes, theme) ? specimenThemes[theme as SpecimenTheme] : undefined;
}

const systemScheme = () => window.matchMedia("(prefers-color-scheme: dark)");
function subscribeScheme(change: () => void) {
  const query = systemScheme();
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}
const ignoreScheme = () => () => {};

export function resolveColorMode(theme: string, mode: Preferences["colorMode"], systemDark: boolean) {
  if (mode === "system") return systemDark ? "dark" : "light";
  return mode ?? specimen(theme)?.defaultMode ?? (theme === "light" ? "light" : "dark");
}

export function useAppearance(preferences?: Preferences) {
  const {
    theme = "discord", paletteOverride, typefaceOverride, colorMode,
    accent, customAccent, interfaceStyle = "classic", reduceMotion,
  } = preferences ?? {};
  const systemDark = useSyncExternalStore(
    colorMode === "system" ? subscribeScheme : ignoreScheme,
    () => colorMode === "system" && systemScheme().matches,
  );
  const mode = resolveColorMode(theme, colorMode, systemDark);
  const paletteId = paletteOverride ?? theme;
  const typefaceId = typefaceOverride ?? theme;
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("reduce-motion", !!reduceMotion);
    const light = mode === "light";
    const palette = specimen(paletteId)?.[mode];
    const typeface = specimen(typefaceId);
    const effectiveTheme = palette ? paletteId : light ? "light" : paletteId === "light" ? "discord" : paletteId;
    root.dataset.theme = effectiveTheme;
    root.dataset.preset = theme;
    root.dataset.interface = interfaceStyle;
    root.dataset.colorMode = mode;
    root.dataset.display = typefaceId === "paper" ? "serif" : "sans";
    const colors = { blue: "#4055d6", teal: "#087f72", red: "#b93445", amber: "#946000", default: undefined };
    const chosen = customAccent || colors[accent ?? "default"];
    const accentColor = chosen ? accessibleAccent(chosen, effectiveTheme, palette?.raised, light) : palette?.accent;
    const foreground = accentColor ? accentForeground(accentColor) : undefined;
    const tokens = {
      "--color-base-100": palette?.ground,
      "--color-base-200": palette?.surface,
      "--color-base-300": palette?.raised,
      "--color-base-content": palette?.ink,
      "--color-neutral": palette?.raised,
      "--color-neutral-content": palette?.ink,
      "--color-primary": accentColor,
      "--color-accent": accentColor,
      "--color-primary-content": foreground,
      "--color-accent-content": foreground,
      "--muted": palette?.muted,
      "--subtle": palette?.muted,
      "--rule": palette ? "color-mix(in srgb, var(--color-base-content) 12%, transparent)" : undefined,
      "--launcher-font": typeface?.font,
      "--launcher-display": typeface?.display,
    };
    for (const [key, value] of Object.entries(tokens)) {
      if (value) root.style.setProperty(key, value);
      else root.style.removeProperty(key);
    }
  }, [theme, paletteId, typefaceId, mode, accent, customAccent, interfaceStyle, reduceMotion]);
  return { mode, systemDark };
}
