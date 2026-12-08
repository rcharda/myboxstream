// functions/_relay.js — relais commun vers le serveur Xtream (myptvi.duckdns.org/xtream)
// Les fichiers commençant par "_" ne sont pas des routes : ils sont seulement importés.
export const UPSTREAM = "https://myptvi.duckdns.org/xtream";

const DROP_REQ = ["host", "cf-connecting-ip", "cf-ray", "cf-visitor", "cf-ipcountry",
  "x-forwarded-for", "x-forwarded-proto", "x-real-ip", "content-length"];

// relay(request, "/get.php")            -> UPSTREAM/get.php + query d'origine
// relay(request, "/get.php", "?a=b")    -> UPSTREAM/get.php?a=b (query imposée)
// publicBase : base publique écrite dans les liens du M3U / player_api (par défaut : l'origine, SANS /xtream)
export async function relay(request, path, search, publicBase) {
  try {
    const url = new URL(request.url);
    const headers = new Headers(request.headers);
    DROP_REQ.forEach(h => headers.delete(h));
    headers.set("x-public-base", publicBase || url.origin);
    if (!headers.get("user-agent")) headers.set("user-agent", "Mozilla/5.0");

    const qs = typeof search === "string" ? search : url.search;
    const hasBody = !["GET", "HEAD"].includes(request.method);

    const resp = await fetch(UPSTREAM + path + qs, {
      method: request.method,
      headers,
      body: hasBody ? request.body : undefined,
      redirect: "manual",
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
