<script lang="ts">
  import Modal from './Modal.svelte';
  import type { AudioSourceSelection } from '$lib/audio/sources';

  // Scenario types
  export type SessionScenario =
    | 'free'
    | 'consultation'
    | 'second-opinion'
    | 'exam-prep';

  export interface SessionConfiguration {
    audioSource: AudioSourceSelection;
    scenario: SessionScenario;
  }

  // Props
  interface Props {
    onComplete?: (config: SessionConfiguration) => void;
  }

  let { onComplete }: Props = $props();

  // Modal reference
  let modal: Modal;

  // Form state
  let audioSource = $state<AudioSourceSelection>({ type: 'microphone' });
  let selectedScenario = $state<SessionScenario>('free');
  let fileInput = $state<HTMLInputElement>();

  // Scenario configuration
  const scenarios = [
    {
      id: 'free' as const,
      name: 'Free',
      description: 'Basic fact-checking with standard features',
      enabled: true,
    },
    {
      id: 'consultation' as const,
      name: 'Consultation',
      description: 'Professional consultation with detailed analysis',
      enabled: false,
    },
    {
      id: 'second-opinion' as const,
      name: 'Second Opinion',
      description: 'Expert review and alternative perspectives',
      enabled: false,
    },
    {
      id: 'exam-prep' as const,
      name: 'Exam Prep',
      description: 'Study assistance with focused fact verification',
      enabled: false,
    },
  ];

  // Export modal control methods
  export function open() {
    modal.open();
    // Reset state when opening
    audioSource = { type: 'microphone' };
    selectedScenario = 'free';
  }

  export function close() {
    modal.close();
  }

  // Validation
  function isFormValid(): boolean {
    // Check audio source validity
    const audioValid =
      audioSource.type === 'microphone' ||
      (audioSource.type === 'file' && audioSource.file !== null);

    // Check scenario validity (only free is enabled)
    const scenarioValid = selectedScenario === 'free';

    return audioValid && scenarioValid;
  }

  // Audio source selection
  function selectMicrophone() {
    audioSource = { type: 'microphone' };
  }

  function selectFile() {
    audioSource = { type: 'file', file: null, playbackSpeed: 2.0 };

    // Trigger file input
    setTimeout(() => fileInput?.click(), 100);
  }

  function handleFileChange(event: Event) {
    const target = event.target as HTMLInputElement;
    if (audioSource.type === 'file') {
      audioSource.file = target.files?.[0] || null;
    }
  }

  // Scenario selection
  function selectScenario(scenario: SessionScenario) {
    if (scenarios.find((s) => s.id === scenario)?.enabled) {
      selectedScenario = scenario;
    }
  }

  // Complete session creation
  function startSession() {
    if (isFormValid()) {
      const config: SessionConfiguration = {
        audioSource,
        scenario: selectedScenario,
      };
      onComplete?.(config);
      close();
    }
  }
</script>

<Modal
  bind:this={modal}
  title="Create New Session"
  maxWidth="lg"
  contentClass="bg-[#030304] border border-[#191919] rounded-lg relative"
  titleClass="text-xl font-['Outfit'] font-semibold text-white"
  backdropClass="bg-black/80"
>
  <div class="space-y-6">
    <!-- Audio Source Selection -->
    <div class="space-y-4">
      <h3 class="text-lg font-['Outfit'] font-medium text-white">
        Choose your audio source
      </h3>

      <div class="grid grid-cols-2 gap-4">
        <!-- Microphone Option -->
        <button
          onclick={selectMicrophone}
          class="p-4 border rounded-lg transition-all duration-200 text-left
					{audioSource.type === 'microphone'
            ? 'border-white bg-[#191919]'
            : 'border-app-border hover:border-[#555] bg-transparent'}"
        >
          <div class="flex flex-col items-center space-y-3">
            <!-- Microphone Icon -->
            <div
              class="w-12 h-12 rounded-lg bg-[#2a2a2a] flex items-center justify-center"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                class="text-white"
              >
                <path
                  d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"
                  fill="currentColor"
                />
                <path
                  d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4M8 22h8"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <div class="text-center">
              <p class="font-['Outfit'] font-medium text-white">Microphone</p>
              <p class="text-sm text-gray-400 font-['Outfit']">
                Record live audio
              </p>
            </div>
          </div>
        </button>

        <!-- File Upload Option -->
        <button
          onclick={selectFile}
          class="p-4 border rounded-lg transition-all duration-200 text-left
					{audioSource.type === 'file'
            ? 'border-white bg-[#191919]'
            : 'border-app-border hover:border-[#555] bg-transparent'}"
        >
          <div class="flex flex-col items-center space-y-3">
            <!-- File Icon -->
            <div
              class="w-12 h-12 rounded-lg bg-[#2a2a2a] flex items-center justify-center"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                class="text-white"
              >
                <path
                  d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                  fill="currentColor"
                />
                <polyline
                  points="14,2 14,8 20,8"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <div class="text-center">
              <p class="font-['Outfit'] font-medium text-white">Audio File</p>
              <p class="text-sm text-gray-400 font-['Outfit']">
                Upload recorded audio
              </p>
            </div>
          </div>
        </button>
      </div>

      <!-- File input (hidden) -->
      <input
        bind:this={fileInput}
        type="file"
        accept="audio/*"
        onchange={handleFileChange}
        class="hidden"
      />

      <!-- File name display -->
      {#if audioSource.type === 'file' && audioSource.file}
        <div class="p-3 bg-[#191919] border border-app-border rounded-lg">
          <div class="flex items-center space-x-3">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              class="text-green-500"
            >
              <path
                d="M20 6L9 17l-5-5"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <span class="text-sm font-['Outfit'] text-white"
              >{audioSource.file.name}</span
            >
          </div>
        </div>
      {/if}
    </div>

    <!-- Scenario Selection -->
    <div class="space-y-4">
      <h3 class="text-lg font-['Outfit'] font-medium text-white">
        Choose your session type
      </h3>

      <div class="grid grid-cols-2 gap-4">
        {#each scenarios as scenario}
          <button
            onclick={() => selectScenario(scenario.id)}
            disabled={!scenario.enabled}
            class="p-4 border rounded-lg transition-all duration-200 text-left
						{selectedScenario === scenario.id
              ? 'border-white bg-[#191919]'
              : scenario.enabled
                ? 'border-app-border hover:border-[#555] bg-transparent'
                : 'border-app-border bg-[#0a0a0a] opacity-50 cursor-not-allowed'}"
          >
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <p
                  class="font-['Outfit'] font-medium {scenario.enabled
                    ? 'text-white'
                    : 'text-gray-500'}"
                >
                  {scenario.name}
                </p>
                {#if !scenario.enabled}
                  <span
                    class="text-xs bg-app-border text-gray-400 px-2 py-1 rounded font-['Outfit']"
                  >
                    Soon
                  </span>
                {/if}
              </div>
              <p
                class="text-sm {scenario.enabled
                  ? 'text-gray-400'
                  : 'text-gray-600'} font-['Outfit']"
              >
                {scenario.description}
              </p>
            </div>
          </button>
        {/each}
      </div>
    </div>

    <!-- Start Session Button -->
    <div class="flex justify-end">
      <button
        onclick={startSession}
        disabled={!isFormValid()}
        class="px-6 py-2 bg-white text-black font-['Outfit'] font-medium rounded-lg
					disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
      >
        Start Session
      </button>
    </div>
  </div>
</Modal>
