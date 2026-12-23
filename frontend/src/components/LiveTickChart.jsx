import { useEffect, useMemo, useRef } from "react";
import { LineSeries, createChart } from "lightweight-charts";
import { CHART_COLORS } from "../app/constants";

export default function LiveTickChart({ points, product, marketStatus }) {
  const hostRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const hasFittedContentRef = useRef(false);
  const normalized = useMemo(() => {
    const values = new Map();
    points.forEach((point) => {
      if (Number.isFinite(Number(point?.value)) && Number.isFinite(Number(point?.time))) values.set(point.time, { time: point.time, value: Number(point.value) });
    });
    return [...values.values()].sort((left, right) => left.time - right.time);
  }, [points]);

  useEffect(() => {
    if (!hostRef.current) return undefined;
    const host = hostRef.current;
    const chart = createChart(host, {
      width: host.clientWidth,
      height: 300,
      layout: { background: { color: "transparent" }, textColor: CHART_COLORS.muted, fontFamily: "JetBrains Mono, monospace", fontSize: 10 },
      grid: { vertLines: { color: CHART_COLORS.grid }, horzLines: { color: CHART_COLORS.grid } },
      rightPriceScale: { borderColor: CHART_COLORS.border },
      timeScale: { borderColor: CHART_COLORS.border, timeVisible: true, secondsVisible: true },
    });
    const series = chart.addSeries(LineSeries, { color: CHART_COLORS.call, lineWidth: 2, crosshairMarkerRadius: 3 });
    chartRef.current = chart;
    seriesRef.current = series;
    hasFittedContentRef.current = false;
    const observer = new ResizeObserver(() => chart.applyOptions({ width: host.clientWidth }));
    observer.observe(host);
    return () => {
      observer.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      hasFittedContentRef.current = false;
    };
  }, [product]);

  useEffect(() => {
    if (!seriesRef.current) return;
    seriesRef.current.setData(normalized);
    if (normalized.length > 1 && !hasFittedContentRef.current) {
      chartRef.current.timeScale().fitContent();
      hasFittedContentRef.current = true;
    }
  }, [normalized]);

  const emptyLabel = marketStatus === "closed" ? "Market closed. The last quote is valid; the chart resumes with the next update." : "Waiting for price updates to draw the live series.";
  return <section className="surface-pro live-tick-chart" data-chart-id="live-futures-price-chart"><div className="panel-heading-pro"><div><span className="eyebrow">LIVE PRICE</span><h3>{product} 1-second price series</h3></div><span>{normalized.length} points</span></div><div className="live-tick-host" ref={hostRef}>{normalized.length < 2 && <div className="live-tick-empty">{emptyLabel}</div>}</div></section>;
}
