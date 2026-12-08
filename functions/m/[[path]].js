// Lien court : /m/UTILISATEUR/MOTDEPASSE(.m3u|.m3u8) -> M3U servi DIRECTEMENT (sans redirection),
// car beaucoup d'applis (Smart TV, box) ne suivent pas les redirections 302.
import { relay } from "../_relay.js";
export function onRequest({ request, params }) {
  const parts = Array.isArray(params.path) ? params.path : (params.path ? [params.path] : []);
  const user = parts[0], passFile = parts[1];
  if (!user || !passFile) return new Response("Lien incomplet", { status: 400 });
  const hls = /\.m3u8$/i.test(passFile);
  const q = new URLSearchParams({ username: user, password: passFile.replace(/\.m3u8?$/i, ""),
                                  type: "m3u_plus", output: hls ? "m3u8" : "ts" });
  return relay(request, "/get.php", "?" + q);
}
