import { goto, invalidate } from '$app/navigation';
import { useConvexClient, useQuery } from 'convex-svelte';
import { useAuth } from '@mmailaender/convex-better-auth-svelte/svelte';
import { createContext } from 'svelte';

import { resolve } from '$app/paths';
import { api } from '$convex/_generated/api';
import type { Id } from '$convex/_generated/dataModel';
import type { User } from '$convex/auth';
import type { SessionView } from '$convex/types';

import { authClient } from './auth-client';
import { loader } from './loader.svelte';
import { modals, type AuthResult } from './modals.svelte';
import { PaginatedCollection } from './pagination.svelte';

class DoubleCheckClient {
  private client = useConvexClient();

  private auth = useAuth();
  private isAuthenticated = $derived(this.auth.isAuthenticated);

  private _currentUserResponse;
  private _currentUser: User | null;
  private _balanceQuery = useQuery(api.credit.balance, {});

  sessions: PaginatedCollection<SessionView> | null = $state(null);

  constructor(currentUser: () => User | null) {
    this._currentUserResponse = useQuery(
      api.auth.getCurrentUser,
      () => (this.auth.isAuthenticated ? {} : 'skip'),
      () => ({
        initialData: currentUser(),
      }),
    );
    this._currentUser = $derived(this._currentUserResponse?.data || null);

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

  async login(mode: 'sign-in' | 'sign-up' = 'sign-in'): Promise<AuthResult> {
    const result = await modals.open('auth', { page: mode });
    if (result?.success) {
      await invalidate('auth:token');
    }
    return result;
  }

  async logout() {
    await authClient.signOut();
    await goto(resolve('/'), { invalidate: ['auth:token'] });
  }

  async sessionWizard() {
    return await modals.open('sessionWizard');
  }

  async startSession() {
    // TODO: if not signed in, first show session wizard then ask to sign in
    if (!this.currentUser) {
      const { success: loginSuccess } = await this.login('sign-up');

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

  async startTranscription(sessionId: Id<'sessions'>) {
    await this.client.mutation(api.transcribe.live.create, {
      sessionId,
    });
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
