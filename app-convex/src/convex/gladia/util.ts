export function getApiKey(): string {
  if (!process.env.GLADIA_API_KEY) {
    throw new Error('GLADIA_API_KEY is not set in environment variables');
  }
  return process.env.GLADIA_API_KEY;
}

export function getCallbackURL(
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
  const url = new URL(`/transcription?${params}`, process.env.CONVEX_SITE_URL);
  return url.toString();
}
