import type { DoubleCheckUI } from "./ui.js";

/**
 * Logger interface for consistent logging across the application
 */
export interface Logger {
  info(message: string): void;
  error(message: string, error?: Error): void;
  warn(message: string): void;
  success(message: string): void;
}

/**
 * Console-based logger for --no-ui mode
 */
export class ConsoleLogger implements Logger {
  info(message: string): void {
    console.log(message);
  }

  error(message: string, error?: Error): void {
    console.error(message);
    if (error) {
      console.error(error);
    }
  }

  warn(message: string): void {
    console.warn(message);
  }

  success(message: string): void {
    console.log(message);
  }
}

/**
 * UI-based logger for terminal UI mode
 */
export class UILogger implements Logger {
  constructor(private ui: DoubleCheckUI) {}

  info(message: string): void {
    this.ui.setStatus(message, "cyan");
  }

  error(message: string, error?: Error): void {
    const fullMessage = error ? `${message}: ${error.message}` : message;
    this.ui.setStatus(`❌ ${fullMessage}`, "red");
  }

  warn(message: string): void {
    this.ui.setStatus(message, "yellow");
  }

  success(message: string): void {
    this.ui.setStatus(message, "green");
  }
}

/**
 * Silent logger for testing or when logging is disabled
 */
export class SilentLogger implements Logger {
  info(_message: string): void {}
  error(_message: string, _error?: Error): void {}
  warn(_message: string): void {}
  success(_message: string): void {}
}

/**
 * Factory function to create the appropriate logger
 */
export function createLogger(ui?: DoubleCheckUI): Logger {
  if (ui) {
    return new UILogger(ui);
  }
  return new ConsoleLogger();
}
