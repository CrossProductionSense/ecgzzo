// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const outputDirectory = resolve(scriptDirectory, "../../docs/screenshots");
const baseUrl = process.env.GAMMA_SCREENSHOT_BASE_URL || "http://127.0.0.1:5174/terminal";

const captures = [
  { file: "01-overview.png", route: "/?symbol=ES&bucket=ALL", selector: ".chart-canvas", viewport: true },
  { file: "02-market-map.png", route: "/map?symbol=ES&bucket=ALL", selector: ".module-grid--wide", ready: ".map-rows-pro .map-row-pro" },
  { file: "03-expiry-exposure.png", route: "/heat?symbol=ES&bucket=ALL", selector: "[data-chart-id=expiry-exposure-map]", ready: ".expiry-map-cell" },
  { file: "04-gex-profile.png", route: "/profile?symbol=ES&bucket=ALL", selector: "[data-chart-id=gex-strike-profile]", ready: "svg[role=img]" },
  { file: "05-positioning.png", route: "/positioning?symbol=ES&bucket=ALL", selector: "[data-chart-id=open-interest-profile]", ready: ".native-chart-canvas svg[role=img]" },
  { file: "06-scenarios.png", route: "/scenarios?symbol=ES&bucket=ALL", selector: "[data-chart-id=conditional-price-scenarios]", ready: ".native-chart-canvas svg[role=img]" },
  { file: "07-volatility-smile.png", route: "/volatility?symbol=ES&bucket=ALL", selector: "[data-chart-id=implied-volatility-smile]", ready: ".native-chart-canvas svg[role=img]" },
  { file: "08-intraday-heatmap.png", route: "/heat?symbol=ES&bucket=ALL", selector: ".chart-tile[data-chart-name=heatmap-intraday]", ready: ".plotly-canvas .js-plotly-plot" },
  { file: "09-term-structure.png", route: "/volatility?symbol=ES&bucket=ALL", selector: "[data-chart-id=term-structure-heatmap]", ready: ".plotly-canvas .js-plotly-plot" },
  {
    file: "10-options-chain.png",
    route: "/chain?symbol=SPY&bucket=ALL",
    selector: ".surface-pro.panel-pro",
    ready: ".data-table-pro tbody tr td",
    custom: async (page) => {
      await page.evaluate(() => {
        const rows = document.querySelectorAll(".data-table-pro tbody tr");
        rows.forEach((row, i) => { if (i >= 22) row.style.display = "none"; });
      });
    }
  },
  { file: "11-key-levels.png", route: "/levels?symbol=ES&bucket=ALL", selector: ".module-grid", ready: ".level-detail-row" },
  {
    file: "12-vanna-charm.png",
    route: "/volatility?symbol=ES&bucket=ALL",
    selector: "[data-chart-id=vanna-charm-exposure]",
    ready: ".second-order-row",
    custom: async (page) => {
      await page.evaluate(() => {
        const panels = document.querySelectorAll(".second-order-panel .second-order-rows");
        panels.forEach((p) => {
          p.style.maxHeight = "480px";
          p.style.overflow = "hidden";
        });
      });
    }
  },
  {
    file: "13-volatility-surface.png",
    route: "/volatility?symbol=SPY&bucket=ALL",
    selector: ".chart-deck-grid",
    index: 1,
    ready: ".chart-tile[data-chart-name=vol-surface] .js-plotly-plot"
  },
  {
    file: "14-dex-profile.png",
    route: "/profile?symbol=SPY&bucket=ALL",
    selector: ".chart-deck-grid",
    ready: ".chart-tile[data-chart-name=dex-strike] .js-plotly-plot"
  },
  {
    file: "15-spot-gamma-flip.png",
    route: "/levels?symbol=SPY&bucket=ALL",
    selector: ".chart-deck-grid",
    ready: ".chart-tile[data-chart-name=spot-zg] .js-plotly-plot"
  }
];

await mkdir(outputDirectory, { recursive: true });
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1.5,
  reducedMotion: "reduce",
});
const page = await context.newPage();

try {
  for (const capture of captures) {
    await page.goto(`${baseUrl}${capture.route}`, { waitUntil: "domcontentloaded" });
    await page.addStyleTag({
      content: ".terminal-topbar { position: relative !important; top: auto !important; } ::-webkit-scrollbar { display: none !important; }"
    });

    const targetLocator = capture.index !== undefined
      ? page.locator(capture.selector).nth(capture.index)
      : page.locator(capture.selector).first();

    await (capture.ready ? targetLocator.locator(capture.ready) : targetLocator).first().waitFor({ state: "visible", timeout: 45_000 });
    await page.waitForFunction(
      () => [...document.querySelectorAll(".chart-tile-heading span")].every((item) => item.textContent !== "LOADING"),
      null,
      { timeout: 45_000 },
    ).catch(() => {});

    if (capture.custom) {
      await capture.custom(page);
    }

    if (capture.viewport) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: resolve(outputDirectory, capture.file), fullPage: false, animations: "disabled" });
    } else {
      await targetLocator.scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy(0, -90));
      await targetLocator.screenshot({ path: resolve(outputDirectory, capture.file), animations: "disabled" });
    }
    console.log(`Captured ${capture.file}`);
  }
} finally {
  await context.close();
  await browser.close();
}