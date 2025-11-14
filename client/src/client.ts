import { ConvexClient } from "convex/browser";
import { CONVEX_URL } from "./config.js";
import { AuthManager } from "./auth.js";
import { SessionManager } from "./session.js";
import { AudioStreamer } from "./audio.js";
import { UpdatesListener } from "./updates.js";
import type { ClientResult } from "./types.js";
import type { DoubleCheckUI } from "./ui.js";
import { createLogger, type Logger } from "./logger.js";

export class DoubleCheckClient {
  private client: ConvexClient;
  private authManager: AuthManager;
  private sessionManager: SessionManager;
  private audioStreamer: AudioStreamer;
  private updatesListener: UpdatesListener;
  private ui?: DoubleCheckUI;
  private logger: Logger;

  constructor(ui?: DoubleCheckUI) {
    this.client = new ConvexClient(CONVEX_URL);
    this.authManager = new AuthManager();
    this.sessionManager = new SessionManager(this.client);
    this.audioStreamer = new AudioStreamer();
    this.updatesListener = new UpdatesListener(this.client, ui);
    this.ui = ui;
    this.logger = createLogger(ui);
  }

  /**
   * Clean up all resources including WebSocket connections
   */
  cleanup() {
    this.audioStreamer.cleanup();
  }

  async authenticate(email: string, password: string): Promise<void> {
    this.logger.info("🔐 Authenticating...");
    const token = await this.authManager.authenticate(email, password);
    this.client.setAuth(async () => token);
    this.logger.success("✅ Authenticated successfully");
  }

  async run(
    audioFilePath: string,
    outputPath?: string,
    speed: number = 1.0,
  ): Promise<ClientResult> {
    try {
      // Create session
      this.logger.info("📝 Creating session...");
      const sessionId = await this.sessionManager.createSession();
      this.logger.success(`✅ Session created: ${sessionId}`);

      // Create transcription
      this.logger.info("🎙️  Creating transcription...");
      await this.sessionManager.createTranscription(sessionId);
      this.logger.success("✅ Transcription initialized");

      // Start listening for updates with incremental saves
      // (Do this BEFORE getting WebSocket URL to avoid status corruption)
      const listenPromise = this.updatesListener.listen(sessionId, outputPath);

      // Get WebSocket URL
      const websocketUrl = await this.sessionManager.getWebSocketUrl(sessionId);

      // Stream audio (don't update status to avoid UI corruption)
      await this.audioStreamer.streamAudio(audioFilePath, websocketUrl, speed);

      // Mark audio as completed so listener knows to wait for fact-checks
      this.logger.warn("🎬 Audio complete, waiting for fact-checks...");
      this.updatesListener.markAudioCompleted();

      // Wait for all statements to be fact-checked
      await listenPromise;

      // Build final result
      const result: ClientResult = {
        session: sessionId,
        captions: this.updatesListener.getCaptions(),
        statements: this.updatesListener.getStatements(),
      };

      this.logger.success("🏁 Processing complete!");

      // Final write to ensure everything is saved
      if (outputPath) {
        const { writeFile } = await import("fs/promises");
        await writeFile(outputPath, JSON.stringify(result, null, 2));
        this.logger.success(`💾 Results saved to: ${outputPath}`);
      }

      return result;
    } catch (error) {
      this.logger.error("Error during processing", error as Error);
      throw error;
    } finally {
      await this.client.close();
    }
  }
}
