import type { ConvexClient } from "convex/browser";
import { writeFile } from "fs/promises";
import { api } from "../../../app-convex/src/convex/_generated/api.js";
import type { Id } from "../../../app-convex/src/convex/_generated/dataModel.js";
import type { Session, Caption, Statement, ClientResult } from "./types.js";
import type { DoubleCheckUI } from "./ui.js";

export class UpdatesListener {
  private captions: Caption[] = [];
  private statements: Statement[] = [];
  private audioCompleted = false;
  private outputPath?: string;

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

  async listen(sessionId: Id<"sessions">, outputPath?: string): Promise<void> {
    this.outputPath = outputPath;

    return new Promise((resolve) => {
      const seenCaptionIds = new Set<string>();
      const seenStatementIds = new Set<string>();
      let isCompleted = false;

      const checkIfAllDone = (session: Session) => {
        // Only proceed if audio is completed
        if (!this.audioCompleted) {
          return;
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
          return;
        }

        // If no statements, we're done
        if (session.statements.length === 0) {
          if (!isCompleted) {
            isCompleted = true;
            this.ui?.setStatus("✅ No statements to fact-check", "green");
            setTimeout(() => {
              unsubscribeSession();
              unsubscribeCaptions();
              resolve();
            }, 1000);
          }
          return;
        }

        // Check if all statements are fact-checked
        const allStatementsChecked = session.statements.every(
          (statement) => statement.check !== undefined,
        );

        if (allStatementsChecked) {
          if (!isCompleted) {
            isCompleted = true;
            const checkedCount = session.statements.length;
            this.ui?.setStatus(
              `✅ All ${checkedCount} statements have been fact-checked`,
              "green",
            );
            setTimeout(() => {
              unsubscribeSession();
              unsubscribeCaptions();
              resolve();
            }, 1000);
          }
        }
      };

      // Subscribe to session updates (includes statements)
      const unsubscribeSession = this.client.onUpdate(
        api.session.view,
        { sessionId },
        async (session: Session) => {
          // Process statements
          for (const statement of session.statements) {
            const isNew = !seenStatementIds.has(statement._id);
            const existingIndex = this.statements.findIndex(
              (s) => s._id === statement._id,
            );

            if (isNew) {
              // New statement
              this.ui?.addStatement(
                statement._id,
                statement.topic,
                statement.claim,
              );
              if (statement.check) {
                this.ui?.updateStatementCheck(
                  statement._id,
                  statement.check.factual,
                );
              }
              this.statements.push(statement);
              seenStatementIds.add(statement._id);
              await this.saveIncremental(sessionId);
            } else if (existingIndex >= 0) {
              // Existing statement - check if it got fact-checked
              const existing = this.statements[existingIndex];
              if (statement.check && !existing.check) {
                this.ui?.updateStatementCheck(
                  statement._id,
                  statement.check.factual,
                );
                this.statements[existingIndex] = statement;
                await this.saveIncremental(sessionId);
              }
            }
          }

          // Check if we're done
          checkIfAllDone(session);
        },
      );

      // Subscribe to captions
      const unsubscribeCaptions = this.client.onUpdate(
        api.caption.recent,
        { session: sessionId, n: 100 },
        async (captions: Caption[]) => {
          // Process captions - track by ID to avoid duplicates
          for (const caption of captions) {
            if (caption.final && !seenCaptionIds.has(caption._id)) {
              this.ui?.addCaption(caption.text);
              this.captions.push(caption);
              seenCaptionIds.add(caption._id);
              await this.saveIncremental(sessionId);
            }
          }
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
