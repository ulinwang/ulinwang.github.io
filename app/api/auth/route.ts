import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';

export function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) return NextResponse.json({ error: 'GitHub OAuth unavailable' }, { status: 503 });
  const { origin, searchParams } = new URL(request.url);
  const dashboard = searchParams.get('dashboard') === '1';
  const state = (dashboard ? 'dashboard.' : '') + randomBytes(32).toString('hex');
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${origin}/api/callback`,
    scope: dashboard ? 'read:user' : 'public_repo read:user',
    state,
  });
  const response = NextResponse.redirect(`https://github.com/login/oauth/authorize?${params}`);
  response.cookies.set(dashboard ? 'dashboard_state' : 'cms_state', state, {
    httpOnly: true, secure: origin.startsWith('https:'), sameSite: 'lax', maxAge: 600, path: '/api/callback',
  });
  response.headers.set('Cache-Control','no-store');
  return response;
}
