export async function create() {
  const headers: HeadersInit = new Headers({
    "Content-Type": "application/json",
    "X-Gladia-Key": process.env.GLADIO_API_KEY || "",
  });

  const response = await fetch("https://api.gladia.io/v2/live", {
    method: "POST",
    headers,
    body: JSON.stringify({
      encoding: "wav/pcm",
      sample_rate: 16000,
      bit_depth: 16,
      channels: 1,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to create gladio session: ${response.status}: ${(await response.text()) || response.statusText}`,
    );
  }

  const { id, url } = await response.json();
  return { id, websocket: url };
}
