// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { Activity, BarChart3, Database, Radio, ShieldCheck } from "lucide-react";
import { formatPrice } from "../lib/format";
import LiveTickChart from "./LiveTickChart";

const PAGE_CONTENT = {
  overview: ["Overview", "Live futures workspace", "Live quote/trade stream, grouped into 1-second price points. Options analytics are not streamed."],
  map: ["Market Map", "Price structure", "Live futures prices by active contract."],
  heat: ["Heatmaps", "Liquidity concentration", "Native option heatmaps require a persistent futures collector."],
  profile: ["GEX & Gamma", "Exposure profile", "Native gamma calculations require the futures option chain."],
  chain: ["Options Chain", "Contract positioning", "The private futures option chain is not retained by this serverless session."],
  levels: ["Levels", "Live price anchors", "Price is live. Structural GEX levels require the native chain collector."],
  scenarios: ["Scenarios", "Conditional paths", "Live spot is available; no unsupported prediction is generated."],
  positioning: ["Positioning", "Dealer positioning", "Positioning requires open interest from a native futures option snapshot."],
  flow: ["Options Flow", "Tape and activity", "The session receives futures trades, not an options flow tape."],
  volatility: ["Vanna & Charm", "Volatility context", "Greeks require the native option chain, not a quote-only connection."],
  report: ["Market Report", "Live futures brief", "The report remains available when a persistent market engine supplies analytics."],
  history: ["Level History", "Observed levels", "History is intentionally unavailable in an ephemeral browser session."],
  session: ["Session Profile", "Live session", "Current contract and last trade are live for this browser session."],
  settings: ["Settings", "Connection controls", "Use the Tastytrade control in the top bar to review or disconnect this session."],
  diagnostics: ["Diagnostics", "Connection diagnostics", "dxLink quote stream is active for the selected futures contract."],
};

export default function LiveFuturesView({ product, connection, page, onSelectProduct }) {
  const active = connection.instruments.find((item) => item.product === product);
  const last = active ? connection.prices[active.streamer_symbol] : null;
  const [eyebrow, title, note] = PAGE_CONTENT[page] || PAGE_CONTENT.overview;
  const isOverview = page === "overview";
  const marketOpen = connection.marketStatus === "open";

  return <div className="live-futures-page">
    <section className="surface-pro live-future-hero">
      <div><span className="eyebrow"><Radio size={12} /> TASTYTRADE / {eyebrow.toUpperCase()}</span><h1>{product} {title}</h1><p>{active?.description || "Resolving active futures contract"}</p></div>
      <span className={`live-label ${marketOpen ? "" : "live-label--closed"}`}><span className={`status-dot ${marketOpen ? "status-dot--live" : ""}`} /> {marketOpen ? "MARKET OPEN" : "MARKET CLOSED"}</span>
    </section>
    <section className="live-future-grid">
      <article className="surface-pro live-price-card"><span>{marketOpen ? "LAST TRADE" : "LAST QUOTE"}</span><strong>{formatPrice(last)}</strong><small>{active?.streamer_symbol || "Waiting for active contract"}</small></article>
      <article className="surface-pro live-detail-card"><Activity size={16} /><div><span>DATA ROUTE</span><strong>Browser direct to dxLink</strong><small>Visitor-owned Tastytrade session</small></div></article>
      <article className="surface-pro live-detail-card"><ShieldCheck size={16} /><div><span>SECTION STATUS</span><strong>{isOverview ? "Live futures price" : "Futures price only"}</strong><small>{note}</small></div></article>
    </section>
    <LiveTickChart product={product} points={active ? (connection.series?.[active.streamer_symbol] || []) : []} marketStatus={connection.marketStatus} />
    {!isOverview && <section className="surface-pro live-section-note"><BarChart3 size={17} /><div><span>{eyebrow.toUpperCase()}</span><strong>{title}</strong><p>{note}</p></div><Database size={17} /></section>}
    <section className="surface-pro live-future-tape">
      <div className="panel-heading-pro"><div><span className="eyebrow">CONNECTED FUTURES</span><h3>Active contracts</h3></div><Radio size={14} /></div>
      <div className="live-contract-grid">{connection.instruments.map((item) => <button className={item.product === product ? "is-active" : ""} key={item.product} onClick={() => onSelectProduct(item.product)} aria-pressed={item.product === product}><span>{item.product}</span><strong>{formatPrice(connection.prices[item.streamer_symbol])}</strong><small>{item.streamer_symbol}</small></button>)}</div>
    </section>
  </div>;
}
