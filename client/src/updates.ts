import type { ConvexClient } from "convex/browser";
import { writeFile } from "fs/promises";
import { api } from "../../app-convex/src/convex/_generated/api.js";
import type { Id } from "../../app-convex/src/convex/_generated/dataModel.js";
import type { Session, Caption, Statement, ClientResult } from "./types.js";
import type { DoubleCheckUI } from "./ui.js";
import { TIMEOUTS } from "./constants.js";

export class UpdatesListener {
  private captions: Caption[] = [];
  private statements: Statement[] = [];
  private audioCompleted = false;
  private outputPath?: string;
  private seenCaptionIds = new Set<string>();
  private seenStatementIds = new Set<string>();

  constructor(
    private client: ConvexClient,
    private ui?: DoubleCheckUI,
  ) {}

  markAudioCompleted(): void {
    this.audioCompleted = true;
  }

  private async saveIncremental(sessionId: Id<"sessions">): Promise<void> {
    if (!this.outputPath) return;

    const result: ClientResult = {
      session: sessionId,
      transcription: undefined,
      captions: this.captions,
      statements: this.statements,
    };

    try {
      await writeFile(this.outputPath, JSON.stringify(result, null, 2));
    } catch (error) {
      // Silently fail to avoid corrupting UI
      // Error will be caught in final save
    }
  }

  private shouldComplete(session: Session): boolean {
    // Only proceed if audio is completed
    if (!this.audioCompleted) {
      return false;
    }

    // For live sessions, state will be 'paused' when done
    // For recording sessions, state will be 'completed'
    const sessionIsComplete =
      session.state === "completed" || session.state === "paused";

    if (!sessionIsComplete) {
      this.ui?.setStatus(
        `⏳ Session state: ${session.state}, waiting for completion...`,
        "yellow",
      );
      return false;
    }

    // If no statements, we're done
    if (session.statements.length === 0) {
      return true;
    }

    // Check if all statements are fact-checked
    return session.statements.every(
      (statement) => statement.check !== undefined,
    );
  }

  private async handleCaptionUpdate(
    captions: Caption[],
    sessionId: Id<"sessions">,
  ): Promise<void> {
    for (const caption of captions) {
      if (caption.final && !this.seenCaptionIds.has(caption._id)) {
        this.ui?.addCaption(caption.text);
        this.captions.push(caption);
        this.seenCaptionIds.add(caption._id);
        await this.saveIncremental(sessionId);
      }
    }
  }

  private async handleStatementUpdate(
    session: Session,
    sessionId: Id<"sessions">,
  ): Promise<void> {
    for (const statement of session.statements) {
      const isNew = !this.seenStatementIds.has(statement._id);
      const existingIndex = this.statements.findIndex(
        (s) => s._id === statement._id,
      );

      if (isNew) {
        // New statement
        this.ui?.addStatement(statement._id, statement.topic, statement.claim);
        if (statement.check) {
          this.ui?.updateStatementCheck(statement._id, statement.check.factual);
        }
        this.statements.push(statement);
        this.seenStatementIds.add(statement._id);
        await this.saveIncremental(sessionId);
      } else if (existingIndex >= 0) {
        // Existing statement - check if it got fact-checked
        const existing = this.statements[existingIndex];
        if (statement.check && !existing.check) {
          this.ui?.updateStatementCheck(statement._id, statement.check.factual);
          this.statements[existingIndex] = statement;
          await this.saveIncremental(sessionId);
        }
      }
    }
  }

  async listen(sessionId: Id<"sessions">, outputPath?: string): Promise<void> {
    this.outputPath = outputPath;

    return new Promise((resolve) => {
      let isCompleted = false;

      const completeListening = (
        unsubscribeSession: () => void,
        unsubscribeCaptions: () => void,
        message: string,
      ) => {
        if (isCompleted) return;
        isCompleted = true;

        this.ui?.setStatus(message, "green");
        setTimeout(() => {
          unsubscribeSession();
          unsubscribeCaptions();
          resolve();
        }, TIMEOUTS.COMPLETION_DELAY);
      };

      // Subscribe to session updates (includes statements)
      const unsubscribeSession = this.client.onUpdate(
        api.session.view,
        { sessionId },
        async (session: Session) => {
          // Process statements
          await this.handleStatementUpdate(session, sessionId);

          // Check if we're done
          if (this.shouldComplete(session)) {
            const message =
              session.statements.length === 0
                ? "✅ No statements to fact-check"
                : `✅ All ${session.statements.length} statements have been fact-checked`;
            completeListening(unsubscribeSession, unsubscribeCaptions, message);
          }
        },
      );

      // Subscribe to captions
      const unsubscribeCaptions = this.client.onUpdate(
        api.caption.recent,
        { session: sessionId, n: 100 },
        async (captions: Caption[]) => {
          await this.handleCaptionUpdate(captions, sessionId);
        },
      );
    });
  }

  getCaptions(): Caption[] {
    return this.captions;
  }

  getStatements(): Statement[] {
    return this.statements;
  }
}
