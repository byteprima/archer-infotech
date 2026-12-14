/**
 * Local-only automatic admin sign-in, for working on the admin panel with
 * `npm run dev`.
 *
 * All of these must hold, or it does nothing:
 *   1. NODE_ENV is "development" — `next build` / `next start` (the live
 *      site) always run as "production", so this can never act there.
 *   2. DEV_AUTO_LOGIN=1 is set — in .env.local, which is never committed.
 *   3. The request is to localhost / 127.0.0.1 / [::1], and was not
 *      forwarded from another machine.
 *
 * It signs you in as the shared admin login (role "admin"), exactly as
 * logging in at /admin/login with ADMIN_USERNAME / ADMIN_PASSWORD would.
 */

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

function hostname(host: string | null | undefined): string {
  if (!host) return "";
  const value = host.trim().toLowerCase();
  if (value.startsWith("[")) return value.slice(0, value.indexOf("]") + 1);
  return value.split(":")[0];
}

function isLoopbackAddress(value: string): boolean {
  const ip = value.trim().toLowerCase();
  return ip === "127.0.0.1" || ip === "::1" || ip === "[::1]" || ip.startsWith("::ffff:127.") || ip === "localhost";
}

/** Pure decision, so it can be tested without a request. */
export function shouldAutoLogin(input: {
  nodeEnv: string | undefined;
  flag: string | undefined;
  host: string | null | undefined;
  forwardedFor?: string | null;
  forwardedHost?: string | null;
}): boolean {
  if (input.nodeEnv !== "development") return false;
  if (input.flag !== "1") return false;
  if (!LOOPBACK_HOSTS.has(hostname(input.host))) return false;
  // A request that came through a proxy or tunnel from elsewhere is not "local".
  if (input.forwardedHost && !LOOPBACK_HOSTS.has(hostname(input.forwardedHost))) return false;
  if (input.forwardedFor && !input.forwardedFor.split(",").every(isLoopbackAddress)) return false;
  return true;
}

export async function isDevAutoLogin(): Promise<boolean> {
  // Checked before touching headers(), so production never even reads them here.
  if (process.env.NODE_ENV !== "development" || process.env.DEV_AUTO_LOGIN !== "1") return false;
  const { headers } = await import("next/headers");
  const h = await headers();
  return shouldAutoLogin({
    nodeEnv: process.env.NODE_ENV,
    flag: process.env.DEV_AUTO_LOGIN,
    host: h.get("host"),
    forwardedFor: h.get("x-forwarded-for"),
    forwardedHost: h.get("x-forwarded-host"),
  });
}
