import config from './config';
import { getApiKey, getCallbackURL } from './util';

type GladiaRealTimeInitiateResponse = {
  id: string;
  created_at: string;
  url: string;
};

export async function initiate(sessionId: string, transcriptionId: string) {
  const headers = new Headers({
    'Content-Type': 'application/json',
    'X-Gladia-Key': getApiKey(),
  });
  const response = await fetch(
    `https://api.gladia.io/v2/live?region=${config.region}`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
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
          receive_realtime_processing_events: false,
          receive_acknowledgments: false,
        },
        callback: true,
        callback_config: {
          url: getCallbackURL(sessionId, transcriptionId),
          receive_partial_transcripts: false,
          receive_final_transcripts: true,
          receive_realtime_processing_events: false,
          receive_acknowledgments: false,
          receive_lifecycle_events: true,
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to create gladia session: ${response.status}: ${(await response.text()) || response.statusText}`,
    );
  }

  return response.json() as Promise<GladiaRealTimeInitiateResponse>;
}

export async function get(id: string) {
  const headers = new Headers({ 'X-Gladia-Key': getApiKey() });
  const response = await fetch(`https://api.gladia.io/v2/live/${id}`, {
    headers,
  });

  if (!response.ok) {
    throw new Error(
      `Failed to get gladia session: ${response.status}: ${(await response.text()) || response.statusText}`,
    );
  }

  return response.json();
}
