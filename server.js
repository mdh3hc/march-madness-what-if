import express from 'express';
import cors from 'cors';
import axios from 'axios';
import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

async function proxyRequest(targetBase, req, res, extraHeaders = {}) {
  // Extract the sub-path from the full URL
  const fullUrl = req.originalUrl;
  const prefix = req.baseUrl;
  const subPath = fullUrl.slice(prefix.length + 1).split('?')[0]; // remove leading slash
  const url = `${targetBase}/${subPath}`;

  console.log(`[proxy] GET ${url} query=${JSON.stringify(req.query)}`);

  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'application/json',
        ...extraHeaders,
      },
      params: req.query,
      timeout: 15000,
      responseType: 'text',
    });
    const contentType = response.headers['content-type'] || '';
    if (contentType.includes('text/html') || (typeof response.data === 'string' && response.data.trimStart().startsWith('<'))) {
      return res.status(422).json({ error: 'ESPN returned HTML instead of JSON — endpoint may be invalid or require different auth' });
    }
    const data = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
    res.json(data);
  } catch (error) {
    const status = error.response?.status || 500;
    console.error(`[proxy] Error ${status}:`, error.message);
    res.status(status).json({
      error: error.message,
      status,
      rawData: error.response?.data,
    });
  }
}

// Proxy ESPN Fantasy API (requires auth cookies for private groups)
const fantasyRouter = express.Router();
fantasyRouter.use(async (req, res) => {
  const espnS2 = req.headers['x-espn-s2'] || '';
  const swid = req.headers['x-espn-swid'] || '';
  const cookieHeader = [
    espnS2 ? `espn_s2=${espnS2}` : '',
    swid ? `SWID=${swid}` : '',
  ].filter(Boolean).join('; ');

  await proxyRequest('https://fantasy.espn.com', req, res, {
    Cookie: cookieHeader,
    Referer: 'https://fantasy.espn.com/',
  });
});
app.use('/api/fantasy', fantasyRouter);

// Proxy ESPN Sports API (public, no auth needed)
const sportsRouter = express.Router();
sportsRouter.use(async (req, res) => {
  await proxyRequest('https://site.api.espn.com', req, res);
});
app.use('/api/sports', sportsRouter);

// Proxy ESPN Gambit API (tournament challenge backend)
const gambitRouter = express.Router();
gambitRouter.use(async (req, res) => {
  const espnS2 = req.headers['x-espn-s2'] || '';
  const swid = req.headers['x-espn-swid'] || '';
  const cookieHeader = [
    espnS2 ? `espn_s2=${espnS2}` : '',
    swid ? `SWID=${swid}` : '',
  ].filter(Boolean).join('; ');
  await proxyRequest('https://gambit-api.fantasy.espn.com', req, res, {
    Cookie: cookieHeader,
    Referer: 'https://fantasy.espn.com/',
  });
});
app.use('/api/gambit', gambitRouter);

// Scrape ESPN TC group page to extract embedded group data
app.get('/api/group-page', async (req, res) => {
  const groupId = req.query.groupId;
  const espnS2 = req.headers['x-espn-s2'] || '';
  const swid = req.headers['x-espn-swid'] || '';
  if (!groupId) return res.status(400).json({ error: 'groupId required' });

  const cookieHeader = [
    espnS2 ? `espn_s2=${espnS2}` : '',
    swid ? `SWID=${swid}` : '',
  ].filter(Boolean).join('; ');

  const url = `https://fantasy.espn.com/games/tournament-challenge-bracket-2026/group?id=${groupId}`;
  console.log(`[group-page] GET ${url}`);

  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml',
        'Cookie': cookieHeader,
        'Referer': 'https://fantasy.espn.com/',
      },
      timeout: 15000,
      responseType: 'text',
    });

    const html = response.data;

    // Try to extract embedded JSON config objects from the page scripts
    const extracted = {};

    // Look for groupData or group entries in page state
    const groupDataMatch = html.match(/"groupData"\s*:\s*(\{[^}]+\}|\[.*?\]|null)/s);
    if (groupDataMatch) extracted.groupData = groupDataMatch[1];

    // Look for window.__espnfec__ or similar embedded state
    const stateMatch = html.match(/window\['__project-chui__'\]\s*=\s*(\{.{0,50000}\});/s);
    if (stateMatch) {
      try {
        extracted.pageState = JSON.parse(stateMatch[1]);
      } catch {
        extracted.pageStateRaw = stateMatch[1].slice(0, 2000);
      }
    }

    // Look for inline entry/member data
    const entriesMatch = html.match(/"entries"\s*:\s*(\[.*?\])/s);
    if (entriesMatch) {
      try { extracted.entries = JSON.parse(entriesMatch[1]); } catch { /* ignore */ }
    }

    if (Object.keys(extracted).length === 0) {
      return res.status(422).json({ error: 'Could not extract group data from ESPN page', hint: 'The page may load group data client-side via separate API calls' });
    }

    res.json(extracted);
  } catch (error) {
    const status = error.response?.status || 500;
    console.error(`[group-page] Error ${status}:`, error.message);
    res.status(status).json({ error: error.message });
  }
});

// Serve built React app in production
const distPath = resolve(__dirname, 'dist');
if (existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*path', (req, res) => {
    res.sendFile(join(distPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
