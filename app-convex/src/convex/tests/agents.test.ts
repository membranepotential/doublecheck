import { describe, expect, beforeEach, afterEach, vi } from 'vitest';
import { createThread, saveMessage } from '@convex-dev/agent';
import { test } from './convex.setup';
import { MockLanguageModelV2 } from 'ai/test';

import { components, internal } from '../_generated/api';

// Mock the @ai-sdk/anthropic module to use MockLanguageModelV2
vi.mock('@ai-sdk/anthropic', () => {
	const mockModel = new MockLanguageModelV2({
		doGenerate: async () => ({
			content: [
				{
					type: 'text',
					text: JSON.stringify({ statements: ['Hello world'] })
				}
			],
			finishReason: 'stop',
			usage: {
				inputTokens: 10,
				outputTokens: 20,
				totalTokens: 30
			},
			warnings: []
		})
	});

	return {
		anthropic: {
			chat: vi.fn(() => mockModel)
		}
	};
});

describe('agents', () => {
	test('statement extraction', async ({ client, session }) => {
		const textChunks = [
			'The Eiffel Tower is in Paris and the highest building of France.',
			'The pyramids of Gizeh were build in old Egypt by stacking large stones.',
			'They are one of the world wonders.'
		];
		let allExtractedStatements: string[] = [];

		const threadId = await client.run(async (ctx) => {
			return await createThread(ctx, components.agent, { userId: session });
		});
		for (const chunk of textChunks) {
			const response = await client.action(internal.agents.statements.generate, {
				threadId,
				prompt: chunk
			});
			allExtractedStatements.push(...response.object.statements);
		}
		expect(allExtractedStatements).toEqual([
			'The Eiffel Tower is in Paris.',
			'The Eiffel Tower is the highest building of France.',
			'The pyramids of Gizeh were build in old Egypt by stacking large stones.',
			'The pyramids of Gizeh are one of the world wonders.'
		]);
	});
});
