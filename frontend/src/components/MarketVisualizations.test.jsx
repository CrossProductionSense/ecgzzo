// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ConditionalScenarioMap,
  GexProfileChart,
  IvSmileChart,
  OpenInterestProfileChart,
  OptionsFlowTimeline,
} from "./MarketVisualizations";

describe("market visualizations", () => {
  it("plots call, put and net GEX from verified strike rows", () => {
    render(<GexProfileChart spot={100} rows={[{ strike: 100, call_gex: 80, put_gex: -45, net_gex: 35 }]} />);

    expect(screen.getByRole("img", { name: "Call, put and net gamma exposure by strike" })).toBeTruthy();
    expect(screen.getByText("Dealer gamma by strike")).toBeTruthy();
  });

  it("shows open interest as call and put distributions around a shared strike axis", () => {
    render(<OpenInterestProfileChart spot={100} rows={[{ strike: 100, call_open_interest: 120, put_open_interest: 240 }]} />);

    expect(screen.getByRole("img", { name: "Call and put open interest by strike" })).toBeTruthy();
    expect(document.querySelector('[data-chart-id="open-interest-profile"] title')?.textContent).toContain("Put OI 100: 240");
  });

  it("plots IV only when the chain contains positive observed values", () => {
    render(<IvSmileChart spot={100} rows={[{ strike: 100, call: { iv: 0.2 }, put: { iv: 0.25 } }, { strike: 101, call: { iv: 0 }, put: { iv: null } }]} />);

    expect(screen.getByRole("img", { name: "Call and put implied volatility by strike" })).toBeTruthy();
    expect(document.querySelectorAll('[data-chart-id="implied-volatility-smile"] circle')).toHaveLength(2);
    expect(document.querySelector('[data-chart-id="implied-volatility-smile"] title')?.textContent).not.toContain("101");
  });

  it("does not fabricate an options flow line when the session has no events", () => {
    render(<OptionsFlowTimeline bubbles={[]} />);

    expect(screen.getByText("No timestamped options-flow events are available for this source and session.")).toBeTruthy();
    expect(document.querySelector('[data-chart-id="options-flow-timeline"] .native-chart-canvas svg')).toBeNull();
  });

  it("groups observed call and put events into timestamped flow bars", () => {
    render(<OptionsFlowTimeline bubbles={[
      { timestamp: "2026-10-02T14:00:00Z", option_type: "CALL", premium: 1200, event_count: 2 },
      { timestamp: "2026-10-02T14:03:00Z", option_type: "PUT", premium: 800, event_count: 1 },
    ]} />);

    expect(screen.getByRole("img", { name: "Five-minute call and put premium bars" })).toBeTruthy();
    expect(document.querySelectorAll('[data-chart-id="options-flow-timeline"] .native-chart-canvas rect')).toHaveLength(2);
  });

  it("shows scenario triggers and observed invalidation without probability claims", () => {
    render(<ConditionalScenarioMap spot={100} scenarios={[{
      id: "hold",
      title: "Hold above gamma",
      direction: "RANGE",
      trigger: "Sustained trade above 100",
      invalidation: "Trade below 99",
      key_level: { type: "HIGH_GAMMA", price: 100 },
    }]} />);

    expect(screen.getByRole("img", { name: "Spot and observed conditional scenario levels" })).toBeTruthy();
    expect(screen.getByText("Observed levels and engine conditions; no probability or forecast is implied.")).toBeTruthy();
    expect(screen.getByText("Trade below 99", { exact: false })).toBeTruthy();
  });
});