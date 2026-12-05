import { prisma } from "@/lib/prisma";

// Health check for Render and for the keep-awake pinger (e.g. cron-job.org
// every 10 minutes). It touches the database too (which also keeps a free
// Supabase project from pausing), but never makes the pinger wait or fail
// because of it: the database gets at most 5 seconds, and the answer is
// always 200 so the pinger keeps counting the site as up (a pinger that sees
// errors or timeouts stops itself). Render's own health check uses ?strict=1,
// which answers 503 when the database is down.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const strict = new URL(request.url).searchParams.has("strict");
  const db = await Promise.race([
    prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false),
    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 5000)),
  ]);
  return Response.json(
    { ok: true, db },
    { status: strict && !db ? 503 : 200, headers: { "Cache-Control": "no-store" } }
  );
}
