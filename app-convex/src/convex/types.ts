import type { Doc } from './_generated/dataModel';

export type { User } from './auth';

export type Session = Doc<'sessions'>;
export type Transcription = Doc<'transcriptions'>;
export type Caption = Doc<'captions'>;
export type Statement = Doc<'statements'>;
export type Credit = Doc<'credits'>;
export type Usage = Doc<'usage'>;

export type FactCheck = NonNullable<Doc<'statements'>['check']>;

export type { StatementView, SessionView } from './session/view';
