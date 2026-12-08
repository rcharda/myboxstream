// Lien court : /m/UTILISATEUR/MOTDEPASSE -> lien M3U long
export function onRequest({ request, params }) {
  const [user, pass] = params.path || [];
  if (!user || !pass) return new Response('Lien incomplet', { status: 400 });

  const url = new URL('/xtream/get.php', request.url);
  url.searchParams.set('username', user);
  url.searchParams.set('password', pass.replace(/\.m3u8?$/i, ''));
  url.searchParams.set('type', 'm3u_plus');
  url.searchParams.set('output', 'ts');

  return Response.redirect(url.toString(), 302);
}
