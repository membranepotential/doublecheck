<script lang="ts">
	import Sidebar from './Sidebar.svelte';
	import { config } from '$lib/config.svelte';

	interface Props {
		isOpen: boolean;
		onClose: () => void;
	}

	let { isOpen, onClose }: Props = $props();

	const modelOptions = [
		'claude-sonnet-4-0',
		'claude-sonnet-4-20250514',
		'claude-3-5-haiku-latest',
		'claude-3-5-sonnet-latest'
	];

	const encodingOptions = ['wav/pcm', 'mp3', 'flac'];
</script>

<Sidebar {isOpen} {onClose} title="Configuration" side="left">
	<div class="space-y-6">
		<!-- API Keys -->
		<div>
			<h3 class="text-sm font-geist font-semibold text-white mb-3">API Keys</h3>
			<div class="space-y-3">
				<div>
					<label class="block text-sm text-stone-300 font-afacad mb-1">Gladia API Key</label>
					<input
						type="password"
						bind:value={config.apiKeys.gladiaApiKey}
						placeholder="Enter Gladia API key"
						class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
					/>
				</div>
				<div>
					<label class="block text-sm text-stone-300 font-afacad mb-1">Anthropic API Key</label>
					<input
						type="password"
						bind:value={config.apiKeys.anthropicApiKey}
						placeholder="Enter Anthropic API key"
						class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
					/>
				</div>
			</div>
		</div>

		<!-- Gladia Transcription -->
		<div>
			<h3 class="text-sm font-geist font-semibold text-white mb-3">Transcription Settings</h3>
			<div class="space-y-3">
				<div class="grid grid-cols-2 gap-3">
					<div>
						<label class="block text-sm text-stone-300 font-afacad mb-1">Endpointing</label>
						<input
							type="number"
							bind:value={config.gladia.endpointing}
							step="0.01"
							min="0"
							max="1"
							class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
						/>
					</div>
					<div>
						<label class="block text-sm text-stone-300 font-afacad mb-1">Max Duration (s)</label>
						<input
							type="number"
							bind:value={config.gladia.maximumDurationWithoutEndpointing}
							min="1"
							max="30"
							class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
						/>
					</div>
				</div>
				<div>
					<label class="block text-sm text-stone-300 font-afacad mb-1">Speech Threshold</label>
					<input
						type="number"
						bind:value={config.gladia.speechThreshold}
						step="0.1"
						min="0"
						max="1"
						class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
					/>
				</div>
				<div>
					<label class="block text-sm text-stone-300 font-afacad mb-1">Encoding</label>
					<select
						bind:value={config.gladia.encoding}
						class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
					>
						{#each encodingOptions as encoding}
							<option value={encoding}>{encoding}</option>
						{/each}
					</select>
				</div>
				<div class="space-y-2">
					<label class="flex items-center">
						<input
							type="checkbox"
							bind:checked={config.gladia.audioEnhancer}
							class="rounded border-stone-700 bg-stone-800 text-app-primary focus:ring-app-primary mr-2"
						/>
						<span class="text-sm text-stone-300 font-afacad">Audio Enhancer</span>
					</label>
					<label class="flex items-center">
						<input
							type="checkbox"
							bind:checked={config.gladia.audioToLlm}
							class="rounded border-stone-700 bg-stone-800 text-app-primary focus:ring-app-primary mr-2"
						/>
						<span class="text-sm text-stone-300 font-afacad">Audio to LLM</span>
					</label>
					<label class="flex items-center">
						<input
							type="checkbox"
							bind:checked={config.gladia.chapterization}
							class="rounded border-stone-700 bg-stone-800 text-app-primary focus:ring-app-primary mr-2"
						/>
						<span class="text-sm text-stone-300 font-afacad">Chapterization</span>
					</label>
					<label class="flex items-center">
						<input
							type="checkbox"
							bind:checked={config.gladia.sentences}
							class="rounded border-stone-700 bg-stone-800 text-app-primary focus:ring-app-primary mr-2"
						/>
						<span class="text-sm text-stone-300 font-afacad">Sentences</span>
					</label>
					<label class="flex items-center">
						<input
							type="checkbox"
							bind:checked={config.gladia.punctuationEnhanced}
							class="rounded border-stone-700 bg-stone-800 text-app-primary focus:ring-app-primary mr-2"
						/>
						<span class="text-sm text-stone-300 font-afacad">Enhanced Punctuation</span>
					</label>
				</div>
				{#if config.gladia.audioToLlm}
					<div>
						<label class="block text-sm text-stone-300 font-afacad mb-2">Audio to LLM Prompts</label
						>
						<div class="space-y-2">
							{#each config.gladia.audioToLlmPrompts as prompt, index}
								<div class="flex gap-2">
									<input
										type="text"
										bind:value={config.gladia.audioToLlmPrompts[index]}
										placeholder="Enter prompt"
										class="flex-1 bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
									/>
									{#if config.gladia.audioToLlmPrompts.length > 1}
										<button
											onclick={() => config.gladia.audioToLlmPrompts.splice(index, 1)}
											class="bg-red-600 hover:bg-red-700 text-white px-2 py-2 text-sm transition-colors"
											title="Remove prompt"
										>
											×
										</button>
									{/if}
								</div>
							{/each}
							<button
								onclick={() => config.gladia.audioToLlmPrompts.push('')}
								class="w-full bg-stone-700 hover:bg-stone-600 border border-stone-600 text-stone-300 px-3 py-2 text-sm font-afacad transition-colors"
							>
								Add Prompt
							</button>
						</div>
					</div>
				{/if}
			</div>
		</div>

		<!-- Statement Extraction LLM -->
		<div>
			<h3 class="text-sm font-geist font-semibold text-white mb-3">Statement Extraction</h3>
			<div class="space-y-3">
				<div>
					<label class="block text-sm text-stone-300 font-afacad mb-1">Model</label>
					<select
						bind:value={config.statementExtraction.model}
						class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
					>
						{#each modelOptions as model}
							<option value={model}>{model}</option>
						{/each}
					</select>
				</div>
				<div class="grid grid-cols-2 gap-3">
					<div>
						<label class="block text-sm text-stone-300 font-afacad mb-1">Max Tokens</label>
						<input
							type="number"
							bind:value={config.statementExtraction.maxTokens}
							min="1000"
							max="200000"
							step="1000"
							class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
						/>
					</div>
					<div>
						<label class="block text-sm text-stone-300 font-afacad mb-1">Temperature</label>
						<input
							type="number"
							bind:value={config.statementExtraction.temperature}
							min="0"
							max="1"
							step="0.1"
							class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
						/>
					</div>
				</div>
			</div>
		</div>

		<!-- Fact Checking LLM -->
		<div>
			<h3 class="text-sm font-geist font-semibold text-white mb-3">Fact Checking</h3>
			<div class="space-y-3">
				<div>
					<label class="block text-sm text-stone-300 font-afacad mb-1">Model</label>
					<select
						bind:value={config.factChecking.model}
						class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
					>
						{#each modelOptions as model}
							<option value={model}>{model}</option>
						{/each}
					</select>
				</div>
				<div class="grid grid-cols-2 gap-3">
					<div>
						<label class="block text-sm text-stone-300 font-afacad mb-1">Max Tokens</label>
						<input
							type="number"
							bind:value={config.factChecking.maxTokens}
							min="1000"
							max="200000"
							step="1000"
							class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
						/>
					</div>
					<div>
						<label class="block text-sm text-stone-300 font-afacad mb-1">Temperature</label>
						<input
							type="number"
							bind:value={config.factChecking.temperature}
							min="0"
							max="2"
							step="0.1"
							class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
						/>
					</div>
				</div>
				<div class="space-y-2">
					<label class="flex items-center">
						<input
							type="checkbox"
							bind:checked={config.factChecking.enableThinking}
							class="rounded border-stone-700 bg-stone-800 text-app-primary focus:ring-app-primary mr-2"
						/>
						<span class="text-sm text-stone-300 font-afacad">Enable Thinking Mode</span>
					</label>
					{#if config.factChecking.enableThinking}
						<div>
							<label class="block text-sm text-stone-300 font-afacad mb-1"
								>Thinking Budget Tokens</label
							>
							<input
								type="number"
								bind:value={config.factChecking.thinkingBudgetTokens}
								min="1000"
								max="50000"
								step="1000"
								class="w-full bg-stone-800 border border-stone-700 text-stone-300 text-sm px-3 py-2 font-afacad focus:ring-1 focus:ring-app-primary focus:border-app-primary"
							/>
						</div>
					{/if}
				</div>
			</div>
		</div>

		<!-- Save/Reset Actions -->
		<div class="border-t border-stone-700 pt-4">
			<div class="flex gap-3">
				<button
					class="flex-1 bg-app-primary hover:bg-app-primary/80 text-stone-900 px-4 py-2 text-sm font-afacad font-semibold transition-colors"
				>
					Save Configuration
				</button>
				<button
					class="flex-1 bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 px-4 py-2 text-sm font-afacad transition-colors"
				>
					Reset to Defaults
				</button>
			</div>
		</div>
	</div>
</Sidebar>
