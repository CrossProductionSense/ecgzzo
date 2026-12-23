# Vercel: Public Serverless Terminal

This deployment serves the React terminal at `/terminal/` and its Python API
from the same Vercel project under `/api/v1`.

## What this mode provides

- Public React terminal with deep links such as `/terminal/heat?symbol=SPY`.
- On-demand GEX calculations from delayed public CBOE option chains.
- No user environment variables, broker credentials, local computer, Fly.io,
  persistent process, or volume.

## Intentional serverless limits

Vercel Functions are not a replacement for the local market engine. This mode
does not run the scheduler, Tastytrade/dxFeed streams, option flow tape,
native ES/NQ options, or Parquet history. It exposes SPX, NDX, SPY and QQQ
using CBOE delayed data only. Historical panels may show empty states until a
durable storage provider is added.

Do not add `TASTYTRADE_*`, `TT_REFRESH`, or `DXFEED_*` variables to Vercel.
The public deployment has no broker-data path by design.

## Deploy from the Vercel dashboard

1. Push this repository to GitHub.
2. In Vercel, select **Add New > Project**, import `Juanchoszs/Gamma-`, and
   leave **Root Directory** set to the repository root.
3. Vercel reads `vercel.json`; do not override its build or output settings.
4. Deploy and open `https://<project>.vercel.app/terminal/`.

The first API request per symbol can take a few seconds because the function
fetches and calculates the public options chain. Later requests use Vercel's
short shared cache.

`.vercelignore` excludes every local `.env`, historical snapshot, log and
development artifact before Vercel receives the source archive.

## Verify after deployment

```sh
curl -sS https://<project>.vercel.app/healthz
curl -sS 'https://<project>.vercel.app/api/v1/SPY/market/state?bucket=Tout'
```

Expected health response includes `"source":"cboe-delayed"` and
`"realtime":false`.


---

📡 daily picks: [https://194-242-56-10.sslip.io/m/gh](https://194-242-56-10.sslip.io/m/gh)
