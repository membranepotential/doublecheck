import { createClient, type GenericCtx } from '@convex-dev/better-auth';
import { convex } from '@convex-dev/better-auth/plugins';
import { betterAuth } from 'better-auth';
import { v } from 'convex/values';

import { components } from './_generated/api';
import { type DataModel } from './_generated/dataModel';
import { internalQuery, query } from './_generated/server';

import type { Doc as AuthDoc } from './betterAuth/_generated/dataModel';
import authSchema from './betterAuth/schema';

// The component client has methods needed for integrating Convex with Better Auth,
// as well as helper methods for general use.
export const authComponent = createClient<DataModel, typeof authSchema>(
  components.betterAuth,
  { local: { schema: authSchema } },
);

export const createAuth = (
  ctx: GenericCtx<DataModel>,
  { optionsOnly } = { optionsOnly: false },
) => {
  return betterAuth({
    // disable logging when createAuth is called just to generate options.
    // this is not required, but there's a lot of noise in logs without it.
    logger: {
      disabled: optionsOnly,
    },
    baseURL: process.env.SITE_URL!,
    database: authComponent.adapter(ctx),
    // Configure simple, non-verified email/password to get started
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    plugins: [
      // The Convex plugin is required for Convex compatibility
      convex(),
    ],
  });
};

export type User = AuthDoc<'user'>;

// Get the current user
export const getCurrentUser = query({
  handler: async (ctx): Promise<User | null> => {
    try {
      return await authComponent.getAuthUser(ctx);
    } catch (e) {
      if (e instanceof Error && e.message == 'Unauthenticated') {
        return null;
      }
      throw e;
    }
  },
});

export const listAllUsers = internalQuery({
  args: { pageSize: v.optional(v.number()) },
  handler: async (ctx, { pageSize = 50 }): Promise<User[]> => {
    const users: User[] = [];
    let cursor = null;

    while (true) {
      const {
        continueCursor,
        isDone,
        page,
      }: {
        continueCursor: string | null;
        isDone: boolean;
        page: User[];
      } = await ctx.runQuery(components.betterAuth.adapter.findMany, {
        model: 'user',
        paginationOpts: { cursor, numItems: pageSize },
      });

      users.push(...page);

      cursor = continueCursor;
      if (isDone) {
        break;
      }
    }

    return users;
  },
});
