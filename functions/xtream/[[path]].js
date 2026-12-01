// Cloudflare Pages Function — getbox.pages.dev/xtream/*  ->  VPS Xtream (nginx /xtream/ -> port 3811)
//
//   https://getbox.pages.dev/xtream/player_api.php?username=U&password=P
//   https://getbox.pages.dev/xtream/get.php?username=U&password=P&type=m3u_plus&output=ts
//   https://getbox.pages.dev/xtream/live/U/P/123.m3u8

const UPSTREAM = "https://myptvi.duckdns.org/xtream";

export async function onRequest({ request }) {
  const url = new URL(request.url);
  const rest = url.pathname.replace(/^\/xtream/, "");

  const headers = new Headers(request.headers);
  headers.set("x-public-base", url.origin + "/xtream");

  // redirect: "manual" -> les redirections vers le vrai flux sont renvoyées au lecteur telles quelles.
  return fetch(UPSTREAM + rest + url.search, {
    method: request.method,
    headers,
    redirect: "manual",
  });
}
