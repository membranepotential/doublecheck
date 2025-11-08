import { ConvexClient } from "convex/browser";
import { CONVEX_URL } from "./config.js";
import { AuthManager } from "./auth.js";
import { SessionManager } from "./session.js";
import { AudioStreamer } from "./audio.js";
import { UpdatesListener } from "./updates.js";
import type { ClientResult } from "./types.js";
import type { DoubleCheckUI } from "./ui.js";

export class DoubleCheckClient {
  private client: ConvexClient;
  private authManager: AuthManager;
  private sessionManager: SessionManager;
  private audioStreamer: AudioStreamer;
  private updatesListener: UpdatesListener;
  private ui?: DoubleCheckUI;

  constructor(ui?: DoubleCheckUI) {
    this.client = new ConvexClient(CONVEX_URL);
    this.authManager = new AuthManager();
    this.sessionManager = new SessionManager(this.client);
    this.audioStreamer = new AudioStreamer();
    this.updatesListener = new UpdatesListener(this.client, ui);
    this.ui = ui;
  }

  async authenticate(email: string, password: string): Promise<void> {
    this.ui?.setStatus("🔐 Authenticating...", "cyan");
    const token = await this.authManager.authenticate(email, password);
    this.client.setAuth(async () => token);
    this.ui?.setStatus("✅ Authenticated successfully", "green");
  }

  async run(
    audioFilePath: string,
    outputPath?: string,
    speed: number = 1.0,
  ): Promise<ClientResult> {
    try {
      // Create session
      this.ui?.setStatus("📝 Creating session...", "cyan");
      const sessionId = await this.sessionManager.createSession();
      this.ui?.setStatus(`✅ Session created: ${sessionId}`, "green");

      // Create transcription
      this.ui?.setStatus("🎙️  Creating transcription...", "cyan");
      await this.sessionManager.createTranscription(sessionId);
      this.ui?.setStatus("✅ Transcription initialized", "green");

      // Start listening for updates with incremental saves
      // (Do this BEFORE getting WebSocket URL to avoid status corruption)
      const listenPromise = this.updatesListener.listen(sessionId, outputPath);

      // Get WebSocket URL
      const websocketUrl = await this.sessionManager.getWebSocketUrl(sessionId);

      // Stream audio (don't update status to avoid UI corruption)
      await this.audioStreamer.streamAudio(audioFilePath, websocketUrl, speed);

      // Mark audio as completed so listener knows to wait for fact-checks
      this.ui?.setStatus(
        "🎬 Audio complete, waiting for fact-checks...",
        "yellow",
      );
      this.updatesListener.markAudioCompleted();

      // Wait for all statements to be fact-checked
      await listenPromise;

      // Build final result
      const result: ClientResult = {
        session: sessionId,
        captions: this.updatesListener.getCaptions(),
        statements: this.updatesListener.getStatements(),
      };

      this.ui?.setStatus("🏁 Processing complete!", "green");

      // Final write to ensure everything is saved
      if (outputPath) {
        const { writeFile } = await import("fs/promises");
        await writeFile(outputPath, JSON.stringify(result, null, 2));
        this.ui?.setStatus(`💾 Results saved to: ${outputPath}`, "green");
      }

      return result;
    } catch (error) {
      this.ui?.setStatus(`❌ Error: ${error}`, "red");
      throw error;
    } finally {
      await this.client.close();
    }
  }
}
