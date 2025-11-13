import client from './client';
import config from './config';
import type { InitStreamingResponse } from './types';
import { getCallbackURL, getRegion } from './utils';

export async function initiate(
  sessionId: string,
  transcriptionId: string,
): Promise<InitStreamingResponse> {
  const { data, error } = await client.POST(`/v2/live`, {
    params: {
      query: { region: getRegion() },
    },
    body: {
      endpointing: config.endpointing,
      maximum_duration_without_endpointing:
        config.maximumDurationWithoutEndpointing,
      language_config: {
        code_switching: config.codeSwitching,
        languages: config.languages,
      },
      pre_processing: {
        audio_enhancer: config.audioEnhancer,
        speech_threshold: config.speechThreshold,
      },
      post_processing: {
        chapterization: config.chapterization,
      },
      encoding: 'wav/pcm',
      sample_rate: 16000,
      bit_depth: 16,
      channels: 1,
      custom_metadata: {
        sessionId,
        transcriptionId,
      },
      messages_config: {
        receive_partial_transcripts: false,
        receive_final_transcripts: false,
        receive_speech_events: false,
        receive_pre_processing_events: false,
        receive_realtime_processing_events: false,
        receive_post_processing_events: false,
        receive_acknowledgments: false,
        receive_errors: false,
        receive_lifecycle_events: false,
      },
      callback: true,
      callback_config: {
        url: getCallbackURL('live', sessionId, transcriptionId),
        receive_partial_transcripts: false,
        receive_final_transcripts: true,
        receive_speech_events: false,
        receive_pre_processing_events: false,
        receive_realtime_processing_events: false,
        receive_post_processing_events: false,
        receive_acknowledgments: false,
        receive_errors: false,
        receive_lifecycle_events: true,
      },
    },
  });

  if (error) {
    throw new Error(
      `Failed to create gladia session: ${error.statusCode}: ${error.message}`,
    );
  }

  return data;
}

export async function get(id: string) {
  const { data, error } = await client.GET('/v2/live/{id}', {
    params: { path: { id } },
  });

  if (error) {
    throw new Error(
      `Failed to get transcription: ${error.statusCode}: ${error.message}`,
    );
  }

  return data;
}
