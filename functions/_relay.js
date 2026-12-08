// functions/_relay.js — relais commun vers le serveur Xtream (myptvi.duckdns.org/xtream)
// Les fichiers commençant par "_" ne sont pas des routes : ils sont seulement importés.
export const UPSTREAM = "https://myptvi.duckdns.org/xtream";

const DROP_REQ = ["host", "cf-connecting-ip", "cf-ray", "cf-visitor", "cf-ipcountry",
  "x-forwarded-for", "x-forwarded-proto", "x-real-ip", "content-length"];

// Le serveur ignore x-public-base : le relais remplace donc lui-même ses adresses.
// 1) liens complets https://myptvi.duckdns.org/xtream (avec ou sans :443, "/" échappés ou non)
const LINK_RE = /https?:(?:\\?\/){2}myptvi\.duckdns\.org(?::443)?\\?\/xtream/g;
// 2) champ server_info.url de player_api.php / panel_api.php (nom de domaine seul)
const HOST_RE = /("url"\s*:\s*")myptvi\.duckdns\.org(?::443)?(?:\\?\/xtream)?(")/g;
// Seules les réponses texte sont modifiées ; la vidéo passe telle quelle.
const TEXT_TYPE = /mpegurl|json|xml|^text\//i;
const TAIL = 80;   // caractères gardés entre deux morceaux (une adresse peut être coupée)

function rewriteStream(base) {
  const host = new URL(base).hostname;
  const fix = s => s
    .replace(LINK_RE, m => m.includes("\\/") ? base.replace(/\//g, "\\/") : base)
    .replace(HOST_RE, (m, a, b) => a + host + b);
  const dec = new TextDecoder(), enc = new TextEncoder();
  let buf = "";
  return new TransformStream({
    transform(chunk, ctl) {
      buf = fix(buf + dec.decode(chunk, { stream: true }));
      if (buf.length > TAIL) {
        ctl.enqueue(enc.encode(buf.slice(0, -TAIL)));
        buf = buf.slice(-TAIL);
      }
    },
    flush(ctl) {
      buf = fix(buf + dec.decode());
      if (buf) ctl.enqueue(enc.encode(buf));
    },
  });
}

// relay(request, "/get.php")            -> UPSTREAM/get.php + query d'origine
// relay(request, "/get.php", "?a=b")    -> UPSTREAM/get.php?a=b (query imposée)
// publicBase : base publique écrite dans les liens du M3U / player_api (par défaut : l'origine, SANS /xtream)
export async function relay(request, path, search, publicBase) {
  try {
    const url = new URL(request.url);
    const base = publicBase || url.origin;
    const headers = new Headers(request.headers);
    DROP_REQ.forEach(h => headers.delete(h));
    headers.set("x-public-base", base);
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

    // Redirections éventuelles vers le serveur
    const loc = out.get("location");
    if (loc) out.set("location", loc.replace(LINK_RE, base));

    let body = resp.body;
    if (body && resp.status === 200 && TEXT_TYPE.test(out.get("content-type") || "")) {
      body = body.pipeThrough(rewriteStream(base));
      // la taille et l'empreinte d'origine ne sont plus valables
      ["content-length", "content-encoding", "etag", "accept-ranges"].forEach(h => out.delete(h));
    }
    return new Response(body, { status: resp.status, statusText: resp.statusText, headers: out });
  } catch (e) {
    return new Response("Serveur de flux injoignable : " + (e && e.message || e), {
      status: 502, headers: { "content-type": "text/plain; charset=utf-8", "access-control-allow-origin": "*" },
    });
  }
}
