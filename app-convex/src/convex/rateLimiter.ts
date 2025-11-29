import { MINUTE, RateLimiter, SECOND } from '@convex-dev/rate-limiter';
import { components } from './_generated/api';

export default new RateLimiter(components.rateLimiter, {
  // Run at most 1 statement extraction and schedule at most 1 more
  statementExtraction: {
    kind: 'token bucket',
    capacity: 1,
    maxReserved: 1,
    rate: 1,
    period: 5 * SECOND,
  },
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
