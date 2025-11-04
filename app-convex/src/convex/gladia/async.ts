import config from './config';
import { getApiKey, getCallbackURL } from './util';

type GladiaUploadResponse = {
  audio_url: string;
  audio_metadata: {
    id: string;
    filename: string;
    extension: string;
    size: number;
    audio_duration: number;
    number_of_channels: number;
    source?: string;
  };
};

export async function upload(audio: File): Promise<GladiaUploadResponse> {
  const headers = new Headers({ 'X-Gladia-Key': getApiKey() });
  const formData = new FormData();
  formData.append('audio', audio);
  const response = await fetch('https://api.gladia.io/v2/upload', {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!response.ok) {
    throw new Error(
      `Failed to upload audio file: ${response.status}: ${(await response.text()) || response.statusText}`,
    );
  }

  return await response.json();
}

export async function initiate(
  sessionId: string,
  transcriptionId: string,
  audio: string | File,
): Promise<string> {
  if (audio instanceof File) {
    const result = await upload(audio);
    audio = result.audio_url;
  }

  const headers = new Headers({
    'Content-Type': 'application/json',
    'X-Gladia-Key': getApiKey(),
  });

  const response = await fetch(
    `https://api.gladia.io/v2/pre-recorded?region=${config.region}`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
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
        },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to create gladia session: ${response.status}: ${(await response.text()) || response.statusText}`,
    );
  }

  const { id } = await response.json();
  return id;
}

export async function get(id: string) {
  const headers = new Headers({ 'X-Gladia-Key': getApiKey() });
  const response = await fetch(`https://api.gladia.io/v2/pre-recorded/${id}`, {
    headers,
  });

  if (!response.ok) {
    throw new Error(
      `Failed to get gladia session: ${response.status}: ${(await response.text()) || response.statusText}`,
    );
  }

  return response.json();
}
