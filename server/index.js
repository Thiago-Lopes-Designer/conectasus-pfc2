import { database } from './db.js';
import { createApp } from './app.js';

const db = database();
const port = Number(process.env.PORT || 3000);
const server = createApp(db, {
  secureCookies: process.env.COOKIE_SECURE === 'true',
  trustProxy: Number(process.env.TRUST_PROXY_HOPS || 0)
}).listen(port, '0.0.0.0', () => console.log('ConectaSUS+ disponível na porta', port));

for (const signal of ['SIGTERM','SIGINT']) {
  process.once(signal, () => server.close(() => db.end().catch(console.error)));
}
