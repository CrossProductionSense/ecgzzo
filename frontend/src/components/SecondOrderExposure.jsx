// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { Activity } from "lucide-react";
import { formatMoney, formatPrice } from "../lib/format";

const METRICS = [
  ["vanna", "Vanna exposure", "USD delta per 1 IV point"],
  ["charm", "Charm exposure", "USD delta per day"],
];

function cleanRows(data) {
  return (data?.rows || []).map((row) => ({ strike: Number(row.strike), vanna: Number(row.vanna), charm: Number(row.charm) }))
    .filter((row) => Number.isFinite(row.strike));
}

export default function SecondOrderExposure({ data, t }) {
  const translate = t || ((key, fallback) => fallback);
  const rows = cleanRows(data);
  const spot = Number(data?.spot);
  const nearestStrike = Number.isFinite(spot) && rows.length
    ? rows.reduce((nearest, row) => Math.abs(row.strike - spot) < Math.abs(nearest - spot) ? row.strike : nearest, rows[0].strike)
    : null;
  return <section className="surface-pro second-order" data-chart-id="vanna-charm-exposure">
    <header className="second-order-heading"><div><span className="eyebrow">{translate("view.secondOrder", "SECOND-ORDER GREEKS")}</span><h3>{translate("view.vannaCharm", "Vanna & Charm by strike")}</h3><p>{translate("view.vannaCharmNote", "Both profiles use the same native chain, spot and contract multiplier as GEX.")}</p></div><Activity size={16} aria-hidden="true" /></header>
    {rows.length ? <div className="second-order-grid">{METRICS.map(([key, label, unit]) => {
      const max = Math.max(...rows.map((row) => Math.abs(row[key])).filter(Number.isFinite), 1);
      const total = Number(data?.totals?.[key]);
      return <section className="second-order-panel" key={key} aria-label={`${label} by strike`}><header><div><strong>{label}</strong><small>{unit}</small></div><b>{Number.isFinite(total) ? formatMoney(total) : "--"}</b></header><div className="second-order-axis" aria-hidden="true"><span>-</span><i /><span>+</span></div><div className="second-order-rows" role="list">{rows.map((row) => {
        const value = row[key]; const valid = Number.isFinite(value); const width = valid ? `${Math.max(1, (Math.abs(value) / max) * 50)}%` : "0%"; const atSpot = row.strike === nearestStrike;
        return <div className={`second-order-row ${atSpot ? "is-spot" : ""}`} role="listitem" key={`${key}-${row.strike}`} title={`${label}, ${formatPrice(row.strike)}: ${valid ? formatMoney(value) : "--"}`}><span>{formatPrice(row.strike)}{atSpot && <small>{translate("chart.spot", "SPOT")}</small>}</span><div className="second-order-bar" aria-label={`${label} at ${formatPrice(row.strike)}: ${valid ? formatMoney(value) : "unavailable"}`}>{valid && <i className={value >= 0 ? "is-positive" : "is-negative"} style={{ width, left: value >= 0 ? "50%" : `calc(50% - ${width})` }} />}</div><b>{valid ? formatMoney(value) : "--"}</b></div>;
      })}</div></section>;
    })}</div> : <div className="empty-state">{translate("view.noSecondOrder", "No valid Vanna or Charm exposure is available for this snapshot.")}</div>}
  </section>;
}
