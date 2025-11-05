import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from './schema';

export function getApiKey(): string {
  if (!process.env.GLADIA_API_KEY) {
    throw new Error('GLADIA_API_KEY is not set in environment variables');
  }
  return process.env.GLADIA_API_KEY;
}

const addApiKey: Middleware = {
  async onRequest({ request }) {
    request.headers.set('X-Gladia-Key', getApiKey());
  },
};

const client = createClient<paths>({
  baseUrl: 'https://api.gladia.io/',
});

client.use(addApiKey);

export default client;
