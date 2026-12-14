---
title: 'React Crypto Price Chart with Plotly and Live ETH Data'
description: Plot ETH-USD minute closes in React using Coinbase candles and Plotly. Sort timestamps, avoid overlapping polls and keep the chart visible when a refresh fails.
author: Truong Phan
type: article
status: published
image: /media/cryptocurrency-real-time-chart/banner.jpg
imageAlt: Real-time cryptocurrency price chart interface
date: 2021-04-28
updated: '2026-12-14'
tags:
  - javascript
  - react
  - useeffect
  - plotly
  - polling
  - api
  - vite
---
I built my first ETH chart because my exchange showed a balance and a price, but I wanted to see the trend. A useful chart needs two things that a single price can hide. Which market produced the price? How old is the last observation?

This version draws the latest 60 available **ETH-USD minute closes on Coinbase Exchange**. It refreshes a line chart about once a minute and shows the last candle’s start time in UTC. The current bucket can still change. For a trade-by-trade feed, see [when to switch from polling to SSE or WebSockets](/2026/08/29/polling-sse-websockets/).

## Start a React project

Use Node.js 22.12 or later. In an empty directory, install React, Vite and the basic Plotly bundle. The basic bundle includes the scatter trace we need for a line chart.

```bash
npm init -y
npm install react@19 react-dom@19 plotly.js-basic-dist-min@3
npm install -D vite@7
```

Create `index.html` in the project root.

```html
<!doctype html>
<html lang="en">
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ETH-USD minute closes</title>
  <div id="root"></div>
  <script type="module" src="/main.jsx"></script>
</html>
```

## Read the right price

Open the [public candles endpoint](https://api.exchange.coinbase.com/products/ETH-USD/candles?granularity=60). Each row contains the bucket start in Unix seconds, low, high, open, close and volume. The close is at index 4. Multiplying the timestamp by 1,000 converts seconds to JavaScript milliseconds.

A common mistake is to take the last row as the newest. In the response I checked, the first two timestamps were `1797230580` and `1797230520`. A line drawn in that order runs backwards. Sort before taking the last 60 rows. [Coinbase can omit buckets without trades](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles), so 60 observations can span more than an hour.

## Draw the chart and refresh it safely

Save this as `main.jsx` next to the HTML file.

```jsx
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import Plotly from "plotly.js-basic-dist-min";

const url = "https://api.exchange.coinbase.com/products/ETH-USD/candles?granularity=60";

function closes(rows) {
  if (!Array.isArray(rows) || !rows.length ||
      !rows.every(row => Array.isArray(row) &&
        Number.isSafeInteger(row[0]) && Number.isFinite(row[4]))) {
    throw new Error("Invalid candle data");
  }
  return rows.map(row => ({ time: row[0], price: row[4] }))
    .sort((a, b) => a.time - b.time).slice(-60);
}

function Chart() {
  const plot = useRef(null);
  const [latest, setLatest] = useState("");
  const [status, setStatus] = useState("Loading prices…");

  useEffect(() => {
    const element = plot.current;
    const controller = new AbortController();
    let timer;

    async function refresh() {
      try {
        const response = await fetch(url, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)])
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const points = closes(await response.json());
        if (controller.signal.aborted) return;

        const times = points.map(p => new Date(p.time * 1000).toISOString());
        await Plotly.react(element, [{
          type: "scatter", mode: "lines",
          x: times, y: points.map(p => p.price)
        }], {
          xaxis: { type: "date", title: { text: "Minute start (UTC)" } },
          yaxis: { tickprefix: "$", automargin: true }
        }, { responsive: true });

        if (controller.signal.aborted) return;
        setLatest("$" + points.at(-1).price.toFixed(2) + " · " + times.at(-1));
        setStatus("Checked at " + new Date().toISOString());
      } catch (error) {
        if (controller.signal.aborted) return;
        setStatus("Refresh failed (" + error.message + "). Retrying in one minute.");
      }
      timer = setTimeout(refresh, 60000);
    }

    refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
      Plotly.purge(element);
    };
  }, []);

  return <main>
    <h1>Coinbase ETH-USD</h1>
    <p>{latest}</p>
    <p role="status">{status}</p>
    <div ref={plot} />
  </main>;
}

createRoot(document.getElementById("root")).render(<Chart />);
```

Run `npx vite` and open the local URL. The example uses modern browsers with [AbortSignal.any()](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static). The timeout limits a slow request. Unmounting cancels the fetch, clears the next timer and releases the plot.

## Check the failure cases

1. **A slow response.** A four-second fetch followed by a 60-second timeout means about 64 seconds between starts. Only one fetch runs at a time.
2. **A failed refresh.** After the first chart loads, switch DevTools to Offline for one refresh. The old price and candle timestamp should remain visible beside a retry message. Restore the network to recover on the next poll.
3. **An unchanged minute.** Compare the candle time with the check time. Replacing the series with `Plotly.react` lets a revised close replace the previous value for that minute. Blindly appending would draw a duplicate.

For a shared dashboard, cache a single upstream response and respect the provider’s rate limits. The [scoreboard traffic calculator](/2026/08/29/polling-sse-websockets/#traffic) shows how quickly requests multiply across tabs.

The [original 2021 project](https://github.com/infantiablue/cryptocurrency-chart) used CoinGecko. This edition uses a different feed and refresh loop. Cover photograph by [Markus Winkler](https://twitter.com/markuswinkler).
