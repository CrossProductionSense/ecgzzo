// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { useMemo } from "react";
import { Activity, BarChart3, GitBranch, Layers3, Waves } from "lucide-react";
import { formatCompact, formatMoney, formatPrice } from "../lib/format";
import { localizeScenarioText } from "../lib/scenarioText";

const WIDTH = 900;
const PLOT_LEFT = 58;
const PLOT_RIGHT = 884;
const CALL = "#58b6c4";
const PUT = "#d98795";
const NET = "#d8b65a";
const GRID = "#21303a";
const TEXT = "#8e9da7";

function number(value) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function closestRows(rows = [], spot, limit = 19) {
  const valid = rows.filter((row) => number(row.strike) !== null);
  if (number(spot) === null) return valid.slice(0, limit);
  return [...valid]
    .sort((left, right) => Math.abs(left.strike - spot) - Math.abs(right.strike - spot))
    .slice(0, limit)
    .sort((left, right) => left.strike - right.strike);
}

function Shell({ id, title, subtitle, icon: Icon, children, empty }) {
  return <section className="surface-pro native-chart" data-chart-id={id}>
    <header className="native-chart-heading"><div><span className="eyebrow">{subtitle}</span><h3>{title}</h3></div><Icon size={15} aria-hidden="true" /></header>
    {children || <div className="native-chart-empty">{empty}</div>}
  </section>;
}

function Legend({ items }) {
  return <div className="native-chart-legend">{items.map(([label, color]) => <span key={label}><i style={{ background: color }} />{label}</span>)}</div>;
}

function AxisLabel({ x, y, children, anchor = "middle" }) {
  return <text x={x} y={y} fill={TEXT} fontSize="11" textAnchor={anchor} fontFamily="JetBrains Mono, monospace">{children}</text>;
}

export function GexProfileChart({ rows = [], spot, t }) {
  const translate = t || ((key, fallback) => fallback);
  const points = closestRows(rows, number(spot), 21).map((row) => ({
    strike: number(row.strike),
    call: number(row.call_gex) ?? 0,
    put: number(row.put_gex) ?? 0,
    net: number(row.net_gex) ?? 0,
  }));
  if (!points.length) return <Shell id="gex-strike-profile" title={translate("native.gexTitle", "Dealer gamma by strike")} subtitle={translate("native.gexEyebrow", "GEX PROFILE")} icon={BarChart3} empty={translate("native.noGex", "No verified strike exposure is available for this snapshot.")} />;
  const max = Math.max(...points.flatMap((point) => [Math.abs(point.call), Math.abs(point.put), Math.abs(point.net)]), 1);
  const baseline = 128;
  const barScale = 78 / max;
  const pointX = (index) => PLOT_LEFT + (index + 0.5) * (PLOT_RIGHT - PLOT_LEFT) / points.length;
  const netPath = points.map((point, index) => `${index ? "L" : "M"}${pointX(index)},${baseline - point.net * barScale}`).join(" ");
  return <Shell id="gex-strike-profile" title={translate("native.gexTitle", "Dealer gamma by strike")} subtitle={translate("native.gexEyebrow", "GEX PROFILE")} icon={BarChart3}>
    <Legend items={[[translate("common.calls", "Calls"), CALL], [translate("common.puts", "Puts"), PUT], [translate("native.net", "Net GEX"), NET]]} />
    <div className="native-chart-canvas"><svg viewBox={`0 0 ${WIDTH} 246`} preserveAspectRatio="none" role="img" aria-label={translate("native.gexAria", "Call, put and net gamma exposure by strike")}>
      {[48, baseline, 208].map((y) => <line key={y} x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={y} y2={y} stroke={GRID} />)}
      <AxisLabel x={PLOT_LEFT - 7} y={44} anchor="end">{formatMoney(max)}</AxisLabel>
      <AxisLabel x={PLOT_LEFT - 7} y={222} anchor="end">{formatMoney(-max)}</AxisLabel>
      {points.map((point, index) => {
        const center = pointX(index);
        const barWidth = Math.max(4, Math.min(12, (PLOT_RIGHT - PLOT_LEFT) / points.length * 0.28));
        const callHeight = Math.abs(point.call) * barScale;
        const putHeight = Math.abs(point.put) * barScale;
        return <g key={point.strike}>
          <rect x={center - barWidth - 1} y={point.call >= 0 ? baseline - callHeight : baseline} width={barWidth} height={Math.max(1, callHeight)} fill={CALL} opacity="0.8"><title>{`Call GEX ${formatPrice(point.strike)}: ${formatMoney(point.call)}`}</title></rect>
          <rect x={center + 1} y={point.put >= 0 ? baseline - putHeight : baseline} width={barWidth} height={Math.max(1, putHeight)} fill={PUT} opacity="0.8"><title>{`Put GEX ${formatPrice(point.strike)}: ${formatMoney(point.put)}`}</title></rect>
          {(index % Math.max(1, Math.ceil(points.length / 9)) === 0 || point.strike === number(spot)) && <AxisLabel x={center} y={230}>{formatPrice(point.strike)}</AxisLabel>}
        </g>;
      })}
      <path d={netPath} fill="none" stroke={NET} strokeWidth="2" />
      {points.map((point, index) => <circle key={`net-${point.strike}`} cx={pointX(index)} cy={baseline - point.net * barScale} r="2.5" fill={NET}><title>{`Net GEX ${formatPrice(point.strike)}: ${formatMoney(point.net)}`}</title></circle>)}
      {number(spot) !== null && <AxisLabel x={PLOT_LEFT} y={18} anchor="start">{translate("native.spot", "SPOT")} {formatPrice(spot)}</AxisLabel>}
    </svg></div>
  </Shell>;
}

