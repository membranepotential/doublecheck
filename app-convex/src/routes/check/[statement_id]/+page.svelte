<script lang="ts">
  import type { PageData } from './$types';
  import ShareDialog from '$lib/components/modals/log.svelte';

  let { data }: { data: PageData } = $props();
  let statement = $derived(data.statement);

  // Share dialog reference
  let log: ShareDialog;

  function openShareDialog() {
    shareDialog.open();
  }

  // Helper function to get status badge styling
  function getStatusBadge(status: string) {
    switch (status) {
      case 'confirmed':
        return {
          bgColor: 'bg-[#2bbf7f]',
          textColor: 'text-[#2bbf7f]',
          icon: 'https://www.figma.com/api/mcp/asset/f61b0870-901d-47af-b355-f46b0cbf278d',
          label: 'Confirmed',
        };
      case 'refuted':
        return {
          bgColor: 'bg-[#ff6e6e]',
          textColor: 'text-[#ff6e6e]',
          icon: 'https://www.figma.com/api/mcp/asset/4e3be72c-47a1-458c-98c9-9ff79a143055',
          label: 'Refuted',
        };
      case 'uncertain':
        return {
          bgColor: 'bg-[#ffa500]',
          textColor: 'text-[#ffa500]',
          icon: '?',
          label: 'Uncertain',
        };
      default:
        return {
          bgColor: 'bg-gray-500',
          textColor: 'text-gray-500',
          icon: '?',
          label: 'Unknown',
        };
    }
  }

  // Helper function to get source corroboration styling
  function getSourceStyling(corroboration: string) {
    switch (corroboration) {
      case 'confirms':
        return {
          bgColor: 'bg-[#2bbf7f]',
          icon: 'https://www.figma.com/api/mcp/asset/f61b0870-901d-47af-b355-f46b0cbf278d',
        };
      case 'refutes':
        return {
          bgColor: 'bg-[#ff6e6e]',
          icon: 'https://www.figma.com/api/mcp/asset/4e3be72c-47a1-458c-98c9-9ff79a143055',
        };
      case 'uncertain':
        return {
          bgColor: 'bg-[#ffa500]',
          icon: '?',
        };
      default:
        return {
          bgColor: 'bg-gray-500',
          icon: '?',
        };
    }
  }

  // Helper function to extract domain from URL
  function getDomain(url: string) {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  }

  let statusBadge = $derived(
    statement?.check ? getStatusBadge(statement.check.factual) : null,
  );

  // Sample data for popular checks
  const popularChecks = [
    {
      status: 'confirmed',
      text: '"The FTC was given the authority to police mergers and monopolies."',
      icon: 'https://www.figma.com/api/mcp/asset/21bf4eec-a66f-4de9-b98a-12f5b5afbe91',
    },
    {
      status: 'refuted',
      text: '"The Federal Trade Commission was created against the backdrop of the robber barons and the industrial trusts."',
      icon: 'https://www.figma.com/api/mcp/asset/f7212224-8a3c-400f-b29e-bbce9b23a01d',
    },
    {
      status: 'confirmed',
      text: '"The Federal Trade Commission was created in 1914."',
      icon: 'https://www.figma.com/api/mcp/asset/21bf4eec-a66f-4de9-b98a-12f5b5afbe91',
    },
    {
      status: 'confirmed',
      text: '"The Federal Trade Commission was created against the backdrop of the robber barons and the industrial trusts."',
      icon: 'https://www.figma.com/api/mcp/asset/21bf4eec-a66f-4de9-b98a-12f5b5afbe91',
    },
    {
      status: 'refuted',
      text: '"The FTC was given the authority to police mergers and monopolies."',
      icon: 'https://www.figma.com/api/mcp/asset/f7212224-8a3c-400f-b29e-bbce9b23a01d',
    },
    {
      status: 'confirmed',
      text: '"The FTC was given the authority to police mergers and monopolies."',
      icon: 'https://www.figma.com/api/mcp/asset/21bf4eec-a66f-4de9-b98a-12f5b5afbe91',
    },
  ];
</script>

