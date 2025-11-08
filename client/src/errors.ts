/**
 * Base error class for DoubleCheck client errors
 */
export class DoubleCheckError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly context?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "DoubleCheckError";
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Authentication-related errors
 */
export class AuthenticationError extends DoubleCheckError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, "AUTH_ERROR", context);
    this.name = "AuthenticationError";
  }
}

/**
 * Session creation/management errors
 */
export class SessionError extends DoubleCheckError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, "SESSION_ERROR", context);
    this.name = "SessionError";
  }
}

/**
 * Audio streaming errors
 */
export class AudioStreamError extends DoubleCheckError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, "AUDIO_ERROR", context);
    this.name = "AudioStreamError";
  }
}

/**
 * Timeout errors
 */
export class TimeoutError extends DoubleCheckError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, "TIMEOUT_ERROR", context);
    this.name = "TimeoutError";
  }
}

/**
 * File I/O errors
 */
export class FileError extends DoubleCheckError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, "FILE_ERROR", context);
    this.name = "FileError";
  }
}
