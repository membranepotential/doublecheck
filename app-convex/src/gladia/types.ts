import type { components } from './schema';

export type AudioUploadResponse = components['schemas']['AudioUploadResponse'];
export type InitStreamingResponse =
  components['schemas']['InitStreamingResponse'];

type CallbackLiveAudioChunkAckMessage =
  components['schemas']['CallbackLiveAudioChunkAckMessage'];

type CallbackLiveEndRecordingMessage =
  components['schemas']['CallbackLiveEndRecordingMessage'];

type CallbackLiveEndSessionMessage =
  components['schemas']['CallbackLiveEndSessionMessage'];

type CallbackLiveTranslationMessage =
  components['schemas']['CallbackLiveTranslationMessage'];

type CallbackLiveNamedEntityRecognitionMessage =
  components['schemas']['CallbackLiveNamedEntityRecognitionMessage'];

type CallbackLivePostChapterizationMessage =
  components['schemas']['CallbackLivePostChapterizationMessage'];

type CallbackLivePostFinalTranscriptMessage =
  components['schemas']['CallbackLivePostFinalTranscriptMessage'];

type CallbackLivePostSummarizationMessage =
  components['schemas']['CallbackLivePostSummarizationMessage'];

type CallbackLivePostTranscriptMessage =
  components['schemas']['CallbackLivePostTranscriptMessage'];

type CallbackLiveSentimentAnalysisMessage =
  components['schemas']['CallbackLiveSentimentAnalysisMessage'];

type CallbackLiveStartRecordingMessage =
  components['schemas']['CallbackLiveStartRecordingMessage'];

type CallbackLiveStartSessionMessage =
  components['schemas']['CallbackLiveStartSessionMessage'];

type CallbackLiveStopRecordingAckMessage =
  components['schemas']['CallbackLiveStopRecordingAckMessage'];

type CallbackLiveTranscriptMessage =
  components['schemas']['CallbackLiveTranscriptMessage'];

type CallbackLiveSpeechStartMessage =
  components['schemas']['CallbackLiveSpeechStartMessage'];

type CallbackLiveSpeechEndMessage =
  components['schemas']['CallbackLiveSpeechEndMessage'];

export type CallbackLiveMessage =
  | CallbackLiveAudioChunkAckMessage
  | CallbackLiveEndRecordingMessage
  | CallbackLiveEndSessionMessage
  | CallbackLiveTranslationMessage
  | CallbackLiveNamedEntityRecognitionMessage
  | CallbackLivePostChapterizationMessage
  | CallbackLivePostFinalTranscriptMessage
  | CallbackLivePostSummarizationMessage
  | CallbackLivePostTranscriptMessage
  | CallbackLiveSentimentAnalysisMessage
  | CallbackLiveStartRecordingMessage
  | CallbackLiveStartSessionMessage
  | CallbackLiveStopRecordingAckMessage
  | CallbackLiveTranscriptMessage
  | CallbackLiveSpeechStartMessage
  | CallbackLiveSpeechEndMessage;

type CallbackTranscriptionSuccessPayload =
  components['schemas']['CallbackTranscriptionSuccessPayload'];
type CallbackTranscriptionErrorPayload =
  components['schemas']['CallbackTranscriptionErrorPayload'];

export type CallbackRecordedMessage =
  | CallbackTranscriptionSuccessPayload
  | CallbackTranscriptionErrorPayload;
