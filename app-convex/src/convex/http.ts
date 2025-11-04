import { httpRouter } from 'convex/server';
import { authComponent, createAuth } from './auth';
import { callback as transcriptionCallback } from './transcription';

const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

http.route({
  path: '/transcription',
  method: 'POST',
  handler: transcriptionCallback,
});

export default http;
