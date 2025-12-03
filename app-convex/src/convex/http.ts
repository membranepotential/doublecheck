import { httpRouter } from 'convex/server';
import { authComponent, createAuth } from './auth';
import { callback as liveCallback } from './transcribe/live';

const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

http.route({
  path: '/transcription/live',
  method: 'POST',
  handler: liveCallback,
});

export default http;
