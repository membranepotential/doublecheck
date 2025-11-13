<script lang="ts">
  import { page } from '$app/stores';
</script>

<svelte:head>
  <title>Statement Not Found - DoubleCheck</title>
  <meta
    name="description"
    content="The requested statement could not be found."
  />
</svelte:head>

<div
  class="bg-white flex flex-col gap-[10px] items-start justify-center min-h-screen w-full"
>
  <div
    class="bg-[#070e0e] flex flex-1 flex-col gap-[10px] items-center justify-center min-h-0 overflow-clip p-[10px] w-full max-w-[402px] mx-auto"
  >
    <div class="flex flex-col gap-[16px] items-center text-center w-full">
      <!-- Error Status -->
      <div class="flex flex-col items-center gap-4">
        <div
          class="font-normal text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
          style="font-family: 'Outfit', sans-serif;"
        >
          ERROR {$page.status || 404}
        </div>

        <div
          class="font-semibold text-[#d2d2d2] text-[24px] tracking-[-0.72px] w-full leading-[30px] text-center"
          style="font-family: var(--font-family-platypi);"
        >
          Statement Not Found
        </div>

        <div
          class="font-normal text-[#b8b8b8] text-[16px] w-full leading-[1.5] text-center max-w-[300px]"
          style="font-family: 'Outfit', sans-serif;"
        >
          {$page.error?.message ||
            'The requested statement could not be found or may have been removed.'}
        </div>
      </div>

      <!-- Back to Home Button -->
      <a
        href="/"
        class="bg-[#2bbf7f] hover:bg-[#238259] flex items-center justify-center px-[20px] py-[12px] rounded-[4px] transition-colors"
        aria-label="Return to home page"
      >
        <div
          class="font-medium text-black text-[16px] whitespace-nowrap leading-[20px]"
          style="font-family: 'Outfit', sans-serif;"
        >
          Back to Home
        </div>
      </a>
    </div>
  </div>

  <!-- DoubleCheck Logo -->
  <div class="absolute left-[26px] top-[20px]">
    <div class="h-[13.194px] w-[128.678px]">
      <!-- DoubleCheck Logo SVG -->
      <svg
        width="129"
        height="14"
        viewBox="0 0 129 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4.08 13.24C2.856 13.24 1.752 12.988 0.768 12.484C-0.216 11.98 -0.708 11.476 -0.708 10.972L-0.708 0.772C-0.708 0.268 -0.216 -0.236 0.768 -0.74C1.752 -1.244 2.856 -1.496 4.08 -1.496C5.304 -1.496 6.408 -1.244 7.392 -0.74C8.376 -0.236 8.868 0.268 8.868 0.772L8.868 10.972C8.868 11.476 8.376 11.98 7.392 12.484C6.408 12.988 5.304 13.24 4.08 13.24ZM4.08 10.972L4.08 0.772C4.08 0.772 4.08 0.772 4.08 0.772L4.08 10.972Z"
          fill="white"
        />
        <text
          x="12"
          y="10"
          fill="white"
          font-family="system-ui, -apple-system, sans-serif"
          font-size="10"
          font-weight="500"
        >
          Doublecheck
        </text>
      </svg>
    </div>
  </div>
</div>
