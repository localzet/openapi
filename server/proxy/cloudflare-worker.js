addEventListener('fetch', event => {
  event.respondWith(handle(event.request));
});

async function handle(request) {
  const url = new URL(request.url);
  // Expect target URL in search param `url`
  const target = url.searchParams.get('url');
  if (!target) return new Response(JSON.stringify({ error: 'missing_url' }), { status: 400, headers: { 'content-type': 'application/json' } });

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers: request.headers,
      body: (request.method !== 'GET' && request.method !== 'HEAD') ? request.body : undefined,
      redirect: 'follow'
    });

    // Copy status, headers and body
    const respHeaders = new Headers(upstream.headers);
    // Remove sensitive headers
    respHeaders.delete('set-cookie');
    return new Response(await upstream.arrayBuffer(), { status: upstream.status, headers: respHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'upstream_error', message: String(err) }), { status: 502, headers: { 'content-type': 'application/json' } });
  }
}

// Notes:
// - This Worker is a lightweight example to deploy alongside a GitHub Pages frontend.
// - For production, add hostname allowlist and authentication.
