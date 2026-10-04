const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

const ALLOWED_HOSTS = process.env.ALLOWED_HOSTS ? process.env.ALLOWED_HOSTS.split(',').map(s=>s.trim()).filter(Boolean) : [];

function isAllowed(url) {
  try {
    const u = new URL(url);
    if (ALLOWED_HOSTS.length === 0) return true; // permissive by default (configure ALLOWED_HOSTS in production)
    return ALLOWED_HOSTS.includes(u.hostname);
  } catch (e) {
    return false;
  }
}

// Proxy endpoint: forwards method, headers and body to `url` supplied in body or query
app.all('/proxy', async (req, res) => {
  const url = req.body?.url || req.query?.url;
  if (!url || !isAllowed(url)) {
    return res.status(400).json({ error: 'invalid_or_disallowed_target' });
  }

  const method = req.body?.method || req.method || 'GET';
  const incomingHeaders = Object.assign({}, req.body?.headers || {});

  // Remove hop-by-hop headers and host header
  const forbidden = ['host', 'connection', 'keep-alive', 'proxy-authenticate', 'proxy-authorization', 'te', 'trailers', 'transfer-encoding', 'upgrade'];
  for (const h of forbidden) delete incomingHeaders[h];

  const fetchOptions = {
    method,
    headers: incomingHeaders,
    redirect: 'follow'
  };

  if (!['GET', 'HEAD'].includes(method.toUpperCase())) {
    // support JSON and form bodies
    if (req.body && req.body.body) {
      if (typeof req.body.body === 'string') fetchOptions.body = req.body.body;
      else fetchOptions.body = JSON.stringify(req.body.body);
      if (!fetchOptions.headers['content-type']) fetchOptions.headers['content-type'] = 'application/json';
    } else if (req.body && Object.keys(req.body).length && !req.body.url && !req.body.method) {
      // fallback: forward raw body
      fetchOptions.body = JSON.stringify(req.body);
      if (!fetchOptions.headers['content-type']) fetchOptions.headers['content-type'] = 'application/json';
    }
  }

  try {
    const upstream = await fetch(url, fetchOptions);
    // mirror status and selected headers
    res.status(upstream.status);
    upstream.headers.forEach((v, k) => {
      // avoid setting hop-by-hop headers
      if (!forbidden.includes(k.toLowerCase())) res.set(k, v);
    });
    const body = await upstream.text();
    res.send(body);
  } catch (err) {
    res.status(502).json({ error: 'upstream_error', message: String(err.message || err) });
  }
});

app.get('/', (req, res) => res.send('OpenAPI Proxy running'));

const port = parseInt(process.env.PORT || '3000', 10);
app.listen(port, () => console.log(`OpenAPI Proxy listening on ${port}`));
