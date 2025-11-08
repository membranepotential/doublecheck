import WebSocket from "ws";
import { spawn } from "child_process";
import { AUDIO, TIMEOUTS } from "./constants.js";
import { AudioStreamError } from "./errors.js";

export class AudioStreamer {
  async streamAudio(
    audioFilePath: string,
    websocketUrl: string,
    speed: number = 1.0,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(websocketUrl);
      let audioStarted = false;
      let ffmpegProcess: ReturnType<typeof spawn> | null = null;

      const closeWebSocket = () => {
        if (
          ws.readyState === WebSocket.OPEN ||
          ws.readyState === WebSocket.CONNECTING
        ) {
          ws.close(1000, "Transcription completed");
        }
      };

      const cleanup = (removeListeners = true) => {
        if (ffmpegProcess) {
          ffmpegProcess.kill();
        }
        closeWebSocket();
        if (removeListeners) {
          process.off("SIGINT", handleSignal);
          process.off("SIGTERM", handleSignal);
        }
      };

      ws.on("open", () => {
        // Start FFmpeg only after WebSocket is connected
        // Use real-time streaming to simulate live audio
        // Apply speed multiplier by using atempo filter and adjusting readrate
        const ffmpegArgs = [
          "-re", // Read input at native frame rate (real-time)
          "-readrate",
          speed.toString(), // Speed multiplier for reading
          "-i",
          audioFilePath,
          "-f",
          AUDIO.FORMAT, // 16-bit signed little-endian PCM
          "-ar",
          AUDIO.SAMPLE_RATE.toString(), // 16kHz sample rate
          "-ac",
          AUDIO.CHANNELS.toString(), // Mono
          "-",
        ];

        ffmpegProcess = spawn("ffmpeg", ffmpegArgs);

        ffmpegProcess.stdout?.on("data", (chunk: Buffer) => {
          audioStarted = true;
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(chunk);
          }
        });

        ffmpegProcess.stderr?.on("data", (data) => {
          // FFmpeg logs to stderr, we can ignore most of it
          // Don't log to avoid corrupting blessed UI
        });

        ffmpegProcess.on("close", (code) => {
          if (code === 0) {
            // Close WebSocket with code 1000 after audio is sent
            setTimeout(() => {
              cleanup();
              resolve();
            }, TIMEOUTS.WEBSOCKET_CLOSE_DELAY);
          } else {
            cleanup();
            reject(
              new AudioStreamError("FFmpeg process failed", {
                exitCode: code,
                audioFilePath,
              }),
            );
          }
        });

        ffmpegProcess.on("error", (error) => {
          cleanup();
          reject(
            new AudioStreamError("FFmpeg process error", {
              audioFilePath,
              originalError: error.message,
            }),
          );
        });
      });

      ws.on("error", (error) => {
        cleanup();
        reject(
          new AudioStreamError("WebSocket connection error", {
            websocketUrl,
            originalError: error.message,
          }),
        );
      });

      // Handle process termination signals
      const handleSignal = () => {
        cleanup(false); // Don't remove listeners during signal handling
        process.exit(0);
      };

      process.on("SIGINT", handleSignal);
      process.on("SIGTERM", handleSignal);
    });
  }
}
