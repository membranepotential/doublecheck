import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Doc, Id } from "./_generated/dataModel";
import { action, internalMutation, query } from "./_generated/server";

import * as transcribe from "./transcribe";

export const saveSession = internalMutation({
  args: { websocket: v.string() },
  handler: async (ctx, { websocket }) => {
    const session = await ctx.db.insert("sessions", {
      state: "running",
      websocket,
    });
    return session;
  },
});

// Create a new session
export const create = action({
  handler: async (ctx) => {
    const transcription = await transcribe.create();
    const session: Id<"sessions"> = await ctx.runMutation(
      internal.session.saveSession,
      {
        websocket: transcription.websocket,
      },
    );
    return session;
  },
});

// Get session
export const get = query({
  args: { session: v.id("sessions") },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.session);

    if (!session) {
      throw new Error("Session not found");
    }

    if (session.state !== "running") {
      throw new Error("Session is not running");
    }

    const statements = await ctx.db
      .query("statements")
      .withIndex("by_session", (q) => q.eq("session", args.session))
      .collect();

    const topics = statements.reduce(
      (acc, stmt) => ({
        ...acc,
        [stmt.topic]: [...(acc?.[stmt.topic] ?? []), stmt],
      }),
      {} as Record<string, Doc<"statements">[]>,
    );

    return { ...session, topics };
  },
});
