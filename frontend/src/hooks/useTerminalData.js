// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { useQuery } from "@tanstack/react-query";
import { alignMarketSpot, fetchChartSuite, fetchCoreSnapshot, fetchDetailSnapshot, fetchExpiryExposureMap, fetchJson, fetchPriceHistory, fetchSecondOrderExposure } from "../lib/api";

export function useTerminalData({ symbol, bucket, overlayFilters, chartNames = [], language = "en", includePriceHistory = false, includeExpiryMap = false, enabled = true }) {
  const symbolsQuery = useQuery({
    queryKey: ["symbols"],
    queryFn: ({ signal }) => fetchJson("/api/v1/symbols", { signal }),
    staleTime: 60_000,
    refetchInterval: 60_000,
  });

  const symbols = Array.isArray(symbolsQuery.data) ? symbolsQuery.data : [];
  // A broker-only symbol (for example ES) must never leak into public CBOE mode.
  // Prefer SPY because it is the most broadly supported delayed fallback.
  const publicFallbackSymbol = symbols.includes("SPY") ? "SPY" : symbols[0];
  const activeSymbol = symbols.includes(symbol) || !symbols.length ? symbol : publicFallbackSymbol;
  const coreQuery = useQuery({
    queryKey: [
      "terminal-snapshot",
      activeSymbol,
      bucket,
      language,
      overlayFilters.flowType,
      overlayFilters.flowSide,
      overlayFilters.flowExpiration,
      overlayFilters.minPremium,
      overlayFilters.minVolume,
      overlayFilters.window,
      overlayFilters.timeframe,
    ],
    queryFn: ({ signal }) => fetchCoreSnapshot({ symbol: activeSymbol, bucket, overlayFilters, language, signal }),
    enabled: enabled && Boolean(activeSymbol),
    staleTime: 2_000,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
    retry: 2,
  });

  const detailQuery = useQuery({
    queryKey: ["terminal-details", activeSymbol, bucket, language],
    queryFn: ({ signal }) => fetchDetailSnapshot({ symbol: activeSymbol, bucket, language, signal }),
    enabled: enabled && Boolean(activeSymbol) && coreQuery.status === "success",
    staleTime: 8_000,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    retry: 1,
  });

  const chartsQuery = useQuery({
    queryKey: [
      "terminal-charts",
      activeSymbol,
      bucket,
      overlayFilters.window,
      overlayFilters.metric,
      overlayFilters.series,
      overlayFilters.profileExpiry,
      overlayFilters.profileSide,
      overlayFilters.profileMode,
      language,
      chartNames,
    ],
    queryFn: ({ signal }) => fetchChartSuite({
      symbol: activeSymbol,
      bucket,
      chartNames,
      window: overlayFilters.window,
      metric: overlayFilters.metric,
      series: overlayFilters.series,
      profileExpiry: overlayFilters.profileExpiry,
      profileSide: overlayFilters.profileSide,
      profileMode: overlayFilters.profileMode,
      language,
      signal,
    }),
    enabled: enabled && Boolean(activeSymbol) && chartNames.length > 0 && coreQuery.status === "success",
    staleTime: 10_000,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    retry: 1,
  });

  const priceQuery = useQuery({
    queryKey: ["terminal-price-history", activeSymbol, overlayFilters.historyDays, overlayFilters.interval],
    queryFn: ({ signal }) => fetchPriceHistory({ symbol: activeSymbol, days: overlayFilters.historyDays, interval: overlayFilters.interval, signal }),
    enabled: enabled && Boolean(activeSymbol) && includePriceHistory,
    staleTime: 5_000,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
    retry: 1,
  });

  const expiryMapQuery = useQuery({
    queryKey: ["terminal-expiry-map", activeSymbol, overlayFilters.expiryMapMetric, overlayFilters.expiryMapExpiries, overlayFilters.expiryMapStrikes],
    queryFn: ({ signal }) => fetchExpiryExposureMap({
      symbol: activeSymbol,
      metric: overlayFilters.expiryMapMetric,
      expiries: overlayFilters.expiryMapExpiries,
      strikes: overlayFilters.expiryMapStrikes,
      signal,
    }),
    enabled: enabled && Boolean(activeSymbol) && includeExpiryMap && coreQuery.status === "success",
    staleTime: 10_000,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    retry: 1,
  });

  const secondOrderQuery = useQuery({
    queryKey: ["terminal-second-order", activeSymbol, overlayFilters.window],
    queryFn: ({ signal }) => fetchSecondOrderExposure({ symbol: activeSymbol, window: overlayFilters.window, signal }),
    enabled: enabled && Boolean(activeSymbol) && coreQuery.status === "success",
    staleTime: 10_000,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    retry: 1,
  });

  const data = alignMarketSpot({ ...(coreQuery.data || {}), ...(detailQuery.data || {}), charts: chartsQuery.data?.charts || {} }, activeSymbol);
  return {
    symbols,
    activeSymbol,
    ...data,
    overlay: data.overlay,
    status: enabled ? coreQuery.status : "success",
    priceHistory: priceQuery.data,
    priceHistoryStatus: priceQuery.status,
    expiryMap: expiryMapQuery.data,
    expiryMapStatus: expiryMapQuery.status,
    secondOrder: secondOrderQuery.data,
    secondOrderStatus: secondOrderQuery.status,
    isFetching: coreQuery.isFetching || detailQuery.isFetching || chartsQuery.isFetching || priceQuery.isFetching || expiryMapQuery.isFetching || secondOrderQuery.isFetching,
    isStale: coreQuery.isStale || detailQuery.isStale,
    error: enabled ? coreQuery.error : null,
    chartsStatus: chartsQuery.status,
    chartErrors: chartsQuery.data?.errors || {},
    refresh: () => enabled ? Promise.all([coreQuery.refetch(), detailQuery.refetch(), chartsQuery.refetch(), priceQuery.refetch(), expiryMapQuery.refetch(), secondOrderQuery.refetch()]) : Promise.resolve(),
  };
}
