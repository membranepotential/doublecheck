import type { components } from './schema';

type StreamingRegions = components['schemas']['StreamingSupportedRegions'];
const validRegions: readonly StreamingRegions[] = [
  'us-west',
  'eu-west',
] as const;

function isStreamingRegion(region: string): region is StreamingRegions {
  return validRegions.includes(region as StreamingRegions);
}

export function getRegion(): StreamingRegions {
  const region = process.env?.GLADIA_REGION ?? 'eu-west';
  if (!isStreamingRegion(region)) {
    throw new Error(`Invalid GLADIA_REGION: ${region}`);
  }
  return region;
}

export function getCallbackURL(
  path: string,
  sessionId: string,
  transcriptionId: string,
): string {
  if (!process.env.CONVEX_SITE_URL) {
    throw new Error('CONVEX_SITE_URL is not set in environment variables');
  }

  const params = new URLSearchParams({
    session: sessionId,
    transcription: transcriptionId,
  });
  const url = new URL(
    `/transcription/${path}?${params}`,
    process.env.CONVEX_SITE_URL,
  );
  return url.toString();
}
