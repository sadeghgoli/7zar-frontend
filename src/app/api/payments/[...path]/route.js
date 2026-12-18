import { proxyToBackend } from "@/lib/api/proxyRoute";

/**
 * Catch-all proxy for NestJS `/payments/*` endpoints.
 * Forwards method, query string, body and Authorization header.
 */
async function handler(request, context) {
  const resolved = await context.params;
  const rawPath = resolved?.path;
  const segments = Array.isArray(rawPath) ? rawPath : rawPath ? [rawPath] : [];
  const backendPath = `/payments${segments.length ? `/${segments.map((s) => encodeURIComponent(String(s))).join("/")}` : ""}`;

  return proxyToBackend(request, {
    backendPath,
    method: request.method,
    queryFromRequest: true,
  });
}

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
};
