/**
 * Session Name Generator
 * Generates unique, playful, and memorable names for fact-checking sessions
 */

const ADJECTIVES = [
  'Sneaky',
  'Brilliant',
  'Curious',
  'Witty',
  'Sharp',
  'Clever',
  'Mystic',
  'Swift',
  'Bold',
  'Keen',
  'Wise',
  'Crafty',
  'Nimble',
  'Bright',
  'Sly',
  'Quick',
  'Smart',
  'Fierce',
  'Daring',
  'Savvy',
];

const NOUNS = [
  'Detective',
  'Sleuth',
  'Falcon',
  'Owl',
  'Fox',
  'Magnifier',
  'Scanner',
  'Probe',
  'Tracker',
  'Hunter',
  'Seeker',
  'Explorer',
  'Investigator',
  'Agent',
  'Scout',
  'Sherlock',
  'Watson',
  'Hawk',
  'Eagle',
  'Hound',
];

const SUFFIXES = [
  'Mission',
  'Journey',
  'Adventure',
  'Investigation',
  'Discovery',
  'Expedition',
  'Operation',
  'Quest',
  'Hunt',
  'Search',
  'Case',
  'Analysis',
  'Study',
  'Inquiry',
  'Pursuit',
  'Survey',
  'Examination',
  'Review',
  'Check',
  'Audit',
];

/**
 * Generates a simple hash from a string for consistent randomness
 */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Generates a deterministic random session name based on session ID
 * This ensures the same session ID always generates the same name
 */
export function generateSessionName(sessionId: string): string {
  const hash = simpleHash(sessionId);

  // Use different parts of the hash for each word component
  const adjIndex = hash % ADJECTIVES.length;
  const nounIndex = Math.floor(hash / ADJECTIVES.length) % NOUNS.length;
  const suffixIndex =
    Math.floor(hash / (ADJECTIVES.length * NOUNS.length)) % SUFFIXES.length;

  const adjective = ADJECTIVES[adjIndex];
  const noun = NOUNS[nounIndex];
  const suffix = SUFFIXES[suffixIndex];

  return `${adjective} ${noun} ${suffix}`;
}

/**
 * Generates a random session name (non-deterministic)
 * Useful for preview purposes or when session ID is not available
 */
export function generateRandomSessionName(): string {
  const randomAdjective =
    ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const randomNoun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const randomSuffix = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];

  return `${randomAdjective} ${randomNoun} ${randomSuffix}`;
}

/**
 * Get a fallback name for legacy sessions without generated names
 */
export function getLegacySessionName(creationTime: number): string {
  const date = new Date(creationTime);
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return `Session from ${formattedDate} at ${formattedTime}`;
}
