import serverless from 'serverless-http';
import { createApiApp } from '../../server/createApiApp.ts';

const app = createApiApp({ normalizeToApiPrefix: true });

export const handler = serverless(app);
