// functions/_relay.js — relais commun vers la fonction Supabase « xtream » (ne dépend plus du VPS).
export const UPSTREAM = "https://ccofgdrrnzieetkjmais.supabase.co/functions/v1/xtream";
const CLE = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNjb2ZnZHJybnppZWV0a2ptYWlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5NzI1MDEsImV4cCI6MjA5MDU0ODUwMX0.BSxgvWkVS9305kzbUafwgkHA4wK02XXzxeQ9-2xaylY"; // clé publique (anon)

const DROP_REQ = ["host", "cf-connecting-ip", "cf-ray", "cf-visitor", "cf-ipcountry",
  "x-forwarded-for", "x-forwarded-proto", "x-real-ip", "content-length"];

// Les liens écrits dans le M3U sont sous /xtream : la route existante functions/xtream les prend tous.
export async function relay(request, path, search) {
  try {
    const url = new URL(request.url);
    const headers = new Headers(request.headers);
    DROP_REQ.forEach(h => headers.delete(h));
    headers.set("apikey", CLE);
    headers.set("authorization", "Bearer " + CLE);
    headers.set("x-public-base", url.origin + "/xtream");
    if (!headers.get("user-agent")) headers.set("user-agent", "Mozilla/5.0");

    const qs = typeof search === "string" ? search : url.search;
    const hasBody = !["GET", "HEAD"].includes(request.method);
    const resp = await fetch(UPSTREAM + path + qs, {
      method: request.method, headers,
      body: hasBody ? request.body : undefined, redirect: "manual",
    });

    const out = new Headers(resp.headers);
    out.set("access-control-allow-origin", "*");
    out.set("access-control-expose-headers", "*");
    return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: out });
  } catch (e) {
    return new Response("Serveur de flux injoignable : " + (e && e.message || e), {
      status: 502, headers: { "content-type": "text/plain; charset=utf-8", "access-control-allow-origin": "*" },
    });
  }
}
