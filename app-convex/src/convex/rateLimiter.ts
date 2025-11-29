import { MINUTE, RateLimiter } from '@convex-dev/rate-limiter';
import { components } from './_generated/api';

export default new RateLimiter(components.rateLimiter, {
  // Run fact check at most n times per minute
  factCheck: {
    kind: 'token bucket',
    rate: 4,
    period: MINUTE,
  },
  // Update the session name at most once every n minutes,
  // and reserve 1 update in advance
  sessionNamer: {
    kind: 'token bucket',
    capacity: 1,
    maxReserved: 1,
    rate: 1,
    period: 10 * MINUTE,
  },
});
