import { describe, expect, it } from "vitest";
import { appViews, filterApps, type Snapshot } from "../src/catalog";

const snapshot: Snapshot = {
  store: {
    schema: 1,
    preferences: { compact: false, reduceMotion: false, rememberPage: true },
    activity: [],
    apps: [
      {
        id: "one",
        name: "Dual Discord",
        catalogId: "dual-discord",
        path: "D:/Discord.exe",
        favorite: true,
        addedAt: 10,
        lastLaunched: 20,
      },
      {
        id: "two",
        name: "Personal tool",
        catalogId: null,
        path: "D:/Tool.exe",
        favorite: false,
        addedAt: 30,
        lastLaunched: null,
      },
    ],
  },
  availableIds: ["dual-discord", "stickyn"],
  missingIds: ["two"],
  dataDirectory: "test",
};
describe("library presentation", () => {
  it("keeps local links, detection and missing-file state distinct", () => {
    const apps = appViews(snapshot);
    expect(apps.find((app) => app.id === "dual-discord")?.linked?.id).toBe(
      "one",
    );
    expect(apps.find((app) => app.id === "stickyn")?.linked).toBeUndefined();
    expect(apps.find((app) => app.id === "stickyn")?.available).toBe(true);
    expect(apps.find((app) => app.id === "two")?.missing).toBe(true);
  });
  it("combines query and favorites without returning unlinked catalog entries", () => {
    const apps = appViews(snapshot);
    expect(
      filterApps(apps, "discord", "Favorites", "name").map((app) => app.id),
    ).toEqual(["dual-discord"]);
    expect(filterApps(apps, "sticky", "Favorites", "name")).toEqual([]);
    expect(
      filterApps(apps, "  PERSONAL  ", "All apps", "name").map((app) => app.id),
    ).toEqual(["two"]);
  });
  it("sorts recent activity using addition time when an app has never launched", () => {
    const apps = appViews(snapshot).filter((app) => app.linked);
    expect(
      filterApps(apps, "", "All apps", "recent").map((app) => app.id),
    ).toEqual(["two", "dual-discord"]);
    expect(snapshot.store.apps[0].id).toBe("one");
  });
});

it("custom ordering is stable for new entries and does not alter the library", () => {
  const apps = appViews(snapshot);
  const original = apps.map(a => a.id);
  const sorted = filterApps(apps, "", "All apps", "custom", ["two", "stickyn"]);
  expect(sorted.slice(0, 2).map(a => a.id)).toEqual(["two", "stickyn"]);
  expect(sorted.slice(2).map(a => a.id)).toEqual(original.filter(id => !["two", "stickyn"].includes(id)));
  expect(apps.map(a => a.id)).toEqual(original);
});

it("installed/linked filters and size/addition sorts use real app records", () => {
  const apps = appViews(snapshot);
  expect(filterApps(apps, "", "Linked", "added").map(a => a.id)).toEqual(["two", "dual-discord"]);
  expect(filterApps(apps, "", "Installed", "name").some(a => a.id === "two")).toBe(false);
  expect(filterApps(apps, "", "Not installed", "name").every(a => !a.linked && !a.available)).toBe(true);
});

import { accessibleAccent, accentForeground, contrast, luminance } from "../src/preferences";
it("custom and preset accents retain AA text contrast against each theme", () => {
  for (const [theme,background] of [["discord","#1d1f23"],["graphite","#242629"],["midnight","#1c2633"],["obsidian","#101113"],["light","#ffffff"]]) {
    for (const requested of ["#ffffff","#000000","#4055d6","#ed776a","#087f72"]) expect(contrast(accessibleAccent(requested, theme),background)).toBeGreaterThanOrEqual(4.5);
  }
});

import { noticePages } from "../src/notices";
it("notice paging preserves every byte and line across boundaries", () => {
  const original = "Copyright · notice\n".repeat(3000);
  const pages = noticePages(original);
  expect(pages.length).toBeGreaterThan(1);
  expect(pages.join("")).toBe(original);
  expect(pages.every(page => page.length <= 14000)).toBe(true);
});

it("custom accent buttons keep AA foreground contrast at the light/dark crossover", () => {
  for (const hex of ["#767676", "#777777", "#000000", "#ffffff", "#ed776a"]) expect(contrast(hex, accentForeground(hex))).toBeGreaterThanOrEqual(4.5);
});
import { specimenEntries } from "../src/appearance";

it("keeps all specimen surfaces, text and actions legible in both modes", () => {
  for (const [name, specimen] of specimenEntries) {
    const darkSurfaces = [specimen.dark.ground, specimen.dark.surface, specimen.dark.raised];
    expect(luminance(specimen.dark.ground), name).toBeLessThan(0.01);
    expect(luminance(specimen.light.ground), name).toBeGreaterThan(0.8);
    expect(darkSurfaces.map(luminance), name).toEqual(darkSurfaces.map(luminance).sort((a, b) => a - b));
    for (const mode of ["light", "dark"] as const) {
      const colors = specimen[mode];
      for (const surface of [colors.ground, colors.surface, colors.raised]) {
        for (const text of [colors.ink, colors.muted, colors.accent]) {
          expect(contrast(surface, text), name + " " + mode).toBeGreaterThanOrEqual(4.5);
        }
      }
      expect(contrast(colors.accent, accentForeground(colors.accent))).toBeGreaterThanOrEqual(4.5);
    }
  }
});
