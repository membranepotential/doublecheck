<script lang="ts">
  import { modals } from '$lib/modals.svelte';
  import Modal from './Modal.svelte';
  import type {
    AudioSourceSelection,
    SessionScenario,
    SessionConfiguration,
  } from '$lib/audio/sources';
  import {
    validateAudioFile,
    formatFileSize,
    type AudioValidationResult,
  } from '$lib/utils/audioFileValidation';

  // Form state
  let audioSource = $state<AudioSourceSelection>({ type: 'microphone' });
  let selectedScenario = $state<SessionScenario>('free');
  let fileInput = $state<HTMLInputElement>();
  let fileValidation = $state<AudioValidationResult | null>(null);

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

  // Reset state when modal opens
  $effect(() => {
    if (modals.current === 'sessionWizard') {
      audioSource = { type: 'microphone' };
      selectedScenario = 'free';
      fileValidation = null;
    }
  });

  // Validation
  function isFormValid(): boolean {
    // Check audio source validity
    const audioValid =
      audioSource.type === 'microphone' ||
      (audioSource.type === 'file' &&
        audioSource.file !== null &&
        fileValidation?.valid === true);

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
    fileValidation = null;

    // Trigger file input
    setTimeout(() => fileInput?.click(), 100);
  }

  function handleFileChange(event: Event) {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0] || null;

    if (audioSource.type === 'file') {
      audioSource.file = file;

      // Validate the file
      if (file) {
        fileValidation = validateAudioFile(file);
      } else {
        fileValidation = null;
      }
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
        audioSource: { ...audioSource },
        scenario: selectedScenario,
      };
      modals.close(config);
    }
  }

  // Handle cancel
  function handleCancel() {
    modals.close();
  }
</script>

<Modal
  title="Create New Session"
  maxWidth="lg"
  contentClass="bg-[#030304] border border-[#191919] rounded-lg relative"
  titleClass="text-xl font-family-outfit font-semibold text-white"
  backdropClass="bg-black/80"
  onClose={handleCancel}
>
  <div class="space-y-6">
    <!-- Audio Source Selection -->
    <div class="space-y-4">
      <h3 class="text-lg font-family-outfit font-medium text-white">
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
              <p class="font-family-outfit font-medium text-white">Microphone</p>
              <p class="text-sm text-gray-400 font-family-outfit">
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
              <p class="font-family-outfit font-medium text-white">Audio File</p>
              <p class="text-sm text-gray-400 font-family-outfit">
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

      <!-- File validation feedback -->
      {#if audioSource.type === 'file' && audioSource.file}
        {#if fileValidation?.valid}
          <!-- Success message -->
          <div
            class="p-3 bg-[#191919] border rounded-lg"
            class:border-green-500={!fileValidation.warning}
            class:border-yellow-500={fileValidation.warning}
          >
            <div class="flex items-start space-x-3">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                class:text-green-500={!fileValidation.warning}
                class:text-yellow-500={fileValidation.warning}
                class="flex-shrink-0 mt-0.5"
              >
                <path
                  d="M20 6L9 17l-5-5"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <div class="flex-1 min-w-0">
                <p
                  class="text-sm font-family-outfit text-white font-medium truncate"
                >
                  {audioSource.file.name}
                </p>
                <p class="text-xs font-family-outfit text-gray-400 mt-1">
                  {formatFileSize(audioSource.file.size)}
                </p>
                {#if fileValidation.warning}
                  <p class="text-xs font-family-outfit text-yellow-500 mt-2">
                    ⚠️ {fileValidation.warning}
                  </p>
                {/if}
              </div>
            </div>
          </div>
        {:else if fileValidation?.error}
          <!-- Error message -->
          <div class="p-3 bg-red-950/30 border border-red-500 rounded-lg">
            <div class="flex items-start space-x-3">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                class="text-red-500 flex-shrink-0 mt-0.5"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="2"
                />
                <line
                  x1="12"
                  y1="8"
                  x2="12"
                  y2="12"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
                <circle cx="12" cy="16" r="1" fill="currentColor" />
              </svg>
              <div class="flex-1">
                <p class="text-sm font-family-outfit text-white font-medium">
                  Invalid File
                </p>
                <p class="text-sm font-family-outfit text-red-400 mt-1">
                  {fileValidation.error}
                </p>
                <button
                  onclick={selectFile}
                  class="text-xs font-family-outfit text-red-300 hover:text-red-200 mt-2 underline"
                >
                  Choose a different file
                </button>
              </div>
            </div>
          </div>
        {/if}
      {/if}
    </div>

    <!-- Scenario Selection -->
    <div class="space-y-4">
      <h3 class="text-lg font-family-outfit font-medium text-white">
        Choose your session type
      </h3>

      <div class="grid grid-cols-2 gap-4">
        {#each scenarios as scenario, index (index)}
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
                  class="font-family-outfit font-medium {scenario.enabled
                    ? 'text-white'
                    : 'text-gray-500'}"
                >
                  {scenario.name}
                </p>
                {#if !scenario.enabled}
                  <span
                    class="text-xs bg-app-border text-gray-400 px-2 py-1 rounded font-family-outfit"
                  >
                    Soon
                  </span>
                {/if}
              </div>
              <p
                class="text-sm {scenario.enabled
                  ? 'text-gray-400'
                  : 'text-gray-600'} font-family-outfit"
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
        class="px-6 py-2 bg-white text-black font-family-outfit font-medium rounded-lg
					disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
      >
        Start Session
      </button>
    </div>
  </div>
</Modal>
