import { NextRequest, NextResponse } from 'next/server';
import { createDashboardSession, dashboardCookie, dashboardLifetime } from '@/lib/dashboard';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const clientId = process.env.GITHUB_CLIENT_ID;
  const secret = process.env.GITHUB_CLIENT_SECRET;
  const dashboard = state?.startsWith('dashboard.');
  const stateCookie = dashboard ? 'dashboard_state' : 'cms_state';
  if (!state || state !== request.cookies.get(stateCookie)?.value) {
    return NextResponse.json({ error:'Invalid or expired sign-in. Please sign in again.' },{ status:400 });
  }
  if (dashboard && !code) return NextResponse.redirect(`${origin}/admin/dashboard?auth=failed`);
  if (!code || !clientId || !secret) {
    return NextResponse.json({ error:'GitHub authorization could not be completed.' },{ status:400 });
  }
  const result = await fetch('https://github.com/login/oauth/access_token', {
    method:'POST',
    headers:{ 'Content-Type':'application/json', Accept:'application/json' },
    body:JSON.stringify({ client_id:clientId, client_secret:secret, code, redirect_uri:`${origin}/api/callback` }),
    cache:'no-store',
  });
  const data = await result.json() as { access_token?: string; error?: string };
  const success = result.ok && Boolean(data.access_token);
  if (dashboard) {
    const session = result.ok && data.access_token
      ? await createDashboardSession(data.access_token, secret).catch(() => null)
      : null;
    const response = NextResponse.redirect(`${origin}/admin/dashboard${session ? '' : '?auth=failed'}`);
    response.headers.set('Cache-Control', 'private, no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.cookies.set(stateCookie, '', { path: '/api/callback', maxAge: 0 });
    response.cookies.set(dashboardCookie, session ?? '', {
      httpOnly: true, secure: origin.startsWith('https:'), sameSite: 'lax',
      maxAge: session ? dashboardLifetime : 0, path: '/api/ga',
    });
    return response;
  }
  const payload = success ? { token:data.access_token, provider:'github' } : { error:'oauth_failed', provider:'github' };
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>GitHub 登录</title></head>
  <body>正在返回管理后台…<script>
    const openerWindow = window.opener;
    const target = window.location.origin;
    if (openerWindow) {
      function receive(event) {
        if (event.source !== openerWindow || event.origin !== target) return;
        window.removeEventListener('message', receive);
        openerWindow.postMessage('authorization:github:${success ? 'success' : 'error'}:' + atob('${Buffer.from(JSON.stringify(payload)).toString('base64')}'),target);
      }
      window.addEventListener('message', receive);
      openerWindow.postMessage('authorizing:github',target);
    }
  </script></body></html>`;
  const response = new NextResponse(html, { headers: {
    'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store',
    'Referrer-Policy':'no-referrer', 'X-Frame-Options':'DENY',
  } });
  response.cookies.set('cms_state','',{ path:'/api/callback', maxAge:0 });
  return response;
}
