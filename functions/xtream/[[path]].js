// Cloudflare Pages Function — fichier : functions/m/[[path]].js
// Lien court : getbox.pages.dev/m/UTILISATEUR/MOTDEPASSE  ->  liste M3U du client

const UPSTREAM = "https://myptvi.duckdns.org/xtream";

export async function onRequest({ request }) {
  const url = new URL(request.url);
  const [, , user, pass, extra] = url.pathname.split("/");
  if (!/^[A-Za-z0-9]{4,20}$/.test(user || "") || !/^[A-Za-z0-9]{4,20}$/.test(pass || "") || extra) {
    return new Response("Lien incorrect", { status: 404 });
  }

  const headers = new Headers(request.headers);
  headers.set("x-public-base", url.origin + "/xtream");

  return fetch(`${UPSTREAM}/get.php?username=${user}&password=${pass}&type=m3u_plus&output=ts`, {
    method: request.method,
    headers,
    redirect: "manual",
  });
}
