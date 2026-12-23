import { useCallback, useEffect, useRef, useState } from "react";

const COMPACT_FIELDS = {
  Trade: ["eventType", "eventSymbol", "price"],
  Quote: ["eventType", "eventSymbol", "bidPrice", "askPrice"],
};

function futuresMarketStatus(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const day = parts.find((part) => part.type === "weekday")?.value;
  const hour = Number(parts.find((part) => part.type === "hour")?.value);
  const inDailyBreak = hour === 17;
  const open = (day === "Sun" && hour >= 18) || (["Mon", "Tue", "Wed", "Thu"].includes(day) && !inDailyBreak) || (day === "Fri" && hour < 17);
  return open ? "open" : "closed";
}

function decodeTradeEvents(data) {
  const events = [];
  for (let index = 0; index + 1 < data.length; index += 2) {
    const fields = COMPACT_FIELDS[data[index]];
    const values = data[index + 1];
    if (!fields || !Array.isArray(values)) continue;
    for (let offset = 0; offset + fields.length <= values.length; offset += fields.length) {
      events.push(Object.fromEntries(fields.map((field, fieldIndex) => [field, values[offset + fieldIndex]])));
    }
  }
  return events;
}

export function priceFromEvent(event) {
  const trade = Number(event.price);
  if (Number.isFinite(trade) && trade > 0) return trade;
  const bid = Number(event.bidPrice);
  const ask = Number(event.askPrice);
  if (Number.isFinite(bid) && bid > 0 && Number.isFinite(ask) && ask > 0) return (bid + ask) / 2;
  if (Number.isFinite(bid) && bid > 0) return bid;
  if (Number.isFinite(ask) && ask > 0) return ask;
  return null;
}

export function useTastytradeConnection() {
  const socketRef = useRef(null);
  const handshakeTimeoutRef = useRef(null);
  const [connection, setConnection] = useState({ status: "public", marketStatus: futuresMarketStatus(), instruments: [], prices: {}, series: {} });

  const disconnect = useCallback(() => {
    if (handshakeTimeoutRef.current !== null) window.clearTimeout(handshakeTimeoutRef.current);
    handshakeTimeoutRef.current = null;
    socketRef.current?.close();
    socketRef.current = null;
    setConnection({ status: "public", marketStatus: futuresMarketStatus(), instruments: [], prices: {}, series: {} });
  }, []);

  const connect = useCallback(async (credentials) => {
    disconnect();
    setConnection({ status: "connecting", marketStatus: futuresMarketStatus(), instruments: [], prices: {}, series: {} });
    let response;
    try {
      response = await fetch("/api/v1/live/tastytrade/session", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        cache: "no-store",
        body: JSON.stringify({ ...credentials, products: ["ES", "NQ", "MGC", "BTC"] }),
      });
    } catch (cause) {
      const error = cause instanceof Error ? cause : new Error("Connection failed");
      setConnection({ status: "error", marketStatus: futuresMarketStatus(), instruments: [], prices: {}, series: {}, error: error.message });
      throw error;
    }
    const session = await response.json().catch(() => ({}));
    if (!response.ok) {
      setConnection({ status: "error", marketStatus: futuresMarketStatus(), instruments: [], prices: {}, series: {}, error: session.error || "Connection failed" });
      throw new Error(session.error || "Connection failed");
    }

    // The quote token is captured by the socket callback, never app state or storage.
    let socket;
    try {
      socket = new WebSocket(session.dxlink_url);
    } catch (cause) {
      const error = cause instanceof Error ? cause : new Error("Live stream connection failed");
      setConnection({ status: "error", marketStatus: futuresMarketStatus(), instruments: [], prices: {}, series: {}, error: error.message });
      throw error;
    }
    socketRef.current = socket;
    handshakeTimeoutRef.current = window.setTimeout(() => {
      if (socketRef.current !== socket) return;
      setConnection((current) => current.status === "connecting"
        ? { ...current, status: "error", error: "Live stream handshake timed out" }
        : current);
      socket.close();
    }, 15_000);
    socket.onopen = () => socket.send(JSON.stringify({ type: "SETUP", channel: 0, version: "gamma-terminal/1.0", keepaliveTimeout: 60, acceptKeepaliveTimeout: 60 }));
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === "AUTH_STATE" && message.state === "UNAUTHORIZED") socket.send(JSON.stringify({ type: "AUTH", channel: 0, token: session.quote_token }));
      else if (message.type === "AUTH_STATE" && message.state === "AUTHORIZED") socket.send(JSON.stringify({ type: "CHANNEL_REQUEST", channel: 1, service: "FEED", parameters: { contract: "AUTO" } }));
      else if (message.type === "CHANNEL_OPENED") socket.send(JSON.stringify({ type: "FEED_SETUP", channel: 1, acceptAggregationPeriod: 10, acceptDataFormat: "COMPACT", acceptEventFields: COMPACT_FIELDS }));
      else if (message.type === "FEED_CONFIG") {
        if (handshakeTimeoutRef.current !== null) window.clearTimeout(handshakeTimeoutRef.current);
        handshakeTimeoutRef.current = null;
        const subscriptions = session.instruments.flatMap((item) => [
          { type: "Trade", symbol: item.streamer_symbol },
          { type: "Quote", symbol: item.streamer_symbol },
        ]);
        socket.send(JSON.stringify({ type: "FEED_SUBSCRIPTION", channel: 1, add: subscriptions }));
        setConnection((current) => ({ ...current, status: "connected", instruments: session.instruments }));
      } else if (message.type === "FEED_DATA") {
        const latest = decodeTradeEvents(message.data || []).reduce((prices, event) => {
          const price = priceFromEvent(event);
          return price === null ? prices : { ...prices, [event.eventSymbol]: price };
        }, {});
        if (Object.keys(latest).length) setConnection((current) => {
          const time = Math.floor(Date.now() / 1000);
          const series = { ...current.series };
          Object.entries(latest).forEach(([symbol, value]) => {
            const prior = series[symbol] || [];
            const next = [...prior.filter((point) => point.time !== time), { time, value }].slice(-600);
            series[symbol] = next;
          });
          return { ...current, prices: { ...current.prices, ...latest }, series };
        });
      } else if (message.type === "KEEPALIVE") socket.send(JSON.stringify({ type: "KEEPALIVE", channel: 0 }));
    };
    socket.onerror = () => setConnection((current) => ({ ...current, status: "error", error: "Live stream connection failed" }));
    socket.onclose = () => {
      if (socketRef.current !== socket) return;
      socketRef.current = null;
      if (handshakeTimeoutRef.current !== null) window.clearTimeout(handshakeTimeoutRef.current);
      handshakeTimeoutRef.current = null;
      setConnection((current) => current.status === "public" ? current : {
        ...current,
        status: "error",
        error: current.error || "Live stream closed unexpectedly",
      });
    };
  }, [disconnect]);

  useEffect(() => disconnect, [disconnect]);
  useEffect(() => {
    const updateMarketStatus = () => setConnection((current) => ({ ...current, marketStatus: futuresMarketStatus() }));
    const interval = window.setInterval(updateMarketStatus, 60_000);
    return () => window.clearInterval(interval);
  }, []);
  return { connection, connect, disconnect };
}
