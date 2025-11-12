import * as fs from "fs";

// The captions type matching the schema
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

export function* iterCaptions(path: string): Generator<Caption> {
  const fileContent = fs.readFileSync(path, "utf-8");
  const captions: Caption[] = JSON.parse(fileContent).captions;

  for (const caption of captions) {
    yield caption;
  }
}
