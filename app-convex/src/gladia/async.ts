import config from './config';
import client from './client';
import { getCallbackURL } from './utils';

export async function upload(audio: File) {
  const { data } = await client.POST('/v2/upload', {
    body: { audio },
  });

  if (!data) {
    throw new Error('Failed to upload audio file to Gladia');
  }

  return data;
}

export async function initiate(
  sessionId: string,
  transcriptionId: string,
  audio: string | File,
) {
  if (audio instanceof File) {
    const result = await upload(audio);
    audio = result.audio_url;
  }

  const { data, error } = await client.POST('/v2/pre-recorded', {
    body: {
      audio_url: audio,
      language_config: {
        code_switching: config.codeSwitching,
        languages: config.languages,
      },
      custom_metadata: {
        sessionId,
        transcriptionId,
      },
      callback: true,
      callback_config: {
        url: getCallbackURL(sessionId, transcriptionId),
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
  const { data, error } = await client.GET('/v2/pre-recorded/{id}', {
    params: { path: { id } },
  });

  if (error) {
    throw new Error(
      `Failed to get gladia session: ${error.statusCode}: ${error.message}`,
    );
  }

  return data;
}