export function OpenInterestProfileChart({ rows = [], spot, t }) {
  const translate = t || ((key, fallback) => fallback);
  const points = closestRows(rows, number(spot), 15).map((row) => ({
    strike: number(row.strike),
    call: Math.max(0, number(row.call?.open_interest ?? row.call_open_interest) ?? 0),
    put: Math.max(0, number(row.put?.open_interest ?? row.put_open_interest) ?? 0),
  }));
  if (!points.length) return <Shell id="open-interest-profile" title={translate("native.oiTitle", "Open interest by strike")} subtitle={translate("native.oiEyebrow", "POSITION DISTRIBUTION")} icon={Layers3} empty={translate("native.noChain", "The current options chain has no usable open-interest rows.")} />;
  const max = Math.max(...points.flatMap((point) => [point.call, point.put]), 1);
  const rowHeight = 15;
  const plotTop = 15;
  const center = 470;
  const halfWidth = 328;
  const barHeight = 8;
  const scale = halfWidth / max;
  return <Shell id="open-interest-profile" title={translate("native.oiTitle", "Open interest by strike")} subtitle={translate("native.oiEyebrow", "POSITION DISTRIBUTION")} icon={Layers3}>
    <Legend items={[[translate("common.puts", "Puts"), PUT], [translate("common.calls", "Calls"), CALL]]} />
    <div className="native-chart-scale">{translate("native.maxPerSide", "Max per side")}: {formatCompact(max)} {translate("native.contracts", "contracts")}</div>
    <div className="native-chart-canvas native-chart-canvas--dense"><svg viewBox={`0 0 ${WIDTH} ${plotTop * 2 + points.length * rowHeight}`} role="img" aria-label={translate("native.oiAria", "Call and put open interest by strike")}>
      <line x1={center} x2={center} y1="8" y2={plotTop * 2 + points.length * rowHeight - 4} stroke={GRID} />
      {points.map((point, index) => {
        const y = plotTop + index * rowHeight;
        return <g key={point.strike}>
          <AxisLabel x={84} y={y + 8} anchor="end">{formatPrice(point.strike)}</AxisLabel>
          <rect x={center - point.put * scale} y={y} width={point.put * scale} height={barHeight} fill={PUT} opacity="0.82"><title>{`Put OI ${formatPrice(point.strike)}: ${formatCompact(point.put)}`}</title></rect>
          <rect x={center} y={y} width={point.call * scale} height={barHeight} fill={CALL} opacity="0.82"><title>{`Call OI ${formatPrice(point.strike)}: ${formatCompact(point.call)}`}</title></rect>
        </g>;
      })}
    </svg></div>
  </Shell>;
}

