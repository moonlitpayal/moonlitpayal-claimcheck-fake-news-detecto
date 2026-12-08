import type { IncomingMessage, ServerResponse } from 'http';
import { createApiApp } from '../server/createApiApp.ts';

const app = createApiApp({ normalizeToApiPrefix: true });

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const rawUrl = req.url || '/api';
  const parsed = new URL(rawUrl, 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__path');

  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__path');
    const qs = parsed.searchParams.toString();
    const cleanPath = rewrittenPath.replace(/^\/+/, '');
    req.url = `/api/${cleanPath}${qs ? `?${qs}` : ''}`;
  }

  return app(
    req as Parameters<typeof app>[0],
    res as Parameters<typeof app>[1],
  );
}
