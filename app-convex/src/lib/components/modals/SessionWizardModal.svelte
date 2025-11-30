<script lang="ts">
  import type {
    AudioSourceSelection,
    SessionConfiguration,
  } from '$lib/audio/sources';
  import {
    formatFileSize,
    validateAudioFile,
    type AudioValidationResult,
  } from '$lib/utils/audioFileValidation';

  import { modals } from '$lib/modals.svelte';
  import Button from '$lib/components/Button.svelte';
  import Modal from './Modal.svelte';

  // Form state
  let audioSource = $state<AudioSourceSelection>({ type: 'microphone' });
  let fileInput = $state<HTMLInputElement>();
  let fileValidation = $state<AudioValidationResult | null>(null);

  // Reset state when modal opens
  $effect(() => {
    if (modals.current === 'sessionWizard') {
      audioSource = { type: 'microphone' };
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

    return audioValid;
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

  // Complete session creation
  function startSession() {
    if (isFormValid()) {
      const config: SessionConfiguration = {
        audioSource: { ...audioSource },
      };
      modals.close(config);
    }
  }

  // Handle cancel
  function handleCancel() {
    modals.close();
  }
</script>

<Modal title="Create New Session" maxWidth="lg" onClose={handleCancel}>
  <div class="space-y-6">
    <!-- Audio Source Selection -->
    <div class="space-y-4">
      <h3 class="text-lg font-family-outfit font-medium text-offwhite">
        Choose your audio source
      </h3>

      <div class="grid grid-cols-2 gap-4">
        <!-- Microphone Option -->
        <button
          onclick={selectMicrophone}
          class="p-4 border rounded-lg transition-all duration-200 text-left cursor-pointer
					{audioSource.type === 'microphone'
            ? 'border-white bg-app-card'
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
              <p class="font-family-outfit font-medium text-white">
                Microphone
              </p>
              <p class="text-sm text-gray-400 font-family-outfit">
                Record live audio
              </p>
            </div>
          </div>
        </button>

        <!-- File Upload Option -->
        <button
          onclick={selectFile}
          class="p-4 border rounded-lg transition-all duration-200 text-left cursor-pointer
					{audioSource.type === 'file'
            ? 'border-white bg-app-card'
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
              <p class="font-family-outfit font-medium text-white">
                Audio File
              </p>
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
            class="p-3 bg-app-card border rounded-lg"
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

    <!-- Start Session Button -->
    <div class="flex justify-end">
      <Button
        type="button"
        onclick={startSession}
        disabled={!isFormValid()}
        class="h-10"
      >
        Start Session
      </Button>
    </div>
  </div>
</Modal>
