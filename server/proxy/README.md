# OpenAPI Proxy

Lightweight proxy to enable the Viewer "Try It" feature when the target API does not allow CORS.

Security notes
- This is NOT a secure production-ready proxy by default. Configure `ALLOWED_HOSTS` environment variable to restrict allowed upstream hostnames.
- Do not run an open proxy; always restrict by hostname and add authentication/rate-limiting for public deployments.

Quick start

1. Install dependencies:

```bash
cd server/proxy
pnpm install
```

2. Start locally:

```bash
pnpm start
```

Environment variables
- `PORT` — listen port (default 3000)
- `ALLOWED_HOSTS` — comma-separated hostnames allowed to be proxied (example: `api.example.com,api2.internal`)

Endpoints
- `GET /` — health
- `ANY /proxy` — proxy endpoint. Provide `url` (query or JSON body). Optional `method`, `headers`, `body`.

Deploy options
- Vercel/Netlify functions: wrap this file as a serverless handler.
- Cloudflare Workers: see `cloudflare-worker.js` for an example that can be deployed to Workers and used with a GitHub Pages frontend.
