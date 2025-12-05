import { defineApp } from 'convex/server';

import actionRetrier from '@convex-dev/action-retrier/convex.config.js';
import aggregate from '@convex-dev/aggregate/convex.config.js';
import migrations from '@convex-dev/migrations/convex.config';
import rateLimiter from '@convex-dev/rate-limiter/convex.config.js';
import betterAuth from './betterAuth/convex.config';
import synchronous from './synchronous/convex.config.js';

const app = defineApp();
app.use(betterAuth);
app.use(aggregate, { name: 'aggregateTranscriptionRuntime' });
app.use(rateLimiter);
app.use(actionRetrier);
app.use(synchronous);
app.use(migrations);

export default app;
