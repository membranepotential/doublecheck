import * as fs from "fs";

interface Caption {
  _creationTime?: number;
  _id?: string;
  session: string;
  transcription?: string;
  utterance?: string;
  final: boolean;
  start: number;
  end: number;
  language?: string;
  text: string;
}

interface Check {
  factual: "confirmed" | "refuted" | "uncertain";
  conclusion: string;
  sources: {
    url: string;
    summary: string;
    corroboration: "confirms" | "refutes" | "uncertain";
  }[];
}

interface Statement {
  _creationTime?: number;
  _id?: string;
  session: string;
  claim: string;
  topic: string;
  check?: Check;
}

export function* iterCaptions(path: string): Generator<Caption> {
  const fileContent = fs.readFileSync(path, "utf-8");
  const captions: Caption[] = JSON.parse(fileContent).captions;
  yield* captions;
}

export function* iterStatements(path: string): Generator<Statement> {
  const fileContent = fs.readFileSync(path, "utf-8");
  const statements: Statement[] = JSON.parse(fileContent).statements;
  yield* statements;
}
