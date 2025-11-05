import { httpRouter } from 'convex/server';
import { authComponent, createAuth } from './auth';
import { callback as liveCallback } from './transcribe/live';
import { callback as recordedCallback } from './transcribe/recording';
import { upload } from './upload';

const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

http.route({
  path: '/transcription/live',
  method: 'POST',
  handler: liveCallback,
});

http.route({
  path: '/transcription/recorded',
  method: 'POST',
  handler: recordedCallback,
});

http.route({
  path: '/upload',
  method: 'POST',
  handler: upload,
});

export default http;
