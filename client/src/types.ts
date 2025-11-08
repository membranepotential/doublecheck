import type { Id } from "../../../app-convex/src/convex/_generated/dataModel.js";

export interface AuthResponse {
  token?: string;
  session?: {
    token: string;
  };
}

export interface Session {
  _id: Id<"sessions">;
  websocket?: string;
  state: "running" | "paused" | "waiting" | "transcribing" | "completed";
  statements: Statement[];
}

export interface Caption {
  _id: Id<"captions">;
  session: Id<"sessions">;
  text: string;
  start: number;
  end: number;
  final: boolean;
}

export interface Statement {
  _id: Id<"statements">;
  session: Id<"sessions">;
  topic: string;
  claim: string;
  check?: {
    factual: "confirmed" | "refuted" | "uncertain";
    conclusion: string;
    sources: Array<{
      url: string;
      summary: string;
      corroboration: "confirms" | "refutes" | "uncertain";
    }>;
  };
}

export interface ClientResult {
  session: Id<"sessions">;
  transcription?: Id<"transcriptions">;
  captions: Caption[];
  statements: Statement[];
}
