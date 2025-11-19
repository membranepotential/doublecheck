import { goto, invalidate } from '$app/navigation';
import { useConvexClient } from 'convex-svelte';
import { createContext } from 'svelte';

import { api } from '$convex/_generated/api';
import type { User } from '$convex/auth';

import { authClient } from './auth-client';
import { loader } from './loader.svelte';
import { modals } from './modals.svelte';

class DoubleCheckClient {
  private client: ReturnType<typeof useConvexClient> = useConvexClient();

  currentUser: User | null;

  constructor(_currentUser: () => User | null) {
    this.currentUser = $derived.by(_currentUser);
  }

  async login() {
    const result = await modals.open('auth');
    if (!result?.success) {
      return false;
    }

    await invalidate('auth:token');
    return true;
  }

  async logout() {
    await authClient.signOut();
    await invalidate('auth:token');
    await goto('/');
  }

  async sessionWizard() {
    return await modals.open('sessionWizard');
  }

  async startSession() {
    // TODO: if not signed in, first show session wizard then ask to sign in
    if (!this.currentUser) {
      const loginSuccess = await this.login();

      if (!loginSuccess) {
        return;
      }
    }

    const config = await this.sessionWizard();
    if (!config) {
      return;
    }

    try {
      loader.show(
        config.audioSource.type === 'microphone'
          ? 'Starting session...'
          : 'Processing audio file...',
      );

      // Create session
      const sourceType =
        config.audioSource.type === 'microphone' ? 'live' : 'recording';
      const sessionId = await this.client.mutation(api.session.create, {
        sourceType,
      });

      // Open session page
      await goto(`/session/${sessionId}`, { replaceState: false });

      // Start transcription
      await this.client.mutation(api.transcribe.live.create, {
        sessionId,
        playbackSpeed: config.audioSource.playbackSpeed,
      });
    } catch (error: any) {
      console.error('Error starting session:', error);

      // Check if error is a ConvexError about insufficient credits
      if (error.data?.message === 'Insufficient credits') {
        // TODO: Fetch balance in modal
        const result = await modals.open('insufficientCredits', {
          availableCredits: 0,
        });

        if (result?.action === 'redeem') {
          await modals.open('redeemCredits');
        }
      }
    } finally {
      loader.hide();
    }
  }
}

const [getDoubleCheckClientContext, setDoubleCheckClientContext] =
  createContext<DoubleCheckClient>();

export function createDoubleCheckClient(currentUser: () => User | null) {
  const client = new DoubleCheckClient(currentUser);
  setDoubleCheckClientContext(client);
}

export function useDoubleCheckClient() {
  return getDoubleCheckClientContext();
}
