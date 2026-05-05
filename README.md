# Fingrid Open Data React App

## What the app does

This React application fetches Finnish electricity production data from the Fingrid Open Data API and presents it visually. By default it loads two production datasets:

| Dataset ID | Description |
|------------|-------------|
| 245 | Wind power production (15 min resolution) |
| 247 | Nuclear power production (15 min resolution) |

Users select a date range and click **Load data** to see:

- **Summary statistics** — average, maximum, minimum and sample count across all loaded points
- **Trend chart** — a separate colour-coded line per dataset with Y-axis value labels, a shared average reference line, and a legend
- **Data table** — the 20 most recent data points, sorted newest first (or a pivot table showing one row per time period when the toggle is enabled)

A small Node/Express proxy server is used to keep the Fingrid API key server-side and avoid browser CORS restrictions.

## Project structure

```
server/
  index.js          Express proxy — forwards requests to Fingrid with the API key
src/
  App.tsx           Main component — state, controls, data fetching
  services/
    fingridApi.ts   API client (builds requests, handles errors)
  components/
    StatsPanel.tsx  Summary statistics cards
    LineChart.tsx   SVG line chart (one line per dataset, legend, Y-axis labels)
    DataTable.tsx   Latest 20 data points table
    PivotTable.tsx  One-row-per-period pivot table
```

## API key setup

1. Create a free account and API key at https://data.fingrid.fi.
2. Create a `.env` file in the project root:

```bash
FINGRID_API_KEY=your_api_key_here
```

The key is read by the Express proxy only — it is never exposed to the browser.

## Install and run

```bash
npm install

# Terminal 1 — backend proxy (port 3001)
npm run server

# Terminal 2 — React dev server (port 3000)
npm start
```

Open http://localhost:3000 in your browser.

## Example run

1. The app defaults to datasets **245** (wind) and **247** (nuclear).
2. Set **Start date** to e.g. 2026-04-28 and **End date** to 2026-04-30.
3. Click **Load data**.

Expected output:

- Four KPI cards showing average, max, min (in MW) and the number of data points.
- A trend chart with two lines — cyan for wind power, orange for nuclear power — and Y-axis MW labels.
- A table listing the 20 most recent data points with dataset ID, start time, end time and value.

Toggle **One row per time period** before loading to switch to a pivot view where each time period is one row and each dataset is a column.

## Error handling

| Situation | Behaviour |
|-----------|-----------|
| Missing `FINGRID_API_KEY` | Proxy returns HTTP 500 with a descriptive message shown in the UI |
| Network / upstream error | Proxy returns HTTP 502; error message shown in the UI |
| Invalid date range (start after end) | Validated client-side before any request is made |
| Non-OK HTTP response from Fingrid | Client throws and displays the status code and message |

## Notes

- Data is fetched up to 1000 points per request (Fingrid pagination).
- Dates are sent to the API in UTC with full-day boundaries (`T00:00:00Z` / `T23:59:59Z`).
- Nuclear power (dataset 247) typically produces a near-flat line at ~2700–4400 MW. A drop to near 0 indicates a planned maintenance outage.
- A [requirements.txt](requirements.txt) lists the npm libraries used (submitted in place of a Python requirements file per assignment agreement).
- README made with AI

