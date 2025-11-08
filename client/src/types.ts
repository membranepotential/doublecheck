import type { Id } from "../../app-convex/src/convex/_generated/dataModel.js";

export interface AuthResponse {
  token?: string;
  session?: {
    token: string;
  };
}

// Session state as discriminated union for type safety
export type SessionState =
  | "running"
  | "paused"
  | "waiting"
  | "transcribing"
  | "completed";

export interface Session {
  _id: Id<"sessions">;
  websocket?: string;
  state: SessionState;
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

// Fact check corroboration type
export type Corroboration = "confirms" | "refutes" | "uncertain";

// Fact check factual status type
export type FactualStatus = "confirmed" | "refuted" | "uncertain";

// Source interface
export interface Source {
  url: string;
  summary: string;
  corroboration: Corroboration;
}

// Fact check result
export interface FactCheck {
  factual: FactualStatus;
  conclusion: string;
  sources: Source[];
}

export interface Statement {
  _id: Id<"statements">;
  session: Id<"sessions">;
  topic: string;
  claim: string;
  check?: FactCheck;
}

export interface ClientResult {
  session: Id<"sessions">;
  transcription?: Id<"transcriptions">;
  captions: Caption[];
  statements: Statement[];
}
