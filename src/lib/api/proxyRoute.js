import { NextResponse } from 'next/server';
import { backendUrl } from './backend';

const SERVER_ERROR = { success: false, message: 'خطای ارتباط با سرور' };

async function readJsonSafe(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

/**
 * Proxy an incoming Route Handler request to the Nest backend.
 */
export async function proxyToBackend(request, options) {
  const {
    backendPath,
    method,
    params,
    requireAuth = false,
    queryFromRequest = true,
  } = options;

  try {
    const auth = request.headers.get('authorization');
    if (requireAuth && !auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let path = backendPath;
    if (params) {
      const resolved = await params;
      for (const [key, value] of Object.entries(resolved)) {
        path = path.replace(`:${key}`, encodeURIComponent(String(value)));
      }
    }

    const url = new URL(backendUrl(path));
    if (queryFromRequest && request.url) {
      const incoming = new URL(request.url);
      incoming.searchParams.forEach((value, key) => url.searchParams.set(key, value));
    }

    const headers = { Accept: 'application/json' };
    if (auth) headers.Authorization = auth;

    const verb = method || request.method;
    const init = { method: verb, headers, cache: 'no-store' };

    if (verb !== 'GET' && verb !== 'HEAD') {
      headers['Content-Type'] = request.headers.get('content-type') || 'application/json';
      init.body = await request.text();
    }

    const res = await fetch(url.toString(), init);
    const data = await readJsonSafe(res);
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(SERVER_ERROR, { status: 500 });
  }
}

/** Shorthand handlers for a fixed backend path. */
export function createProxyRoute(backendPath, options = {}) {
  const handler = (method) => async (request, context) =>
    proxyToBackend(request, {
      backendPath,
      method,
      params: context?.params,
      ...options,
    });

  return {
    GET: handler('GET'),
    POST: handler('POST'),
    PUT: handler('PUT'),
    PATCH: handler('PATCH'),
    DELETE: handler('DELETE'),
  };
}
