/**
 * Wait for WebSocket buffer to clear below threshold
 */
export async function waitForBackpressure(
  ws: WebSocket,
  threshold: number = 1024 * 1024,
): Promise<void> {
  while (ws.bufferedAmount > threshold) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

/**
 * Send data over WebSocket with backpressure handling
 */
export async function sendWithBackpressure(
  ws: WebSocket,
  data: ArrayBuffer,
): Promise<void> {
  await waitForBackpressure(ws);
  ws.send(data);
}
