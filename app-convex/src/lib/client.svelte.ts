import { goto, invalidate } from '$app/navigation';
import { useConvexClient, useQuery } from 'convex-svelte';
import { createContext } from 'svelte';

import { resolve } from '$app/paths';
import { api } from '$convex/_generated/api';
import type { Id } from '$convex/_generated/dataModel';
import type { User } from '$convex/auth';
import type { EnhancedSession } from '$convex/session';

import { ConvexError } from 'convex/values';
import { authClient } from './auth-client';
import { loader } from './loader.svelte';
import { modals } from './modals.svelte';
import { PaginatedCollection } from './pagination.svelte';

class DoubleCheckClient {
  private client = useConvexClient();

  private _currentUser: User | null;
  private _balanceQuery = useQuery(api.credit.balance, {});

  private _sessionCollection: PaginatedCollection<EnhancedSession> | null =
    null;

  constructor(currentUser: () => User | null) {
    this._currentUser = $derived.by(currentUser);

    $effect(() => {
      if (!this._currentUser) {
        if (this._sessionCollection) {
          this._sessionCollection.unsubscribe();
          this._sessionCollection = null;
        }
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

      // Check if error is a ConvexError about insufficient credits
      if (error instanceof ConvexError) {
        if (error?.data?.message === 'Insufficient credits') {
          // TODO: Fetch balance in modal
          const result = await modals.open('insufficientCredits', {
            availableCredits: 0,
          });

          if (result?.action === 'redeem') {
            await modals.open('redeemCredits');
          }
        }
      }
    } finally {
      loader.hide();
    }
  }

  async startTranscription(sessionId: Id<'sessions'>, playbackSpeed?: number) {
    await this.client.mutation(api.transcribe.live.create, {
      sessionId,
      playbackSpeed,
    });
  }

  viewSession(sessionId: () => Id<'sessions'>) {
    return useQuery(api.session.view, () => ({ sessionId: sessionId() }));
  }

  listSessions(itemsPerPage = 10): PaginatedCollection<EnhancedSession> {
    if (!this._sessionCollection) {
      this._sessionCollection = new PaginatedCollection(
        this.client,
        api.session.list,
        {},
        itemsPerPage,
      );

      // load first page
      this._sessionCollection.loadMore();
    }
    return this._sessionCollection;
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
