

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // مسیر احراز هویت
    if (url.pathname === '/api/auth') {
      const redirectUri = `${url.origin}/api/callback`;
      const authUrl = new URL('https://github.com/login/oauth/authorize');
      authUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('scope', 'repo');
      authUrl.searchParams.set('state', Math.random().toString(36).slice(2));
      return Response.redirect(authUrl.toString(), 302);
    }

    // مسیر callback
    if (url.pathname === '/api/callback') {
      const code = url.searchParams.get('code');
      if (!code) return new Response('No code', { status: 400 });

      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code,
        }),
      });

      const data = await tokenRes.json();

      const html = `
        <script>
          (function() {
            function receiveMessage(e) {
              window.opener.postMessage(
                'authorization:github:success:${JSON.stringify(data)}',
                e.origin
              );
            }
            window.addEventListener("message", receiveMessage, false);
            window.opener.postMessage("authorizing:github", "*");
          })();
        </script>
      `;

      return new Response(html, {
        headers: { 'Content-Type': 'text/html' },
      });
    }

    // بقیه درخواست‌ها را به assets بفرست
    return env.ASSETS.fetch(request);
  }
};

