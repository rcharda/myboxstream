// Cloudflare Pages Function — fichier : functions/xtream/[[path]].js
// Anciens liens : getbox.pages.dev/xtream/...  ->  serveur Xtream (les adresses restent sous /xtream)
import { relay } from "../_relay.js";

export function onRequest({ request }) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/xtream/, "");
  return relay(request, path, url.search, url.origin + "/xtream");
}
