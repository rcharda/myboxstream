// /playlist/<user>/<pass>.m3u (ou .m3u8) : lien finissant par .m3u, servi directement (sans redirection)
// pour les applis de Smart TV qui ne suivent pas les redirections.
import { relay } from "../_relay.js";
export function onRequest({ request }) {
  const u = new URL(request.url);
  const parts = u.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const user = parts[1], passFile = parts[2];
  if (!user || !passFile) return new Response("Lien incomplet", { status: 400 });
  const hls = /\.m3u8$/i.test(passFile);
  const q = new URLSearchParams({ username: user, password: passFile.replace(/\.m3u8?$/i, ""),
                                  type: "m3u_plus", output: hls ? "m3u8" : "ts" });
  return relay(request, "/get.php", "?" + q);
}