export function IvSmileChart({ rows = [], spot, t }) {
  const translate = t || ((key, fallback) => fallback);
  const points = closestRows(rows, number(spot), 31).map((row) => ({
    strike: number(row.strike),
    call: number(row.call?.iv) > 0 ? number(row.call.iv) : null,
    put: number(row.put?.iv) > 0 ? number(row.put.iv) : null,
  })).filter((row) => row.call !== null || row.put !== null);
  if (!points.length) return <Shell id="implied-volatility-smile" title={translate("native.ivTitle", "Implied volatility skew")} subtitle={translate("native.ivEyebrow", "VOLATILITY STRUCTURE")} icon={Activity} empty={translate("native.noIv", "No implied volatility values are present in the current options chain.")} />;
  const values = points.flatMap((point) => [point.call, point.put]).filter((value) => value !== null);
  const minIv = Math.min(...values);
  const maxIv = Math.max(...values);
  const range = Math.max(maxIv - minIv, 0.01);
  const x = (index) => PLOT_LEFT + index * (PLOT_RIGHT - PLOT_LEFT) / Math.max(points.length - 1, 1);
  const y = (value) => 202 - ((value - minIv) / range) * 160;
  const makePath = (key) => points.map((point, index) => point[key] === null ? null : `${index ? "L" : "M"}${x(index)},${y(point[key])}`).filter(Boolean).join(" ");
  return <Shell id="implied-volatility-smile" title={translate("native.ivTitle", "Implied volatility skew")} subtitle={translate("native.ivEyebrow", "VOLATILITY STRUCTURE")} icon={Activity}>
    <Legend items={[[translate("common.calls", "Calls"), CALL], [translate("common.puts", "Puts"), PUT]]} />
    <div className="native-chart-canvas"><svg viewBox={`0 0 ${WIDTH} 246`} preserveAspectRatio="none" role="img" aria-label={translate("native.ivAria", "Call and put implied volatility by strike")}>
      {[42, 122, 202].map((lineY) => <line key={lineY} x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={lineY} y2={lineY} stroke={GRID} />)}
      {points.length > 1 && <><path d={makePath("call")} fill="none" stroke={CALL} strokeWidth="2.5" /><path d={makePath("put")} fill="none" stroke={PUT} strokeWidth="2.5" /></>}
      {points.map((point, index) => <g key={point.strike}>
        {point.call !== null && <circle cx={x(index)} cy={y(point.call)} r="3" fill={CALL}><title>{`Call IV ${formatPrice(point.strike)}: ${(point.call * 100).toFixed(1)}%`}</title></circle>}
        {point.put !== null && <circle cx={x(index)} cy={y(point.put)} r="3" fill={PUT}><title>{`Put IV ${formatPrice(point.strike)}: ${(point.put * 100).toFixed(1)}%`}</title></circle>}
        {(index % Math.max(1, Math.ceil(points.length / 9)) === 0 || point.strike === number(spot)) && <AxisLabel x={x(index)} y={230}>{formatPrice(point.strike)}</AxisLabel>}
      </g>)}
      <AxisLabel x={PLOT_LEFT} y={18} anchor="start">{`${(minIv * 100).toFixed(0)}% - ${(maxIv * 100).toFixed(0)}%`}</AxisLabel>
    </svg></div>
  </Shell>;
}

