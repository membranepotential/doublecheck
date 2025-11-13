import client, { getApiKey } from './client';
import config from './config';
import type { AudioUploadResponse } from './types';
import { getCallbackURL } from './utils';

export async function upload(
  audio: File,
  contentType?: string,
): Promise<AudioUploadResponse> {
  const { data } = await client.POST('/v2/upload', {
    headers: {
      'Content-Type': contentType || 'multipart/form-data',
    },
    body: { audio },
    bodySerializer(body) {
      if ('audio' in body && body.audio) {
        const formData = new FormData();
        formData.append('audio', body.audio);
        return formData;
      }
      throw new Error('No audio file or URL provided for upload');
    },
  });

  if (!data) {
    throw new Error('Failed to upload audio file to Gladia');
  }

  return data;
}

export async function uploadStream(request: Request) {
  const contentType = request.headers.get('content-type');
  if (!contentType || !contentType.includes('multipart/form-data')) {
    return new Response('Invalid content type', { status: 400 });
  }

  if (!request.body) {
    return new Response('Request body is empty', { status: 400 });
  }

  return await fetch('https://api.gladia.io/v2/upload', {
    method: 'POST',
    headers: {
      'Content-Type': contentType,
      'X-Gladia-Key': getApiKey(),
    },
    body: request.body,
  });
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
        languages: config.languages,
        code_switching: config.codeSwitching,
      },
      custom_metadata: {
        sessionId,
        transcriptionId,
      },
      callback: true,
      callback_config: {
        url: getCallbackURL('recorded', sessionId, transcriptionId),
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
