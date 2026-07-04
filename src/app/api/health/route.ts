export const dynamic = "force-dynamic";

export async function GET() {
  // Simple health check without DB dependency
  return Response.json({ ok: true, timestamp: new Date().toISOString() });
}
