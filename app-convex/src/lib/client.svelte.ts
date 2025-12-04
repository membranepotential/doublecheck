import { goto, invalidate } from '$app/navigation';
import { useConvexClient, useQuery } from 'convex-svelte';
import { useAuth } from '@mmailaender/convex-better-auth-svelte/svelte';
import { createContext } from 'svelte';

import { resolve } from '$app/paths';
import { api } from '$convex/_generated/api';
import type { Id } from '$convex/_generated/dataModel';
import type { User } from '$convex/auth';
import type { SessionView } from '$convex/types';

import { ConvexError } from 'convex/values';
import { authClient } from './auth-client';
import { loader } from './loader.svelte';
import { modals } from './modals.svelte';
import { PaginatedCollection } from './pagination.svelte';

class DoubleCheckClient {
  private client = useConvexClient();

  private auth = useAuth();
  private isAuthenticated = $derived(this.auth.isAuthenticated);

  private _currentUser: User | null;
  private _balanceQuery = useQuery(api.credit.balance, {});

  sessions: PaginatedCollection<SessionView> | null = $state(null);

  constructor(currentUser: () => User | null) {
    this._currentUser = $derived.by(currentUser);

    $effect(() => {
      if (this.isAuthenticated) {
        this.sessions = new PaginatedCollection(api.session.list, {}, 10);

        return () => {
          this.sessions?.unsubscribe();
          this.sessions = null;
        };
      }
    });
  }

  get currentUser() {
    return this._currentUser;
  }

  get balance() {
    return this._balanceQuery.data ?? 0;
  }

  async login(page: 'sign-in' | 'sign-up' = 'sign-in') {
    const result = await modals.open('auth', { page });
    if (!result?.success) {
      return false;
    }

    await invalidate('auth:token');
    return true;
  }

  async logout() {
    await authClient.signOut();
    await invalidate('auth:token');
    await goto(resolve('/'));
  }

  async sessionWizard() {
    return await modals.open('sessionWizard');
  }

  async startSession() {
    // TODO: if not signed in, first show session wizard then ask to sign in
    if (!this.currentUser) {
      const loginSuccess = await this.login('sign-up');

      if (!loginSuccess) {
        return;
      }
    }

    const config = await this.sessionWizard();
    if (!config) {
      return;
    }

    try {
      loader.show('Starting session...');

      // Create session
      const sourceType =
        config.audioSource.type === 'microphone' ? 'live' : 'recording';
      const sessionId = await this.client.mutation(api.session.create, {
        sourceType,
      });

      // Open session page
      const path = resolve('/(user)/session/[session]', { session: sessionId });
      await goto(path, { state: { config } });
    } catch (error: unknown) {
      console.error('Error starting session:', error);
    } finally {
      loader.hide();
    }
  }

  async startTranscription(sessionId: Id<'sessions'>, playbackSpeed?: number) {
    try {
      await this.client.mutation(api.transcribe.live.create, {
        sessionId,
        playbackSpeed,
      });
    } catch (error: unknown) {
      console.error('Error starting transcription:', error);

      // Check if error is a ConvexError about insufficient credits
      if (error instanceof ConvexError) {
        if (error?.data === 'Insufficient credits') {
          await goto(resolve('/(user)/dashboard'));
          await modals.open('insufficientCredits');
        }
      }
    }
  }

  async redeem(code: string) {
    return await this.client.mutation(api.credit.redeem, { code });
  }

  viewSession(sessionId: () => Id<'sessions'>) {
    return useQuery(api.session.view, () => ({ sessionId: sessionId() }));
  }

  latestCaption(sessionId: Id<'sessions'>) {
    return useQuery(api.caption.recent, { session: sessionId, n: 1 });
  }

  recentStatements(limit: number) {
    return useQuery(api.statement.getRecent, { limit });
  }
}

const [getDoubleCheckClientContext, setDoubleCheckClientContext] =
  createContext<DoubleCheckClient>();

export function createDoubleCheckClient(currentUser: () => User | null) {
  const client = new DoubleCheckClient(currentUser);
  setDoubleCheckClientContext(client);
  return client;
}

export function useDoubleCheckClient() {
  return getDoubleCheckClientContext();
}
