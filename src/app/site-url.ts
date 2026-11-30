/**
 * The site's public origin, never hard-coded:
 * 1. NEXT_PUBLIC_SITE_URL, set this once a custom domain exists (e.g. https://example.dev);
 * 2. otherwise the production domain Vercel provides at build time;
 * 3. otherwise null (local builds), and callers leave absolute URLs out.
 */
export function siteUrl(env: Record<string, string | undefined> = process.env): string | null {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  return vercel ? `https://${vercel.replace(/\/+$/, "")}` : null;
}
