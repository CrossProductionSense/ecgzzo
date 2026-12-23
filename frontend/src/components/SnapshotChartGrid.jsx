import { BarChart3, Grid3X3, Layers3 } from "lucide-react";
import { formatCompact, formatMoney, formatPrice } from "../lib/format";

function nearSpot(rows, spot, count = 20) {
  return [...(rows || [])]
    .filter((row) => Number.isFinite(Number(row.strike)))
    .sort((left, right) => Math.abs(Number(left.strike) - spot) - Math.abs(Number(right.strike) - spot))
    .slice(0, count)
    .sort((left, right) => Number(left.strike) - Number(right.strike));
}

function maxValue(rows, keys) {
  return Math.max(...rows.flatMap((row) => keys.map((key) => Math.abs(Number(row[key]) || 0))), 1);
}

function ChartFrame({ title, eyebrow, icon, children }) {
  return <section className="surface-pro snapshot-chart-tile" data-chart-id={`snapshot-${title.toLowerCase().replaceAll(" ", "-")}`}>
    <header><div><span className="eyebrow">{eyebrow}</span><h3>{title}</h3></div>{icon}</header>
    {children}
  </section>;
}

function SignedExposure({ rows }) {
  const ceiling = maxValue(rows, ["net_gex"]);
  return <div className="snapshot-bars" role="img" aria-label="Net gamma exposure by strike">
    {rows.map((row) => {
      const value = Number(row.net_gex) || 0;
      const width = Math.max(1, Math.abs(value) / ceiling * 50);
      return <div className="snapshot-bar-row" key={row.strike}><span>{formatPrice(row.strike)}</span><div className="snapshot-bar-track"><i className={value >= 0 ? "is-positive" : "is-negative"} style={{ width: `${width}%`, left: value >= 0 ? "50%" : `calc(50% - ${width}%)` }} /></div><b>{formatCompact(value)}</b></div>;
    })}
  </div>;
}

function OpenInterest({ rows }) {
  const ceiling = maxValue(rows, ["call_open_interest", "put_open_interest"]);
  return <div className="snapshot-bars" role="img" aria-label="Call and put open interest by strike">
    {rows.map((row) => {
      const call = Number(row.call_open_interest) || 0;
      const put = Number(row.put_open_interest) || 0;
      return <div className="snapshot-bar-row" key={row.strike}><b>{formatCompact(call)}</b><div className="snapshot-paired-track"><i className="is-call" style={{ width: `${call / ceiling * 100}%` }} /><i className="is-put" style={{ width: `${put / ceiling * 100}%` }} /></div><span>{formatPrice(row.strike)}</span><b>{formatCompact(put)}</b></div>;
    })}
  </div>;
}

function Volume({ rows }) {
  const ceiling = maxValue(rows, ["call_volume", "put_volume"]);
  return <div className="snapshot-bars" role="img" aria-label="Call and put contract volume by strike">
    {rows.map((row) => {
      const call = Number(row.call_volume) || 0;
      const put = Number(row.put_volume) || 0;
      return <div className="snapshot-bar-row" key={row.strike}><span>{formatPrice(row.strike)}</span><div className="snapshot-stacked-track"><i className="is-call" style={{ width: `${call / ceiling * 100}%` }} /><i className="is-put" style={{ width: `${put / ceiling * 100}%` }} /></div><b>{formatCompact(call + put)}</b></div>;
    })}
  </div>;
}

function Expiries({ expiryMap }) {
  const expirations = expiryMap?.expirations || [];
  const totals = expiryMap?.expiry_totals || [];
  const ceiling = Math.max(...totals.map((value) => Math.abs(Number(value) || 0)), 1);
  return <div className="snapshot-expiries" role="img" aria-label="Exposure by expiration">
    {expirations.slice(0, 10).map((expiry, index) => {
      const value = Number(totals[index]) || 0;
      return <div key={expiry}><span>{expiry}</span><i className={value >= 0 ? "is-positive" : "is-negative"} style={{ height: `${Math.max(3, Math.abs(value) / ceiling * 100)}%` }} /><b>{formatMoney(value)}</b></div>;
    })}
  </div>;
}

export default function SnapshotChartGrid({ data, page, t }) {
  const translate = t || ((key, fallback) => fallback);
  const rows = nearSpot(data.map?.rows, Number(data.map?.spot), page === "heat" ? 24 : 16);
  if (!rows.length) return null;
  const showExpiry = ["overview", "heat", "profile", "positioning", "volatility"].includes(page) && (data.expiryMap?.expirations || []).length;
  const labels = {
    exposure: translate("snapshot.netExposure", "Net GEX by strike"),
    oi: translate("snapshot.openInterest", "Open interest balance"),
    volume: translate("snapshot.volume", "Contract volume by strike"),
    expiry: translate("snapshot.expiry", "Exposure by expiry"),
  };
  return <section className="snapshot-chart-suite" aria-label={translate("snapshot.suite", "Live snapshot chart suite")}>
    <div className="snapshot-chart-suite-heading"><div><span className="eyebrow"><BarChart3 size={12} /> {translate("snapshot.eyebrow", "LIVE SNAPSHOT CHARTS")}</span><h3>{translate("snapshot.title", "Current options structure")}</h3></div><span>{translate("snapshot.backend", "Backend-owned calculations")}</span></div>
    <div className="snapshot-chart-grid">
      <ChartFrame title={labels.exposure} eyebrow="GEX" icon={<BarChart3 size={15} />}><SignedExposure rows={rows} /></ChartFrame>
      <ChartFrame title={labels.oi} eyebrow="OPEN INTEREST" icon={<Layers3 size={15} />}><OpenInterest rows={rows} /></ChartFrame>
      <ChartFrame title={labels.volume} eyebrow="SESSION ACTIVITY" icon={<BarChart3 size={15} />}><Volume rows={rows} /></ChartFrame>
      {showExpiry && <ChartFrame title={labels.expiry} eyebrow="TERM STRUCTURE" icon={<Grid3X3 size={15} />}><Expiries expiryMap={data.expiryMap} /></ChartFrame>}
    </div>
  </section>;
}
