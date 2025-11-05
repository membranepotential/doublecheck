import { httpAction } from './_generated/server';

import gladia from '../gladia';

export const upload = httpAction(async (ctx, request) => {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    return await gladia.uploadStream(request);
  } catch (error) {
    console.error('Error uploading file to Gladia:', error);
    return new Response(
      JSON.stringify({
        error: 'Failed to upload file',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );
  }
});
