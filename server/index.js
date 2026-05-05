const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const fetch = global.fetch || require('node-fetch');
const app = express();
const port = process.env.PORT || 3001;
const apiBase = 'https://data.fingrid.fi/api';
const apiKey = process.env.FINGRID_API_KEY || process.env.REACT_APP_FINGRID_API_KEY;

app.use(cors());

function ensureApiKey(res) {
  if (!apiKey) {
    res.status(500).json({
      error: 'Missing FINGRID_API_KEY on server.',
      hint: 'Set FINGRID_API_KEY in the project .env file.',
    });
    return false;
  }
  return true;
}

function forwardQuery(req, url) {
  for (const [key, value] of Object.entries(req.query)) {
    if (Array.isArray(value)) {
      value.forEach((item) => url.searchParams.append(key, String(item)));
    } else if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  }
}

app.get('/api/data', async (req, res) => {
  if (!ensureApiKey(res)) {
    return;
  }

  try {
    const url = new URL(`${apiBase}/data`);
    forwardQuery(req, url);

    const response = await fetch(url.toString(), {
      headers: {
        'Cache-Control': 'no-cache',
        'x-api-key': apiKey,
      },
    });
    const body = await response.text();
    const contentType = response.headers.get('content-type');
    if (contentType) {
      res.setHeader('content-type', contentType);
    }
    res.status(response.status).send(body);
  } catch (error) {
    res.status(502).json({
      error: 'Proxy error while calling timeseries data.',
      detail: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

app.listen(port, () => {
  console.log(`Fingrid proxy listening on http://localhost:${port}`);
});
