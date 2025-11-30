export { AudioFrameSource } from './AudioFrameSource';
export { MicrophoneSource } from './MicrophoneSource';
export { FileSource } from './FileSource';

export type MicrophoneSelection = {
  type: 'microphone';
  playbackSpeed?: number;
};

export type FileSelection = {
  type: 'file';
  file: File | null;
  playbackSpeed?: number;
};

export type AudioSourceSelection = MicrophoneSelection | FileSelection;

export interface SessionConfiguration {
  audioSource: AudioSourceSelection;
}
