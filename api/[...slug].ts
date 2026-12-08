import { createApiApp } from '../server/createApiApp.ts';

const app = createApiApp({ normalizeToApiPrefix: true });

export default app;