export function OptionsFlowTimeline({ bubbles = [], t }) {
  const translate = t || ((key, fallback) => fallback);
  const buckets = useMemo(() => {
    const grouped = new Map();
    bubbles.forEach((bubble) => {
      const timestamp = Date.parse(bubble.timestamp);
      const premium = number(bubble.premium);
      if (!Number.isFinite(timestamp) || premium === null) return;
      const time = Math.floor(timestamp / 300_000) * 300_000;
      const current = grouped.get(time) || { time, calls: 0, puts: 0, events: 0 };
      if (String(bubble.option_type).toUpperCase() === "CALL") current.calls += premium;
      else if (String(bubble.option_type).toUpperCase() === "PUT") current.puts += premium;
      else return;
      current.events += Number(bubble.event_count) || 1;
      grouped.set(time, current);
    });
    return [...grouped.values()].sort((left, right) => left.time - right.time).slice(-36);
  }, [bubbles]);
  if (!buckets.length) return <Shell id="options-flow-timeline" title={translate("native.flowTitle", "Options premium by time")} subtitle={translate("native.flowEyebrow", "SIGNED FLOW")} icon={Waves} empty={translate("native.noFlow", "No timestamped options-flow events are available for this source and session.")} />;
  const max = Math.max(...buckets.flatMap((bucket) => [bucket.calls, bucket.puts]), 1);
  const baseline = 148;
  const scale = 104 / max;
  const slot = (PLOT_RIGHT - PLOT_LEFT) / buckets.length;
  return <Shell id="options-flow-timeline" title={translate("native.flowTitle", "Options premium by time")} subtitle={translate("native.flowEyebrow", "SIGNED FLOW")} icon={Waves}>
    <Legend items={[[translate("common.calls", "Calls"), CALL], [translate("common.puts", "Puts"), PUT]]} />
    <div className="native-chart-scale">{translate("native.maxBucket", "Peak 5-minute premium")}: {formatMoney(max)}</div>
    <div className="native-chart-canvas"><svg viewBox={`0 0 ${WIDTH} 246`} preserveAspectRatio="none" role="img" aria-label={translate("native.flowAria", "Five-minute call and put premium bars")}>
      {[44, baseline, 220].map((lineY) => <line key={lineY} x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={lineY} y2={lineY} stroke={GRID} />)}
      {buckets.map((bucket, index) => {
        const center = PLOT_LEFT + slot * (index + 0.5);
        const barWidth = Math.max(3, Math.min(12, slot * 0.34));
        const callHeight = bucket.calls * scale;
        const putHeight = bucket.puts * scale;
        return <g key={bucket.time}>
          <rect x={center - barWidth - 1} y={baseline - callHeight} width={barWidth} height={callHeight} fill={CALL}><title>{`${new Date(bucket.time).toLocaleTimeString()}: Call premium ${formatMoney(bucket.calls)}, ${bucket.events} events`}</title></rect>
          <rect x={center + 1} y={baseline} width={barWidth} height={putHeight} fill={PUT}><title>{`${new Date(bucket.time).toLocaleTimeString()}: Put premium ${formatMoney(bucket.puts)}, ${bucket.events} events`}</title></rect>
          {index % Math.max(1, Math.ceil(buckets.length / 8)) === 0 && <AxisLabel x={center} y={238}>{new Date(bucket.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</AxisLabel>}
        </g>;
      })}
    </svg></div>
  </Shell>;
}

export function ConditionalScenarioMap({ scenarios = [], spot, t }) {
  const translate = t || ((key, fallback) => fallback);
  const current = number(spot);
  const levels = scenarios.flatMap((scenario) => [scenario.key_level, ...(scenario.next_levels || [])])
    .filter((level) => number(level?.price) !== null && current !== null && Math.abs(level.price - current) / current <= 0.08)
    .reduce((unique, level) => unique.some((entry) => entry.price === level.price && entry.type === level.type) ? unique : [...unique, { ...level, price: number(level.price) }], [])
    .sort((left, right) => left.price - right.price);
  if (!current || !levels.length) return <Shell id="conditional-price-scenarios" title={translate("native.scenarioTitle", "Conditional price map")} subtitle={translate("native.scenarioEyebrow", "SCENARIO LEVELS")} icon={GitBranch} empty={translate("native.noScenarios", "No nearby scenario levels are available; no price path is inferred.")} />;
  const low = Math.min(current, ...levels.map((level) => level.price));
  const high = Math.max(current, ...levels.map((level) => level.price));
  const pad = Math.max((high - low) * 0.12, current * 0.002);
  const min = low - pad;
  const max = high + pad;
  const x = (price) => PLOT_LEFT + ((price - min) / (max - min)) * (PLOT_RIGHT - PLOT_LEFT);
  const scenariosToShow = scenarios.slice(0, 4);
  return <Shell id="conditional-price-scenarios" title={translate("native.scenarioTitle", "Conditional price map")} subtitle={translate("native.scenarioEyebrow", "SCENARIO LEVELS")} icon={GitBranch}>
    <div className="native-scenario-caption">{translate("native.scenarioNote", "Observed levels and engine conditions; no probability or forecast is implied.")}</div>
    <div className="native-chart-canvas"><svg viewBox={`0 0 ${WIDTH} 142`} preserveAspectRatio="none" role="img" aria-label={translate("native.scenarioAria", "Spot and observed conditional scenario levels")}>
      <line x1={PLOT_LEFT} x2={PLOT_RIGHT} y1="78" y2="78" stroke={GRID} strokeWidth="2" />
      <line x1={x(current)} x2={x(current)} y1="28" y2="108" stroke={NET} strokeDasharray="4 4" />
      <AxisLabel x={x(current)} y={20}>{`${translate("native.spot", "SPOT")} ${formatPrice(current)}`}</AxisLabel>
      {levels.map((level, index) => <g key={`${level.type}-${level.price}`}>
        <circle cx={x(level.price)} cy="78" r="7" fill={String(level.type).includes("PUT") ? PUT : String(level.type).includes("CALL") ? CALL : NET}><title>{`${level.type}: ${formatPrice(level.price)}`}</title></circle>
        <line x1={x(level.price)} x2={x(level.price)} y1="68" y2="88" stroke={TEXT} />
        <AxisLabel x={x(level.price)} y={index % 2 === 0 ? 112 : 132}>{formatPrice(level.price)}</AxisLabel>
      </g>)}
    </svg></div>
    <div className="native-scenario-list">{scenariosToShow.map((scenario) => <article key={scenario.id}><span>{translateLabelDirection(scenario.direction, translate)}</span><strong>{localizeScenarioText(scenario.title, translate)}</strong><small>{localizeScenarioText(scenario.trigger, translate)} · {translate("native.invalidation", "Invalidation")}: {localizeScenarioText(scenario.invalidation || "--", translate)}</small></article>)}</div>
  </Shell>;
}

function translateLabelDirection(direction, t) {
  const key = `value.${String(direction || "conditional").toLowerCase()}`;
  return t(key, direction || t("value.conditional", "CONDITIONAL"));
}