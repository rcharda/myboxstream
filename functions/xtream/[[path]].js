// Cloudflare Pages Function — getbox.pages.dev/xtream/*  ->  Edge Function Supabase « xtream »
// Les clients ne voient jamais l'adresse Supabase.
//
// Exemples :
//   https://getbox.pages.dev/xtream/player_api.php?username=U&password=P
//   https://getbox.pages.dev/xtream/get.php?username=U&password=P&type=m3u_plus&output=ts
//   https://getbox.pages.dev/xtream/live/U/P/123.m3u8

const UPSTREAM = "https://ccofgdrrnzieetkjmais.supabase.co/functions/v1/xtream";

export async function onRequest({ request }) {
  const url = new URL(request.url);
  const rest = url.pathname.replace(/^\/xtream/, "");

  const headers = new Headers(request.headers);
  // Indique à l'API quel domaine public utiliser dans les liens du M3U.
  headers.set("x-public-base", url.origin + "/xtream");

  // redirect: "manual" -> les redirections 302 vers le vrai flux sont renvoyées au lecteur tel quel.
  return fetch(UPSTREAM + rest + url.search, {
    method: request.method,
    headers,
    redirect: "manual",
  });
}
