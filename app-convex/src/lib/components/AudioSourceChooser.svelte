<script lang="ts">
  type MicrophoneSelection = {
    type: 'microphone';
    playbackSpeed?: number;
  };

  type FileSelection = {
    type: 'file';
    file: File | null;
    playbackSpeed?: number;
  };

  export type AudioSourceSelection = MicrophoneSelection | FileSelection;

  interface Props {
    value: AudioSourceSelection;
  }

  let { value = $bindable() }: Props = $props();

  let fileInput = $state<HTMLInputElement>();

  function toggleSource() {
    if (value.type === 'microphone') {
      value = { type: 'file', file: null, playbackSpeed: 2.0 };
    } else {
      value = { type: 'microphone' };
    }
  }

  function handleFileChange(event: Event) {
    const target = event.target as HTMLInputElement;
    if (value.type === 'file') {
      value.file = target.files?.[0] || null;
    }
  }
</script>

<div class="flex flex-col items-center gap-4">
  <!-- Source Toggle Switch -->
  <div
    class="flex items-center gap-4 p-1 bg-bg-dark rounded-full border border-app-border"
  >
    <!-- Microphone Option -->
    <button
      onclick={value.type === 'file' ? toggleSource : undefined}
      class="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-afacad font-medium transition-all duration-200 cursor-pointer {value.type ===
      'microphone'
        ? 'bg-white text-black shadow-md'
        : 'text-app-secondary hover:text-app-primary'}"
    >
      <svg
        class="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
        />
      </svg>
      Microphone
    </button>

    <!-- File Option -->
    <button
      onclick={value.type === 'microphone' ? toggleSource : undefined}
      class="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-afacad font-medium transition-all duration-200 cursor-pointer {value.type ===
      'file'
        ? 'bg-white text-black shadow-md'
        : 'text-app-secondary hover:text-app-primary'}"
    >
      <svg
        class="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
      File
    </button>
  </div>

  <!-- File Input Area (always present, conditionally visible) -->
  <div
    class="w-full max-w-sm h-12 flex items-center {value.type === 'file'
      ? 'opacity-100'
      : 'opacity-0 pointer-events-none'} transition-opacity duration-200"
  >
    <input
      bind:this={fileInput}
      type="file"
      accept="audio/*"
      onchange={handleFileChange}
      class="hidden"
      id="audio-file-input"
    />
    <label
      for="audio-file-input"
      class="flex items-center justify-center gap-2 w-full px-4 py-3 text-app-secondary
             border-2 border-dashed border-app-border rounded-lg cursor-pointer transition-colors
             hover:border-app-secondary hover:bg-bg-dark/30 hover:text-app-primary
             {value.type === 'file' && value.file
        ? 'border-app-secondary bg-bg-dark/20'
        : ''}"
    >
      {#if value.type == 'file' && value.file}
        <svg
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span class=" font-afacad text-sm font-medium">{value.file.name}</span>
      {:else}
        <svg
          class="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
        <span class=" font-afacad text-sm font-medium">Choose audio file</span>
      {/if}
    </label>
  </div>
</div>
