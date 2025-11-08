import type { ConvexClient } from "convex/browser";
import { api } from "../../app-convex/src/convex/_generated/api.js";
import type { Id } from "../../app-convex/src/convex/_generated/dataModel.js";
import type { Session } from "./types.js";
import { SESSION_CHECK } from "./constants.js";
import { SessionError, TimeoutError } from "./errors.js";

export class SessionManager {
  constructor(private client: ConvexClient) {}

  async createSession(): Promise<Id<"sessions">> {
    const sessionId = (await this.client.mutation(api.session.create, {
      sourceType: "live",
    })) as Id<"sessions">;

    return sessionId;
  }

  async createTranscription(sessionId: Id<"sessions">): Promise<void> {
    await this.client.mutation(api.transcribe.live.create, {
      sessionId,
    });

    // Wait for transcription to be initialized and get WebSocket URL
    let attempts = 0;
    while (attempts < SESSION_CHECK.MAX_ATTEMPTS) {
      const session = (await this.client.query(api.session.view, {
        sessionId,
      })) as Session;

      if (session.websocket) {
        return;
      }

      await new Promise((resolve) =>
        setTimeout(resolve, SESSION_CHECK.INTERVAL_MS),
      );
      attempts++;
    }

    throw new TimeoutError("Timeout waiting for transcription initialization", {
      sessionId,
      timeoutMs: SESSION_CHECK.TIMEOUT_MS,
      attempts: SESSION_CHECK.MAX_ATTEMPTS,
    });
  }

  async getWebSocketUrl(sessionId: Id<"sessions">): Promise<string> {
    const session = (await this.client.query(api.session.view, {
      sessionId,
    })) as Session;

    if (!session.websocket) {
      throw new SessionError("WebSocket URL not available", {
        sessionId,
        sessionState: session.state,
      });
    }

    return session.websocket;
  }
}
