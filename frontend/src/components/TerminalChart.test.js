// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { describe, expect, it } from "vitest";
import { cleanPrices, levelsNearSpot, stackLevelLabels } from "./TerminalChart";

describe("cleanPrices", () => {
  it("keeps the latest real OHLC row for a duplicate timestamp", () => {
    const rows = [
      { timestamp: "2026-09-19T10:00:00Z", open: 100, high: 102, low: 99, close: 101 },
      { timestamp: "2026-09-19T10:00:00Z", open: 101, high: 103, low: 100, close: 102 },
      { timestamp: "2026-09-19T10:05:00Z", open: 102, high: 104, low: 101, close: 103 },
    ];

    expect(cleanPrices(rows)).toEqual([
      { time: 1789812000, open: 101, high: 103, low: 100, close: 102 },
      { time: 1789812300, open: 102, high: 104, low: 101, close: 103 },
    ]);
  });
});

describe("stackLevelLabels", () => {
  it("keeps nearby level labels readable without moving their price lines", () => {
    const levels = [
      { id: "call", y: 100 },
      { id: "spot", y: 103 },
      { id: "flip", y: 108 },
    ];
    const stacked = stackLevelLabels(levels, (level) => level.y, 12, 200, 18);

    expect(stacked.map(({ lineY, labelY }) => [lineY, labelY])).toEqual([
      [100, 100],
      [103, 118],
      [108, 136],
    ]);
  });
});

describe("levelsNearSpot", () => {
  it("excludes levels belonging to a different price scale", () => {
    const levels = [{ price: 7757 }, { price: 7800 }, { price: 769 }];
    expect(levelsNearSpot(levels, 7765).map((level) => level.price)).toEqual([7757, 7800]);
    expect(levelsNearSpot(levels, 769).map((level) => level.price)).toEqual([769]);
  });
});
