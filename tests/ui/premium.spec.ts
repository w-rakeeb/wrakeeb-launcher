import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const ids = [
      "dual-discord",
      "stickyn",
      "codex-presence",
      "coucou",
      "dual-steam",
    ];
    const data = JSON.parse(
      localStorage.getItem("premium-fixture") || "null",
    ) ?? {
      store: {
        schema: 1,
        apps: ids.map((id) => ({
          id,
          catalogId: id,
          name: id,
          path: `D:/Fixtures/${id}.exe`,
          favorite: false,
          addedAt: 1,
          lastLaunched: null,
        })),
        activity: [],
        installations: [],
        preferences: {
          theme: "discord",
          librarySort: "name",
          customOrder: [],
          checkUpdatesOnStart: false,
          scanOnStart: false,
          compact: false,
          reduceMotion: false,
          rememberPage: true,
          downloadDirectory: "D:/Default Downloads",
        },
      },
      availableIds: [],
      missingIds: [],
      dataDirectory: "D:/Fixtures/data",
      downloadDirectory: "D:/Default Downloads",
    };
    const empty = {
      stage: "",
      projectId: "",
      name: "",
      message: "",
      totalBytes: 0,
      downloadedBytes: 0,
    };
    Object.defineProperty(globalThis, "isTauri", { value: true });
    (window as any).qaCalls = [];
    (window as any).__TAURI_INTERNALS__ = {
      invoke: async (name: string, args: any = {}) => {
        (window as any).qaCalls.push({ name, args });
        if (name === "get_running_apps") return (window as any).qaRunning ?? [];
        if (name === "close_launched_application") {
          if ((window as any).qaCloseFails)
            throw new Error(
              "The application could not accept the close request.",
            );
          (window as any).qaRunning = [];
          return 1;
        }
        if (name === "get_snapshot") return structuredClone(data);
        if (name === "save_preferences") {
          data.store.preferences = args.preferences;
          localStorage.setItem("premium-fixture", JSON.stringify(data));
          return;
        }
        if (name === "get_package_status") return empty;
        if (name === "get_update_status")
          return {
            stage: "idle",
            installedVersion: "0.5.0",
            message: "",
            lastChecked: null,
          };
        if (name === "choose_download_directory") {
          if ((window as any).cancelPicker) return null;
          if (!args.temporary) {
            data.downloadDirectory = "D:/One time";
            data.store.preferences.downloadDirectory = data.downloadDirectory;
          }
          return "D:/One time";
        }
        if (name === "download_latest_project")
          return {
            ...empty,
            stage: "error",
            projectId: args.id,
            message: "QA stopped before network",
          };
        return null;
      },
    };
  });
});

test("interface designs switch independently of themes and preserve the shared library", async ({
  page,
}) => {
  await page.goto("/#settings");
  await expect(page.locator("html")).toHaveAttribute(
    "data-interface",
    "classic",
  );
  const before = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("premium-fixture") || "null")?.store.apps,
  );
  await page
    .getByRole("button", { name: "Midnight theme", exact: true })
    .click();
  await page.getByRole("button", { name: /Claude design/ }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-interface",
    "claude",
  );
  await expect(page.locator("html")).toHaveAttribute("data-theme", "midnight");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute(
    "data-interface",
    "claude",
  );
  await page.getByRole("button", { name: /Original design/ }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-interface",
    "classic",
  );
  await expect(page.locator("html")).toHaveAttribute("data-theme", "midnight");
  const store = await page.evaluate(
    () => JSON.parse(localStorage.getItem("premium-fixture")!).store,
  );
  expect(store.apps).toHaveLength(5);
  if (before) expect(store.apps).toEqual(before);
});

