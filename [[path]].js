/**
 * For Culers — secure API-Football proxy for Cloudflare Pages.
 * Configure API_FOOTBALL_KEY under Pages > Settings > Variables and Secrets.
 */
const ALLOWED_ENDPOINTS = new Set([
  "fixtures",
  "standings",
  "teams",
  "players",
  "players/squads",
  "players/topscorers",
  "fixtures/lineups",
  "fixtures/statistics",
  "fixtures/events",
  "fixtures/headtohead"
]);

export async function onRequest(context) {
  const { request, env, params } = context;

  if (request.method !== "GET") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { "Allow": "GET", "Content-Type": "text/plain; charset=utf-8" }
    });
  }

  const apiKey = env.API_FOOTBALL_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "API_FOOTBALL_KEY belum dipasang di Cloudflare Pages Secrets." },
      { status: 503 }
    );
  }

  const rawPath = Array.isArray(params.path) ? params.path.join("/") : String(params.path || "");
  const endpoint = rawPath.replace(/^\/+|\/+$/g, "");
  if (!endpoint || !ALLOWED_ENDPOINTS.has(endpoint)) {
    return Response.json({ error: "Endpoint API tidak diizinkan." }, { status: 404 });
  }

  const incoming = new URL(request.url);
  const upstream = new URL("https://v3.football.api-sports.io/" + endpoint);
  incoming.searchParams.forEach((value, key) => upstream.searchParams.append(key, value));

  try {
    const upstreamResponse = await fetch(upstream.toString(), {
      method: "GET",
      headers: {
        "x-apisports-key": apiKey,
        "Accept": "application/json"
      }
    });

    const body = await upstreamResponse.text();
    return new Response(body, {
      status: upstreamResponse.status,
      headers: {
        "Content-Type": upstreamResponse.headers.get("Content-Type") || "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=60",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    return Response.json(
      { error: "Tidak dapat menghubungi API-Football.", detail: String(error?.message || error) },
      { status: 502 }
    );
  }
}
