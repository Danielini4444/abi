import { env } from './env.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(env.API_PORT, () => {
  console.log(`[api] listening on http://localhost:${env.API_PORT}`);
  console.log(`[api] health: http://localhost:${env.API_PORT}/api/health`);
});
