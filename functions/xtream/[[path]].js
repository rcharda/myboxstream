// Cloudflare Pages Function — fichier : functions/xtream/[[path]].js
// Proxy : getbox.pages.dev/xtream/...  ->  serveur Xtream

const UPSTREAM = "https://myptvi.duckdns.org/xtream";

export async function onRequest({ request }) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/xtream/, "");

  const headers = new Headers(request.headers);
  headers.set("x-public-base", url.origin + "/xtream");

  return fetch(UPSTREAM + path + url.search, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
    redirect: "manual",
  });
}