test("cards stay equal, close stays inside, and drag order survives restart", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page.locator(".app-item");
  await expect(cards).toHaveCount(5);
  const sizes = await cards.evaluateAll((nodes) =>
    nodes.map((node) => ({
      width: node.getBoundingClientRect().width,
      height: node.getBoundingClientRect().height,
    })),
  );
  expect(
    Math.max(...sizes.map((s) => s.width)) -
      Math.min(...sizes.map((s) => s.width)),
  ).toBeLessThan(2);
  expect(
    Math.max(...sizes.map((s) => s.height)) -
      Math.min(...sizes.map((s) => s.height)),
  ).toBeLessThan(2);
  const close = await page
    .getByLabel("Close launcher", { exact: true })
    .boundingBox();
  expect(close!.x + close!.width).toBeLessThanOrEqual(1440);
  expect(close!.width).toBe(44);
  const firstName = await cards.first().locator(".app-title").innerText();
  await cards.first().hover();
  await cards.first().locator(".reorder-handle").dragTo(cards.nth(2));
  await expect(page.getByLabel("Sort applications")).toHaveValue("custom");
  await expect(cards.nth(2).locator(".app-title")).toHaveText(firstName);
  await page.reload();
  await expect(cards.nth(2).locator(".app-title")).toHaveText(firstName);
  await cards.nth(2).locator(".reorder-handle").focus();
  await page.keyboard.press("Alt+ArrowLeft");
  await expect(cards.nth(1).locator(".app-title")).toHaveText(firstName);
});

test("legacy and specimen themes save and fit compact windows", async ({
  page,
}) => {
  await page.goto("/#settings");
  for (const [name, id] of [
    ["AMOLED", "obsidian"],
    ["Midnight", "midnight"],
    ["Graphite", "graphite"],
    ["Light", "light"],
    ["Sage", "sage"],
    ["Paper", "paper"],
    ["Carbon", "carbon"],
    ["Cobalt", "cobalt"],
    ["Ember", "ember"],
    ["Stone", "stone"],
  ]) {
    await page
      .getByRole("button", { name: `${name} theme`, exact: true })
      .click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", id);
    await expect(page.getByRole("button", { name: `${name} theme`, exact: true }))
      .toHaveAttribute("aria-pressed", "true");
  }
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "stone");
  await expect(page.locator("html")).toHaveAttribute("data-color-mode", "light");
  for (const width of [1440, 900, 768, 390]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page
        .locator("main")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    ).toBe(true);
  }
});

