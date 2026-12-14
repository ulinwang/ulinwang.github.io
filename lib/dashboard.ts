import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';

const ownerId = 116183225;
export const dashboardCookie = 'dashboard_session';
export const dashboardLifetime = 30 * 60;

function signature(expires: string, secret: string) {
  return createHmac('sha256', secret).update(`dashboard:${ownerId}:${expires}`).digest('base64url');
}

export async function createDashboardSession(token: string, secret: string) {
  const user = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
    cache: 'no-store',
  });
  if (!user.ok || (await user.json()).id !== ownerId) return null;
  const expires = String(Math.floor(Date.now() / 1000) + dashboardLifetime);
  return `${expires}.${signature(expires, secret)}`;
}

export function hasDashboardSession(request: NextRequest) {
  const secret = process.env.GITHUB_CLIENT_SECRET;
  const value = request.cookies.get(dashboardCookie)?.value;
  if (!secret || !value || !/^\d{10}\.[A-Za-z0-9_-]{43}$/.test(value)) return false;
  const [expires, mac] = value.split('.');
  return Number(expires) > Date.now() / 1000 &&
    timingSafeEqual(Buffer.from(mac), Buffer.from(signature(expires, secret)));
}
