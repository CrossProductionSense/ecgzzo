// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { describe, expect, it } from "vitest";
import { CHARTS_BY_PAGE } from "./constants";

describe("chart page assignments", () => {
  it("assigns each chart to one focused page", () => {
    const assignedCharts = Object.values(CHARTS_BY_PAGE).flat();
    expect(new Set(assignedCharts).size).toBe(assignedCharts.length);
  });

  it("keeps the overview chart suite intentionally small", () => {
    expect(CHARTS_BY_PAGE.overview).toEqual([]);
  });

  it("does not duplicate the separately featured term-structure figure", () => {
    expect(CHARTS_BY_PAGE.volatility).not.toContain("heatmap-term");
  });
});