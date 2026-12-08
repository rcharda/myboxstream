// Flux Xtream à la racine : /live/<user>/<pass>/<id>.<ext>. /live ou /live/ seuls = page web (laissée passer).
import { relay } from "../_relay.js";
export function onRequest({ request, next }) {
  const u = new URL(request.url);
  if (u.pathname.split("/").filter(Boolean).length < 4) return next();
  return relay(request, u.pathname);
}

