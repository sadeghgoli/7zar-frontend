/** Backend API base URL (NestJS on server.7zar.ir). */
export function getBackendUrl() {
  return (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/$/, '');
}

export function backendUrl(path) {
  const base = getBackendUrl();
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}
