// Timeout configurations (in milliseconds)
export const TIMEOUTS = {
  WEBSOCKET_INIT: 15000, // 15 seconds to initialize WebSocket
  WEBSOCKET_CLOSE_DELAY: 1000, // 1 second delay before closing WebSocket
  COMPLETION_DELAY: 1000, // 1 second delay before resolving completion
} as const;

// Polling intervals (in milliseconds)
export const POLL_INTERVALS = {
  SESSION_CHECK: 500, // Poll every 500ms for session WebSocket URL
  UI_RENDER: 100, // Render UI every 100ms
} as const;

// Audio streaming configuration
export const AUDIO = {
  SAMPLE_RATE: 16000, // 16kHz
  CHANNELS: 1, // Mono
  FORMAT: "s16le" as const, // 16-bit signed little-endian PCM
} as const;

// Speed constraints
export const SPEED = {
  MIN: 0.1,
  MAX: 10,
} as const;

// Derived constants
export const SESSION_CHECK = {
  MAX_ATTEMPTS: Math.ceil(
    TIMEOUTS.WEBSOCKET_INIT / POLL_INTERVALS.SESSION_CHECK,
  ),
  INTERVAL_MS: POLL_INTERVALS.SESSION_CHECK,
  TIMEOUT_MS: TIMEOUTS.WEBSOCKET_INIT,
} as const;