test("one-time folder reaches the download without changing the default", async ({
  page,
}) => {
  await page.goto("/#downloads");
  await page
    .getByRole("button", { name: "Choose folder", exact: true })
    .click();
  await expect(
    page.getByText("One-time folder · resets after this download"),
  ).toBeVisible();
  await page.evaluate(() => {
    (window as any).cancelPicker = true;
  });
  await page
    .getByRole("button", { name: "Choose folder", exact: true })
    .click();
  await expect(
    page.getByText("One-time folder · resets after this download"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Discover", exact: true }).click();
  await page
    .locator(".app-item")
    .filter({
      has: page.getByRole("button", {
        name: "Brightness Control",
        exact: true,
      }),
    })
    .getByRole("button", { name: "Download", exact: true })
    .click();
  expect(
    await page.evaluate(
      () =>
        (window as any).qaCalls.find(
          (c: any) => c.name === "download_latest_project",
        ).args.directory,
    ),
  ).toBe("D:/One time");
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByRole("tab", { name: "Downloads", exact: true }).click();
  await expect(page.locator(".download-location")).toHaveText(
    "D:/Default Downloads",
  );
  await page.getByRole("button", { name: "Downloads", exact: true }).click();
  await expect(
    page.getByText("Using your default folder from Settings"),
  ).toBeVisible();
});

test("About has one working scroll area through the license notices", async ({
  page,
}) => {
  test.setTimeout(60000);

  await page.goto("/");
  await page.getByRole("button", { name: "About & help", exact: true }).click();
  const box = page.locator(".about-dialog");
  await page.locator(".legal-notices summary").click();

  await expect
    .poll(
      () =>
        page
          .locator(".legal-notices pre")
          .evaluate((el) => el.textContent?.slice(0, 30)),
      { timeout: 30000 },
    )
    .toContain("THIRD-PARTY NOTICES");
  expect(
    await page
      .locator(".legal-notices pre")
      .evaluate((el) => getComputedStyle(el).overflowY),
  ).toBe("visible");
  await box.focus();
  await page.keyboard.press("Control+End");
  await expect(
    page.getByRole("button", { name: "Got it", exact: true }),
  ).toBeInViewport();
  expect(await box.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Got it", exact: true }).click();
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("command palette, context menu and remembered list controls work together", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Your library", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Control+k");
  await expect(
    page.getByRole("dialog", { name: "Command palette" }),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: "Search commands and applications" })
    .fill("Open Settings");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Library", exact: true }).click();
  await page
    .getByLabel("Default library view", { exact: true })
    .selectOption("list");
  await page.getByRole("button", { name: "Library", exact: true }).click();
  await expect(page.locator(".apps-list")).toBeVisible();
  await page.locator(".app-item").first().click({ button: "right" });
  await expect(page.getByRole("menu", { name: /actions/ })).toBeVisible();
  await page.getByRole("menuitem", { name: "Details", exact: true }).click();
  await expect(page.locator(".project-details")).toBeVisible();
  await page.reload();
  await expect(page.locator(".apps-list")).toBeVisible();
});

test("settings search, valid custom accents, reset and import confirmation are wired", async ({
  page,
}) => {
  await page.goto("/#settings");
  await page.getByLabel("Search settings", { exact: true }).fill("accent");
  await expect(
    page.getByRole("heading", { name: "Customize theme", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Library & motion", exact: true }),
  ).not.toBeVisible();
  await page.getByLabel("Custom accent", { exact: true }).fill("invalid");
  await expect(
    page.getByRole("button", { name: "Apply color", exact: true }),
  ).toBeDisabled();
  await page.getByLabel("Custom accent", { exact: true }).fill("#ffffff");
  await page.getByRole("button", { name: "Apply color", exact: true }).click();
  expect(
    await page.evaluate(
      () =>
        (window as any).qaCalls
          .filter((c: any) => c.name === "save_preferences")
          .at(-1).args.preferences.customAccent,
    ),
  ).toBe("#ffffff");
  await page.getByLabel("Search settings", { exact: true }).fill("");
  await page.getByRole("tab", { name: "Advanced", exact: true }).click();
  await page
    .getByRole("button", { name: "Import preferences…", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Choose import file", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      (window as any).qaCalls.some((c: any) => c.name === "import_preferences"),
    ),
  ).toBe(false);
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page
    .getByRole("button", { name: "Reset all preferences…", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm reset preferences", exact: true })
    .click();
  expect(
    await page.evaluate(
      () =>
        (window as any).qaCalls
          .filter((c: any) => c.name === "save_preferences")
          .at(-1).args.preferences.customAccent,
    ),
  ).toBe(null);
});

test("motion uses only transform and opacity within the agreed duration budget", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Your library", exact: true }),
  ).toBeVisible();
  for (const selector of [".app-item", ".modal", ".modal-box", ".btn"]) {
    const style = await page
      .locator(selector)
      .first()
      .evaluate((el) => ({
        properties: getComputedStyle(el)
          .transitionProperty.split(",")
          .map((p) => p.trim()),
        durations: getComputedStyle(el)
          .transitionDuration.split(",")
          .map((d) => parseFloat(d) * 1000),
        animation: getComputedStyle(el).animationName,
      }));
    expect(
      style.properties.every((property) =>
        ["transform", "opacity"].includes(property),
      ),
    ).toBe(true);
    expect(
      style.durations.every((duration) => duration >= 120 && duration <= 200),
    ).toBe(true);
    expect(style.animation).toBe("none");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page
      .locator(".app-item")
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration),
  ).toBe("0s");
});

test("sidebar controls live in the top-left menu in both designs", async ({
  page,
}) => {
  await page.goto("/#settings");
  for (const design of [/Original design/, /Claude design/]) {
    await page.getByRole("button", { name: design }).click();
    await expect(page.locator(".rail-toggle")).toHaveCount(0);
    await page
      .getByRole("button", { name: "Application menu", exact: true })
      .click();
    await page.locator(".navigation-menu summary").click();
    await page
      .getByRole("button", { name: "Collapse sidebar", exact: true })
      .click();
    await expect(page.locator(".launcher")).toHaveClass(/rail-collapsed/);
    await page
      .getByRole("button", { name: "Application menu", exact: true })
      .click();
    await page.locator(".navigation-menu summary").click();
    await page
      .getByRole("button", { name: "Expand sidebar", exact: true })
      .click();
    await expect(page.locator(".launcher")).not.toHaveClass(/rail-collapsed/);
    await page
      .getByRole("button", { name: "Application menu", exact: true })
      .click();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Application menu", exact: true }),
    ).toHaveAttribute("aria-expanded", "false");
  }
});

test("visible app management keeps uninstall separate and close errors remain readable", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(async () => {
    const w = window as any;
    const data = await w.__TAURI_INTERNALS__.invoke("get_snapshot");
    data.store.installations = [
      {
        catalogId: "dual-steam",
        version: "QA",
        directory: "D:/Fixtures/Versions/QA",
        entry: "D:/Fixtures/dual-steam.exe",
        sha256: "a".repeat(64),
      },
    ];
    localStorage.setItem("premium-fixture", JSON.stringify(data));
  });
  await page.reload();
  await page.getByRole("button", { name: "Dual Steam", exact: true }).click();
  const management = page.getByRole("region", {
    name: "Application management",
  });
  await expect(
    management.getByRole("button", {
      name: "Remove from library",
      exact: true,
    }),
  ).toBeVisible();
  await management
    .getByRole("button", { name: "Uninstall application…", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Recycle Bin");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancel", exact: true })
    .click();
  await page.evaluate(() => {
    const w = window as any;
    w.qaRunning = [
      { id: "dual-steam", name: "Dual Steam", instances: 1, canClose: true },
    ];
    w.qaCloseFails = true;
  });
  await expect(
    page.getByRole("button", { name: "Close application", exact: true }),
  ).toBeVisible({ timeout: 8000 });
  await expect(
    management.getByRole("button", {
      name: "Uninstall application…",
      exact: true,
    }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Close application", exact: true })
    .click();
  await expect(page.locator(".notification.alert-error")).toContainText(
    "could not accept",
  );
  expect(
    await page
      .locator(".notification")
      .evaluate((el) => getComputedStyle(el).borderLeftColor),
  ).toBe("rgb(255, 158, 158)");
});

test("tray panel follows both designs and every theme without overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 620 });
  await page.goto("/#tray");
  for (const interfaceStyle of ["classic", "claude"])
    for (const theme of [
      "discord",
      "graphite",
      "midnight",
      "obsidian",
      "light",
      "sage",
      "paper",
      "carbon",
      "cobalt",
      "ember",
      "stone",
    ]) {
      await page.evaluate(
        async ({ interfaceStyle, theme }) => {
          const w = window as any;
          const s = await w.__TAURI_INTERNALS__.invoke("get_snapshot");
          await w.__TAURI_INTERNALS__.invoke("save_preferences", {
            preferences: { ...s.store.preferences, interfaceStyle, theme },
          });
        },
        { interfaceStyle, theme },
      );
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(
        page.getByRole("button", { name: "Open library", exact: true }),
      ).toBeVisible();
      const exit = page.getByRole("button", {
        name: "Exit Wrakeeb Launcher",
        exact: true,
      });
      await expect(exit).toBeVisible();
      if (theme === "paper" || theme === "stone") {
        const ink = await page.locator(".tray-panel").evaluate((el) => getComputedStyle(el).color);
        await expect(exit).toHaveCSS("color", ink);
        await expect(page.getByRole("button", { name: "Dismiss quick access" })).toHaveCSS("color", ink);
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(
        await page
          .locator(".tray-body")
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
    }
});

test("all six presets retain their typography across Light, Dark and live System mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/#settings");
  const root = page.locator("html");
  const modes = page.getByRole("radiogroup", { name: "Color mode" });
  for (const [name, id] of [["Sage", "sage"], ["Paper", "paper"], ["Carbon", "carbon"], ["Cobalt", "cobalt"], ["Ember", "ember"], ["Stone", "stone"]]) {
    await page.getByRole("button", { name: name + " theme", exact: true }).click();
    await expect(root).toHaveAttribute("data-theme", id);
    await modes.getByRole("radio", { name: "Light" }).click();
    await expect(root).toHaveAttribute("data-color-mode", "light");
    const tokens = await root.evaluate((el) => [
      el.style.getPropertyValue("--color-base-100"), el.style.getPropertyValue("--launcher-font"),
    ]);
    await modes.getByRole("radio", { name: "Dark" }).click();
    await expect(root).toHaveAttribute("data-color-mode", "dark");
    await expect(root).toHaveAttribute("data-theme", id);
    expect(await root.evaluate((el) => el.style.getPropertyValue("--color-base-100"))).not.toBe(tokens[0]);
    expect(await root.evaluate((el) => el.style.getPropertyValue("--launcher-font"))).toBe(tokens[1]);
  }

  await modes.getByRole("radio", { name: "System" }).click();
  await expect(root).toHaveAttribute("data-color-mode", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-color-mode", "dark");
  await page.reload();
  await expect(modes.getByRole("radio", { name: "System" })).toBeChecked();
  await expect(root).toHaveAttribute("data-theme", "stone");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveAttribute("data-color-mode", "light");
});

test("icon pack previews switch the launcher and persist, and the card size slider commits by keyboard", async ({ page }) => {
  await page.goto("/#settings");
  const packs = page.getByRole("radiogroup", { name: "Icon pack" });
  const libraryIcon = page.locator(".sidebar").getByRole("button", { name: "Library", exact: true }).locator("svg");
  await expect(libraryIcon).toHaveClass(/lucide/);
  const lucidePath = await libraryIcon.locator("path").first().getAttribute("d");
  await packs.getByRole("radio", { name: "Tabler" }).click();
  await expect(libraryIcon.locator("path").first()).not.toHaveAttribute("d", lucidePath!);
  await packs.getByRole("radio", { name: "Its Hover" }).click();
  await expect(libraryIcon).toHaveClass(/its-hover-glyph/);
  await page.reload();
  await expect(packs.getByRole("radio", { name: "Its Hover" })).toBeChecked();
  await expect(libraryIcon).toHaveClass(/its-hover-glyph/);
  await page.locator(".sidebar").getByRole("button", { name: "Discover", exact: true }).click();
  const slider = page.getByRole("slider", { name: "Library card size" });
  await slider.focus();
  await slider.press("End");
  await expect(slider).toHaveAttribute("aria-valuenow", "360");
  await page.goto("/?reopen=1#discover");
  await expect(slider).toHaveAttribute("aria-valuenow", "360");
});

test("palette, typeface and layout overrides compose, persist, and reach the tray", async ({ page }) => {
  await page.goto("/#settings");
  const root = page.locator("html");
  await page.getByRole("button", { name: "Paper theme", exact: true }).click();
  await page.getByRole("radio", { name: "Dark", exact: true }).click();
  await expect(root).toHaveAttribute("data-display", "serif");
  await expect.poll(() => root.evaluate((el) => el.style.getPropertyValue("--color-base-100"))).toBe("#0e0f11");
  await page.getByLabel("Palette", { exact: true }).selectOption("carbon");
  await expect(root).toHaveAttribute("data-theme", "carbon");
  await expect(root).toHaveAttribute("data-preset", "paper");
  await expect(root).toHaveAttribute("data-display", "serif");
  await page.getByLabel("Typeface", { exact: true }).selectOption("carbon");
  await page.getByRole("button", { name: "Claude design", exact: true }).click();
  await expect(root).toHaveAttribute("data-interface", "claude");
  await expect.poll(() => root.evaluate((el) => el.style.getPropertyValue("--launcher-font"))).toBe("Launcher Geist");
  await expect(page.locator(".sidebar")).toHaveCSS("font-family", /Launcher Geist/);
  await expect(root).toHaveAttribute("data-display", "sans");
  await page.reload();
  await expect(page.getByLabel("Palette", { exact: true })).toHaveValue("carbon");
  await expect(page.getByLabel("Typeface", { exact: true })).toHaveValue("carbon");
  await page.goto("/?check=tray#tray");
  await expect(root).toHaveAttribute("data-theme", "carbon");
  await expect(root).toHaveAttribute("data-preset", "paper");
  await expect(root).toHaveAttribute("data-display", "sans");
  await expect(root).toHaveAttribute("data-interface", "claude");
  await page.goto("/?check=reset#settings");
  await page.getByRole("button", { name: "Reset overrides", exact: true }).click();
  await expect(root).toHaveAttribute("data-theme", "paper");
  await expect(root).toHaveAttribute("data-display", "serif");
  await expect(root).toHaveAttribute("data-interface", "claude");
  await expect(root).toHaveAttribute("data-color-mode", "dark");
});

test("caption menu keyboard focus stays local to the menu", async ({ page }) => {
  await page.goto("/#settings");
  const search = page.getByRole("searchbox", { name: "Search settings" });
  await search.focus();
  await search.press("Escape");
  await expect(search).toBeFocused();
  const menu = page.getByRole("button", { name: "Application menu", exact: true });
  await menu.click();
  const navigation = page.locator(".navigation-menu > summary");
  await navigation.focus();
  await navigation.press("ArrowDown");
  const collapse = page.getByRole("button", { name: "Collapse sidebar", exact: true });
  await expect(collapse).toBeFocused();
  await collapse.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});
