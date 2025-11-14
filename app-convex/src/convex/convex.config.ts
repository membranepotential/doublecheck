import { defineApp } from 'convex/server';

import agent from '@convex-dev/agent/convex.config';
import migrations from '@convex-dev/migrations/convex.config';
import rateLimiter from '@convex-dev/rate-limiter/convex.config.js';
import workflow from '@convex-dev/workflow/convex.config';
import betterAuth from './betterAuth/convex.config';

const app = defineApp();
app.use(betterAuth);
app.use(rateLimiter);
app.use(workflow);
app.use(agent);
app.use(migrations);

export default app;