<svelte:head>
  <title
    >{statement ? `Check: "${statement.claim}"` : 'Statement Check'} - DoubleCheck</title
  >
  <meta
    name="description"
    content={statement
      ? `Fact check result for: "${statement.claim}"`
      : 'Statement fact check'}
  />
</svelte:head>

<!-- Mobile Layout -->
<div
  class="lg:hidden bg-[#070e0e] flex flex-col gap-[10px] items-start justify-end size-full"
>
  <div
    class="bg-[#070e0e] flex flex-[1_0_0] flex-col gap-[10px] items-start min-h-0 p-[10px] max-w-[600px] mx-auto"
  >
    <div class="flex flex-col gap-[16px] items-start w-full">
      <div
        class="flex flex-col gap-[10px] h-[320px] items-start justify-between px-[16px] py-[10px] rounded-[4px] w-full"
      >
        <div class="flex items-center justify-between w-full">
          <div class="h-[13.194px] w-[128.679px]">
            <a href="/" aria-label="Return to home page">
              <img
                src="https://www.figma.com/api/mcp/asset/9f42da7c-524c-421f-86e0-14cce85cc991"
                alt="DoubleCheck logo"
                class="block max-w-none size-full"
              />
            </a>
          </div>
          <div
            class="bg-white flex gap-[2px] items-center justify-center px-[10px] py-0 rounded-[20px]"
          >
            <div class="flex">
              <div class="flex-none rotate-[0.473deg]">
                <a
                  href="/"
                  class="font-medium text-[#1c1c1c] text-[16px] whitespace-nowrap leading-[14px] hover:opacity-80 transition-opacity"
                  style="font-family: 'Outfit', sans-serif;"
                  aria-label="Return to home page"
                >
                  What is this?
                </a>
              </div>
            </div>
          </div>
        </div>
        <div class="flex gap-[10px] h-[217px] items-end w-full">
          <div
            class="flex flex-[1_0_0] flex-col items-start justify-center min-h-0"
          >
            <div class="flex gap-[4px] h-[32px] items-center w-full">
              <div class="flex gap-[2px] items-center">
                <div
                  class="font-normal text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  STATEMENT CHECK
                </div>
              </div>
            </div>
            <div
              class="font-semibold text-[#d2d2d2] text-[28px] tracking-[-0.72px] w-full leading-[120%] whitespace-pre-wrap"
              style="font-family: var(--font-family-platypi);"
            >
              "{statement?.claim || 'Loading statement...'}"
            </div>
            <div class="flex gap-[4px] items-center justify-between w-full">
              {#if statusBadge}
                <div class="flex gap-[2px] items-center">
                  <div
                    class="{statusBadge.bgColor} flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
                  >
                    <div class="mr-[-3px] size-[13px]">
                      <img
                        src="https://www.figma.com/api/mcp/asset/f61b0870-901d-47af-b355-f46b0cbf278d"
                        alt="Status icon"
                        class="block max-w-none size-full"
                      />
                    </div>
                  </div>
                  <div
                    class="font-medium {statusBadge.textColor} text-[14px] text-center w-[71px] leading-[20px] whitespace-pre-wrap"
                    style="font-family: 'Outfit', sans-serif;"
                  >
                    {statusBadge.label}
                  </div>
                </div>
              {/if}
              <!-- Share Button -->
              <button
                onclick={openShareDialog}
                class="bg-[#2bbf7f] hover:bg-[#238259] flex items-center gap-[4px] px-[8px] py-[4px] rounded-[4px] transition-colors"
                aria-label="Share this check"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M18 16.08C17.24 16.08 16.56 16.38 16.04 16.85L8.91 12.7C8.96 12.47 9 12.24 9 12C9 11.76 8.96 11.53 8.91 11.3L15.96 7.19C16.5 7.69 17.21 8 18 8C19.66 8 21 6.66 21 5C21 3.34 19.66 2 18 2C16.34 2 15 3.34 15 5C15 5.24 15.04 5.47 15.09 5.7L8.04 9.81C7.5 9.31 6.79 9 6 9C4.34 9 3 10.34 3 12C3 13.66 4.34 15 6 15C6.79 15 7.5 14.69 8.04 14.19L15.16 18.34C15.11 18.55 15.08 18.77 15.08 19C15.08 20.61 16.39 21.92 18 21.92C19.61 21.92 20.92 20.61 20.92 19C20.92 17.39 19.61 16.08 18 16.08Z"
                    fill="white"
                  />
                </svg>
                <span
                  class="font-medium text-white text-[12px]"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  Share
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {#if statement?.check?.conclusion}
        <div class="flex flex-col gap-[10px] items-start px-[10px] py-0 w-full">
          <div
            class="bg-[#191919] flex flex-col gap-[10px] items-start px-[16px] py-[10px] rounded-[4px] w-full"
          >
            <div class="flex gap-[10px] items-start w-full">
              <div
                class="flex flex-[1_0_0] flex-col items-start justify-center min-h-0"
              >
                <div class="flex gap-[17px] h-[26px] items-center w-full">
                  <div class="flex gap-[2px] h-[14px] items-center">
                    <div class="size-[16px]">
                      <img
                        src="https://www.figma.com/api/mcp/asset/e6e42e58-0350-4e00-b74e-dd48b466aab6"
                        alt="Summary icon"
                        class="block max-w-none size-full"
                      />
                    </div>
                    <div
                      class="font-normal text-[#8b8b8b] text-[16px] whitespace-nowrap leading-[14px]"
                      style="font-family: 'Afacad', sans-serif;"
                    >
                      Summary
                    </div>
                  </div>
                </div>
                <div
                  class="font-normal text-[#b8b8b8] text-[16px] w-full leading-[1.5] whitespace-pre-wrap"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  {statement.check.conclusion}
                </div>
              </div>
            </div>
          </div>
        </div>
      {/if}

      {#if statement?.check?.sources && statement.check.sources.length > 0}
        <div class="flex gap-[16px] items-start px-[10px] py-0 w-full">
          <div
            class="flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-0"
          >
            <div class="flex gap-[4px] h-[32px] items-center w-full">
              <div class="flex gap-[8px] items-center">
                <div class="h-[12.5px] w-[9px]">
                  <img
                    src="https://www.figma.com/api/mcp/asset/5a708079-7688-4c55-8f17-e49d5adc7bd7"
                    alt="Sources vector"
                    class="block max-w-none size-full"
                  />
                </div>
                <div
                  class="font-normal text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  SOURCES ({statement.check.sources.length})
                </div>
              </div>
            </div>
            <div class="flex flex-col gap-[10px] items-start w-full">
              {#each statement.check.sources as source, index}
                {@const sourceStyling = getSourceStyling(source.corroboration)}
                <div
                  class="flex flex-col gap-[16px] items-start justify-center w-full"
                >
                  <div
                    class="bg-[#191919] flex flex-col gap-[10px] items-start overflow-clip px-[16px] py-[10px] rounded-[4px] w-full"
                  >
                    <div class="flex gap-[10px] items-start w-full">
                      <div
                        class="flex flex-[1_0_0] flex-col items-start justify-center min-h-0"
                      >
                        <div class="flex items-start w-full">
                          <div
                            class="flex flex-[1_0_0] flex-col items-start min-h-0"
                          >
                            <div
                              class="flex gap-[8px] h-[34px] items-center w-full"
                            >
                              <div
                                class="{sourceStyling.bgColor} flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
                              >
                                <div class="mr-[-3px] size-[13px]">
                                  <img
                                    src={sourceStyling.icon}
                                    alt="Status icon"
                                    class="block max-w-none size-full"
                                  />
                                </div>
                              </div>
                              <div
                                class="font-semibold text-white text-[18px] whitespace-nowrap leading-[1.5]"
                                style="font-family: 'Outfit', sans-serif;"
                              >
                                {getDomain(source.url)}
                              </div>
                              <div class="size-[14px]">
                                <a
                                  href={source.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  class="block hover:opacity-80 transition-opacity"
                                  aria-label="Open source link"
                                >
                                  <!-- <img
                                    src="https://www.figma.com/api/mcp/asset/4ceb57ef-6b92-448c-986e-2e0a83c9c7b5"
                                    alt="External link"
                                    class="block max-w-none size-full"
                                  /> -->
                                </a>
                              </div>
                            </div>
                            <div
                              class="font-normal text-[#b8b8b8] text-[16px] w-full leading-[1.5] whitespace-pre-wrap"
                              style="font-family: 'Outfit', sans-serif;"
                            >
                              {source.summary}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        </div>
      {/if}

      <div
        class="flex flex-col gap-[16px] items-start px-[10px] py-[40px] w-full"
      >
        <div class="flex flex-col gap-[16px] items-start w-full">
          <div
            class="flex flex-col gap-[16px] items-start justify-center w-full"
          >
            <div class="flex flex-col gap-[10px] items-start w-full">
              <div
                class="font-semibold text-[#d2d2d2] text-[24px] text-center tracking-[-0.72px] w-full leading-[1.1] whitespace-pre-wrap"
                style="font-family: var(--font-family-platypi);"
              >
                Other popular checks
              </div>
            </div>
            <div
              class="flex flex-col gap-[10px] items-start justify-center w-full"
            >
              {#each popularChecks.slice(0, 3) as check, index}
                <div
                  class="bg-[#191919] flex flex-col gap-[10px] items-start pb-[24px] pt-[18px] px-[16px] rounded-[4px] w-full"
                >
                  <div class="flex gap-[10px] items-start w-full">
                    <div
                      class="flex flex-[1_0_0] flex-col items-start justify-center min-h-0"
                    >
                      <div class="flex flex-col gap-[8px] items-start w-full">
                        <div
                          class="flex gap-[4px] h-[23px] items-center w-full"
                        >
                          <div class="flex gap-[2px] items-center">
                            <div
                              class="bg-transparent flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
                            >
                              <div class="mr-[-3px] size-[13px]">
                                <img
                                  src="https://www.figma.com/api/mcp/asset/e226e68f-b329-44d5-8379-8f8629ad4687"
                                  alt="Status icon"
                                  class="block max-w-none size-full"
                                />
                              </div>
                            </div>
                            <div
                              class="font-normal text-[#989898] text-[14px] w-[71px] leading-[20px] whitespace-pre-wrap"
                              style="font-family: 'Outfit', sans-serif;"
                            >
                              {check.status === 'confirmed'
                                ? 'Confirmed'
                                : 'Refuted'}
                            </div>
                          </div>
                        </div>
                        <div class="flex items-start w-full">
                          <div
                            class="flex flex-[1_0_0] flex-col items-start min-h-0"
                          >
                            <div
                              class="font-semibold text-[#d2d2d2] text-[20px] tracking-[-0.6px] w-full leading-[1.1] whitespace-pre-wrap"
                              style="font-family: var(--font-family-platypi);"
                            >
                              {check.text}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Desktop Layout -->
<div
  class="hidden lg:block bg-[#070e0e] flex flex-col gap-[10px] items-center justify-center pl-[73px] pr-[160px] py-0 size-full"
>
  <div
    class="bg-[#070e0e] flex flex-[1_0_0] flex-col gap-[10px] items-start min-h-0 p-[10px] w-full"
  >
    <div
      class="flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-0 w-full"
    >
      <div class="flex items-center justify-between px-0 py-[10px] w-full">
        <div class="h-[17.777px] w-[173.379px]">
          <a href="/" aria-label="Return to home page">
            <img
              src="https://www.figma.com/api/mcp/asset/9a36226e-e2a8-4f61-a47d-611ff92012ca"
              alt="DoubleCheck logo"
              class="block max-w-none size-full"
            />
          </a>
        </div>
        <div class="flex flex-row items-center self-stretch">
          <div class="flex gap-[8px] h-full items-center">
            <div
              class="bg-white flex gap-[2px] items-center justify-center py-1 px-[10px] py-0 rounded-[20px] size-full"
            >
              <div
                class="flex h-[calc(1px*((var(--transform-inner-width)*0.008250601589679718)+(var(--transform-inner-height)*0.9999659657478333)))] items-center justify-center w-[calc(1px*((var(--transform-inner-height)*0.008250601589679718)+(var(--transform-inner-width)*0.9999659657478333)))]"
              >
                <div class="flex-none rotate-[0.473deg]">
                  <a
                    href="/"
                    class="font-medium text-[#1c1c1c] text-[16px] whitespace-nowrap leading-[14px] hover:opacity-80 transition-opacity"
                    style="font-family: 'Outfit', sans-serif;"
                    aria-label="Return to home page"
                  >
                    What is this?
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        class="flex gap-[16px] h-[526px] items-center my-12 justify-center w-full"
      >
        <div
          class="flex flex-[1_0_0] flex-col gap-[20px] h-full items-start justify-center min-h-0 pl-0 pr-[40px] py-0"
        >
          <div
            class="flex flex-[1_0_0] flex-col gap-[20px] items-start justify-center min-h-0 w-full"
          >
            <div class="flex gap-[4px] h-[23px] items-center w-full">
              <div class="flex gap-[2px] items-center">
                <div
                  class="font-normal text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  STATEMENT CHECK
                </div>
              </div>
            </div>
            <div
              class="font-semibold text-[#d2d2d2] text-[50px] tracking-[-1.5px] w-full leading-[1.1] whitespace-pre-wrap"
              style="font-family: var(--font-family-platypi);"
            >
              "{statement?.claim || 'Loading statement...'}"
            </div>
            <div class="flex gap-[4px] items-center justify-between w-full">
              {#if statusBadge}
                <div class="flex gap-[8px] items-center">
                  <div
                    class="{statusBadge.bgColor} flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[25px]"
                  >
                    <div class="mr-[-3px] size-[19px]">
                      <img
                        src="https://www.figma.com/api/mcp/asset/f99ec67a-22e5-4b8c-897e-749511621071"
                        alt="Status icon"
                        class="block max-w-none size-full"
                      />
                    </div>
                  </div>
                  <div
                    class="font-medium {statusBadge.textColor} text-[18px] leading-[20px] whitespace-pre-wrap"
                    style="font-family: 'Outfit', sans-serif;"
                  >
                    {statusBadge.label}
                  </div>
                </div>
              {/if}

              <!-- Share Button -->
              <button
                onclick={openShareDialog}
                class="bg-[#2bbf7f] hover:bg-[#238259] flex items-center gap-[6px] px-[12px] py-[6px] rounded-[4px] transition-colors"
                aria-label="Share this check"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M18 16.08C17.24 16.08 16.56 16.38 16.04 16.85L8.91 12.7C8.96 12.47 9 12.24 9 12C9 11.76 8.96 11.53 8.91 11.3L15.96 7.19C16.5 7.69 17.21 8 18 8C19.66 8 21 6.66 21 5C21 3.34 19.66 2 18 2C16.34 2 15 3.34 15 5C15 5.24 15.04 5.47 15.09 5.7L8.04 9.81C7.5 9.31 6.79 9 6 9C4.34 9 3 10.34 3 12C3 13.66 4.34 15 6 15C6.79 15 7.5 14.69 8.04 14.19L15.16 18.34C15.11 18.55 15.08 18.77 15.08 19C15.08 20.61 16.39 21.92 18 21.92C19.61 21.92 20.92 20.61 20.92 19C20.92 17.39 19.61 16.08 18 16.08Z"
                    fill="white"
                  />
                </svg>
                <span
                  class="font-medium text-white text-[14px]"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  Share
                </span>
              </button>
            </div>
          </div>
        </div>
        {#if statement?.check?.conclusion}
          <div
            class="bg-[#191919] flex flex-col gap-[10px] items-start px-[16px] py-[10px] rounded-[4px] w-[359px]"
          >
            <div class="flex gap-[10px] items-start w-full">
              <div
                class="flex flex-[1_0_0] flex-col items-start justify-center min-h-0"
              >
                <div class="flex gap-[17px] my-2 items-center w-full">
                  <div class="flex gap-[2px] items-center">
                    <div class="size-[16px]">
                      <img
                        src="https://www.figma.com/api/mcp/asset/e1f9bcd4-889d-4936-aa4f-14f5638d0634"
                        alt="Summary icon"
                        class="block max-w-none size-full mr-3"
                      />
                    </div>
                    <div
                      class="font-normal text-[#f8f8f8] text-[18px] ml-2 whitespace-nowrap leading-[14px]"
                      style="font-family: 'Afacad', sans-serif;"
                    >
                      Summary
                    </div>
                  </div>
                </div>
                <div
                  class="font-normal text-[#b8b8b8] text-[16px] w-full leading-[1.5] whitespace-pre-wrap"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  {statement.check.conclusion}
                </div>
              </div>
            </div>
          </div>
        {/if}
      </div>

      {#if statement?.check?.sources && statement.check.sources.length > 0}
        <div class="flex gap-[16px] my-16 items-start w-full">
          <div
            class="flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-0"
          >
            <div class="flex gap-[4px] h-[32px] items-center w-full">
              <div class="flex gap-[8px] items-center">
                <div class="h-[12.5px] w-[9px]">
                  <img
                    src="https://www.figma.com/api/mcp/asset/03c007a6-7be7-45ec-8cce-f60fc5f13ca1"
                    alt="Sources vector"
                    class="block max-w-none size-full"
                  />
                </div>
                <div
                  class="font-normal text-[#8b8b8b] text-[12px] tracking-[2.4px] whitespace-nowrap leading-[14px]"
                  style="font-family: 'Outfit', sans-serif;"
                >
                  SOURCES ({statement.check.sources.length})
                </div>
              </div>
            </div>
            <div class="flex gap-[10px] items-start w-full">
              {#each statement.check.sources.slice(0, 5) as source, index}
                {@const sourceStyling = getSourceStyling(source.corroboration)}
                <div
                  class="flex flex-[1_0_0] flex-col gap-[16px] items-start justify-center min-h-0"
                >
                  <div
                    class="bg-[#191919] flex flex-col gap-[10px] items-start overflow-clip px-[16px] py-[10px] rounded-[4px] w-full"
                  >
                    <div class="flex gap-[10px] items-start w-full">
                      <div
                        class="flex flex-[1_0_0] flex-col items-start justify-center min-h-0"
                      >
                        <div class="flex items-start w-full">
                          <div
                            class="flex flex-[1_0_0] flex-col items-start min-h-0"
                          >
                            <div
                              class="flex gap-[8px] h-[34px] items-center w-full"
                            >
                              <div
                                class="{sourceStyling.bgColor} flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
                              >
                                <div class="mr-[-3px] h-[11px] w-[26px]">
                                  <img
                                    src={sourceStyling.icon}
                                    alt="Status icon"
                                    class="block max-w-none object-contain size-full"
                                  />
                                </div>
                              </div>
                              <div
                                class="font-semibold text-white text-[18px] whitespace-nowrap leading-[1.5]"
                                style="font-family: 'Outfit', sans-serif;"
                              >
                                {getDomain(source.url)}
                              </div>
                              <div class="size-[14px]">
                                <a
                                  href={source.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  class="block hover:opacity-80 transition-opacity"
                                  aria-label="Open source link"
                                >
                                  <!-- <img
                                    src="https://www.figma.com/api/mcp/asset/81b4c96a-be03-4ad8-89c4-f5f46b0470bd"
                                    alt="External link"
                                    class="block max-w-none size-full"
                                  /> -->
                                </a>
                              </div>
                            </div>
                            <div
                              class="font-normal text-[#b8b8b8] text-[16px] w-full leading-[1.5] whitespace-pre-wrap"
                              style="font-family: 'Outfit', sans-serif;"
                            >
                              {source.summary}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        </div>
      {/if}

      <div class="flex gap-[16px] items-start px-0 py-[40px] w-full">
        <div class="flex flex-[1_0_0] flex-col gap-[16px] items-start min-h-0">
          <div class="flex gap-[16px] items-center w-full">
            <div class="flex flex-col gap-[10px] items-start w-[482px]">
              <div
                class="font-semibold text-[#d2d2d2] text-[50px] tracking-[-1.5px] w-full leading-[1.1] whitespace-pre-wrap"
                style="font-family: var(--font-family-platypi);"
              >
                Other popular checks
              </div>
            </div>
            <div class="flex flex-[1_0_0] flex-row items-center self-stretch">
              <div
                class="flex flex-[1_0_0] flex-col gap-[10px] h-full items-start justify-center min-h-0"
              >
                {#each popularChecks.slice(0, 3) as check, index}
                  <div
                    class="bg-[#191919] flex flex-col gap-[10px] items-start pb-[24px] pt-[18px] px-[16px] rounded-[4px] w-full"
                  >
                    <div class="flex gap-[10px] items-start w-full">
                      <div
                        class="flex flex-[1_0_0] flex-col items-start justify-center min-h-0"
                      >
                        <div class="flex flex-col gap-[8px] items-start w-full">
                          <div
                            class="flex gap-[4px] h-[23px] items-center w-full"
                          >
                            <div class="flex gap-[2px] items-center">
                              <div
                                class="bg-transparent flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
                              >
                                <div class="mr-[-3px] size-[13px]">
                                  <img
                                    src="https://www.figma.com/api/mcp/asset/b5ebfb21-dbc5-440f-b099-a1c7302fdffd"
                                    alt="Status icon"
                                    class="block max-w-none size-full"
                                  />
                                </div>
                              </div>
                              <div
                                class="font-normal text-[#989898] text-[14px] w-[71px] leading-[20px] whitespace-pre-wrap"
                                style="font-family: 'Outfit', sans-serif;"
                              >
                                {check.status === 'confirmed'
                                  ? 'Confirmed'
                                  : 'Refuted'}
                              </div>
                            </div>
                          </div>
                          <div class="flex items-start w-full">
                            <div
                              class="flex flex-[1_0_0] flex-col items-start min-h-0"
                            >
                              <div
                                class="font-semibold text-[#d2d2d2] text-[20px] tracking-[-0.6px] w-full leading-[1.1] whitespace-pre-wrap"
                                style="font-family: var(--font-family-platypi);"
                              >
                                {check.text}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                {/each}
              </div>
              <div
                class="flex flex-[1_0_0] flex-row items-center ml-2 self-stretch"
              >
                <div
                  class="flex flex-[1_0_0] flex-col gap-[10px] h-full items-start min-h-0"
                >
                  {#each popularChecks.slice(3, 6) as check, index}
                    <div
                      class="bg-[#191919] flex flex-col gap-[10px] items-start pb-[24px] pt-[18px] px-[16px] rounded-[4px] w-full"
                    >
                      <div class="flex gap-[10px] items-start w-full">
                        <div
                          class="flex flex-[1_0_0] flex-col items-start justify-center min-h-0"
                        >
                          <div
                            class="flex flex-col gap-[8px] items-start w-full"
                          >
                            <div
                              class="flex gap-[4px] h-[23px] items-center w-full"
                            >
                              <div class="flex gap-[2px] items-center">
                                <div
                                  class="bg-transparent flex items-center justify-center pl-[4px] pr-[7px] py-[4px] rounded-[2px] size-[17px]"
                                >
                                  <div class="mr-[-3px] size-[13px]">
                                    <img
                                      src={check.status === 'confirmed'
                                        ? 'https://www.figma.com/api/mcp/asset/b5ebfb21-dbc5-440f-b099-a1c7302fdffd'
                                        : 'https://www.figma.com/api/mcp/asset/d50f1eb7-eb2c-4a64-82d4-f1f5af66d529'}
                                      alt="Status icon"
                                      class="block max-w-none size-full"
                                    />
                                  </div>
                                </div>
                                <div
                                  class="font-normal text-[#989898] text-[14px] w-[71px] leading-[20px] whitespace-pre-wrap"
                                  style="font-family: 'Outfit', sans-serif;"
                                >
                                  {check.status === 'confirmed'
                                    ? 'Confirmed'
                                    : 'Refuted'}
                                </div>
                              </div>
                            </div>
                            <div class="flex items-start w-full">
                              <div
                                class="flex flex-[1_0_0] flex-col items-start min-h-0"
                              >
                                <div
                                  class="font-semibold text-[#d2d2d2] text-[20px] tracking-[-0.6px] w-full leading-[1.1] whitespace-pre-wrap"
                                  style="font-family: var(--font-family-platypi);"
                                >
                                  {check.text}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  {/each}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Share Dialog -->
<ShareDialog bind:this={shareDialog} {statement} />
