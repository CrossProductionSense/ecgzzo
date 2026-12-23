// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { priceFromEvent, useTastytradeConnection } from "./useTastytradeConnection";

afterEach(() => vi.unstubAllGlobals());

describe("priceFromEvent", () => {
  it("prefers the trade price when present", () => {
    expect(priceFromEvent({ price: 5025.25, bidPrice: 5025, askPrice: 5025.5 })).toBe(5025.25);
  });

  it("uses the quote midpoint when Globex only sends bid and ask updates", () => {
    expect(priceFromEvent({ bidPrice: 5025, askPrice: 5026 })).toBe(5025.5);
  });

  it("falls back to a one-sided quote without fabricating zero prices", () => {
    expect(priceFromEvent({ bidPrice: 0, askPrice: 5026 })).toBe(5026);
    expect(priceFromEvent({ bidPrice: 0, askPrice: 0 })).toBeNull();
  });
});

describe("useTastytradeConnection", () => {
  it("leaves a rejected session request retryable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network unavailable")));
    const { result, unmount } = renderHook(() => useTastytradeConnection());

    await act(async () => {
      await expect(result.current.connect({})).rejects.toThrow("Network unavailable");
    });

    expect(result.current.connection.status).toBe("error");
    expect(result.current.connection.error).toBe("Network unavailable");
    unmount();
  });

  it("surfaces an unexpected WebSocket close as a retryable error", async () => {
    let socket;
    class MockWebSocket {
      constructor() { socket = this; }
      send() {}
      close() {}
    }
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ quote_token: "quote", dxlink_url: "wss://example.test", instruments: [] }),
    }));
    vi.stubGlobal("WebSocket", MockWebSocket);
    const { result, unmount } = renderHook(() => useTastytradeConnection());

    await act(async () => result.current.connect({}));
    await act(async () => socket.onclose());

    expect(result.current.connection.status).toBe("error");
    expect(result.current.connection.error).toBe("Live stream closed unexpectedly");
    unmount();
  });
});
