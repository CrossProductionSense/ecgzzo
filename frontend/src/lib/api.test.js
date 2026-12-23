// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { describe, expect, it } from "vitest";
import { alignMarketSpot, apiPath, bucketParam, fetchChartSuite, normalizeOverlay } from "./api";

describe("terminal API contracts", () => {
  it("builds encoded deep API paths", () => {
    expect(apiPath("SPX RT", "/market/state", { bucket: "Tout", empty: "" })).toBe("/api/v1/SPX%20RT/market/state?bucket=Tout");
  });

  it("maps UI expiration values to the Python contract", () => {
    expect(bucketParam("ALL")).toBe("Tout");
    expect(bucketParam("WEEKLY")).toBe("Semaine");
    expect(bucketParam("MONTHLY")).toBe("Mois");
    expect(bucketParam("0DTE")).toBe("0DTE");
  });

  it("normalizes missing overlay collections without fabricating values", () => {
    const result = normalizeOverlay({ current_price: null, gex_levels: undefined, flow_bubbles: null });
    expect(result.currentPrice).toBeNull();
    expect(result.levels).toEqual([]);
    expect(result.bubbles).toEqual([]);
    expect(result.priceSeries).toEqual([]);
  });

  it("uses one same-symbol map spot for both analytics and the main price overlay", () => {
    const aligned = alignMarketSpot({
      map: { symbol: "ES", spot: 7767.88 },
      overlay: { symbol: "ES", current_price: 7775, price_series: [], gex_levels: [], flow_bubbles: [] },
    }, "ES");

    expect(aligned.map.spot).toBe(7767.88);
    expect(aligned.overlay.currentPrice).toBe(7767.88);
  });

  it("does not align a map spot from a different symbol", () => {
    const aligned = alignMarketSpot({
      map: { symbol: "SPY", spot: 769 },
      overlay: { symbol: "ES", current_price: 7775, price_series: [], gex_levels: [], flow_bubbles: [] },
    }, "ES");

    expect(aligned.map.spot).toBe(7775);
    expect(aligned.overlay.currentPrice).toBe(7775);
  });

  it("uses the backend chart-suite profile expiry contract", async () => {
    const originalFetch = globalThis.fetch;
    let requested = "";
    globalThis.fetch = async (path) => {
      requested = String(path);
      return { ok: true, json: async () => ({ charts: {} }) };
    };
    try {
      await fetchChartSuite({
        symbol: "SPX",
        bucket: "ALL",
        chartNames: ["profile"],
        window: "0.03",
        metric: "gex",
        series: ["calls", "net"],
        profileExpiry: "0DTE",
        profileSide: "CALLS",
        profileMode: "NET",
      });
    } finally {
      globalThis.fetch = originalFetch;
    }
    expect(requested).toContain("profile_expiry=0DTE");
    expect(requested).not.toContain("profile_exp=");
  });
});
