import { httpRouter } from 'convex/server';
import { authComponent, createAuth } from './auth';
import { gladiaCallback } from './caption';

const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

http.route({ path: '/transcription', method: 'POST', handler: gladiaCallback });

export default http;
