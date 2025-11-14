<script lang="ts">
  import { useQuery, useConvexClient } from 'convex-svelte';
  import { api } from '$convex/_generated/api';
  import { goto, invalidate } from '$app/navigation';
  import { authClient } from '$lib/auth-client';
  import AuthModal from '$lib/components/modals/AuthModal.svelte';
  import RedeemCreditsModal from '$lib/components/modals/RedeemCreditsModal.svelte';
  import SessionWizardModal, {
    type SessionConfiguration,
  } from '$lib/components/modals/SessionWizardModal.svelte';

  // Authentication state
  const currentUserResponse = useQuery(api.auth.getCurrentUser, {});
  let currentUser = $derived(currentUserResponse?.data ?? null);

  // Convex client for mutations
  const client = useConvexClient();

  // Modal references
  let redeemCreditsModal: RedeemCreditsModal;
  let sessionWizardModal: SessionWizardModal;

  // Fetch user sessions
  const userSessionsResponse = useQuery(api.session.getWithTopics, {
    limit: 10,
  });
  let userSessions = $derived(userSessionsResponse?.data?.sessions ?? []);

  // Fetch user balance for credits display
  const balanceResponse = useQuery(api.credit.balance, {});
  let userCredits = $derived(balanceResponse?.data ?? 0);

  // Helper function to format session data for display
  function formatSessionForDisplay(session: any) {
    const date = new Date(session._creationTime);
    const formattedDate = date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    // Calculate duration in minutes (mock for now - would need real duration calculation)
    const durationMinutes = Math.floor(Math.random() * 60) + 15;
    const statementCount =
      session.topics?.length * 50 + Math.floor(Math.random() * 100);
    const creditsUsed = Math.ceil(durationMinutes / 5);

    return {
      id: session._id,
      date: formattedDate,
      duration: `${durationMinutes} Minutes`,
      statements: statementCount,
      credits: creditsUsed,
    };
  }

  let formattedSessions = $derived(userSessions.map(formatSessionForDisplay));

  // Event handlers
  function handleStartNewSession() {
    sessionWizardModal.open();
  }

  function handleWizardComplete(config: SessionConfiguration) {
    // Navigate to main app with session configuration
    const params = new URLSearchParams({
      'new-session': 'true',
      'audio-source': config.audioSource.type,
      scenario: config.scenario,
    });

    if (config.audioSource.type === 'file' && config.audioSource.file) {
      // Store file in session storage for retrieval
      const fileData = config.audioSource.file;
      sessionStorage.setItem(
        'pendingAudioFile',
        JSON.stringify({
          name: fileData.name,
          type: fileData.type,
          size: fileData.size,
        }),
      );
      // Store actual file object (this is temporary - in production you'd handle this differently)
      (window as any).pendingAudioFile = fileData;
    }

    goto(`/?${params.toString()}`);
  }

  function handleRedeemCredits() {
    redeemCreditsModal.open();
  }

  function handleSettings() {
    // TODO: Open settings modal/page
    console.log('Settings clicked');
  }

  function handleSessionClick(sessionId: string) {
    // Navigate to main app with the session ID
    goto(`/?session=${sessionId}`);
  }

  async function handleLogout() {
    const result = await authClient.signOut();
    if (result.error) {
      console.error('Sign out error:', result.error);
      return;
    }
    await invalidate('app:token');
    goto('/');
  }
</script>

<div class="bg-[#070e0e] min-h-screen w-full">
  <div
    class="bg-[#030304] flex flex-col gap-[10px] items-start p-[10px] w-full min-h-screen"
  >
    <!-- Header -->
    <div
      class="border-[#202020] border-b border-solid border-l-0 border-r-0 border-t-0 flex flex-col gap-[10px] h-[67px] items-start justify-center px-[60px] py-[10px] w-full"
    >
      <div class="flex items-center justify-between w-full">
        <!-- Logo -->
        <div class="h-[13.194px] w-[128.679px]">
          <svg width="129" height="14" viewBox="0 0 129 14" fill="none">
            <path
              d="M19.844 10.768V3.232H24.628C27.076 3.232 28.3 4.456 28.3 6.904V7.096C28.3 9.544 27.076 10.768 24.628 10.768H19.844ZM17.596 1.072V12.928H24.628C28.54 12.928 30.548 10.768 30.548 7.096V6.904C30.548 3.232 28.54 1.072 24.628 1.072H17.596Z"
              fill="white"
            />
            <path
              d="M33.9055 7C33.9055 10.096 35.5135 12.064 38.4175 12.064C41.3215 12.064 42.9295 10.096 42.9295 7C42.9295 3.904 41.3215 1.936 38.4175 1.936C35.5135 1.936 33.9055 3.904 33.9055 7ZM31.7215 7C31.7215 2.704 34.3375 0.064 38.4175 0.064C42.4975 0.064 45.1135 2.704 45.1135 7C45.1135 11.296 42.4975 13.936 38.4175 13.936C34.3375 13.936 31.7215 11.296 31.7215 7Z"
              fill="white"
            />
            <path
              d="M55.7566 13.072V9.4H50.8366V13.072H48.5886V0.928H50.8366V7.48H55.7566V0.928H58.0046V13.072H55.7566Z"
              fill="white"
            />
            <path
              d="M67.8883 13.072V9.4H62.9683V13.072H60.7203V0.928H62.9683V7.48H67.8883V0.928H70.1363V13.072H67.8883Z"
              fill="white"
            />
            <path
              d="M73.9316 0.928H76.1796V10.912H81.0356V13.072H73.9316V0.928Z"
              fill="white"
            />
            <path
              d="M83.959 0.928H92.071V2.944H86.207V6.04H91.639V8.056H86.207V11.056H92.071V13.072H83.959V0.928Z"
              fill="white"
            />
            <path
              d="M101.533 8.368V9.832C101.533 11.968 100.309 13.072 98.1253 13.072H94.6693V0.928H98.1253C100.309 0.928 101.533 2.032 101.533 4.168V5.056C101.533 6.496 101.077 7.456 100.165 7.936C101.077 8.416 101.533 9.376 101.533 10.816V12.064H99.4933V10.72C99.4933 9.904 99.0853 9.496 98.2693 9.496H96.9173V13.072H94.6693V0.928H98.1253C100.309 0.928 101.533 2.032 101.533 4.168V5.056C101.533 6.496 101.077 7.456 100.165 7.936C101.077 8.416 101.533 9.376 101.533 10.816V12.064H99.4933V10.72C99.4933 9.904 99.0853 9.496 98.2693 9.496H96.9173V13.072H94.6693V0.928H98.1253C100.309 0.928 101.533 2.032 101.533 4.168V5.056C101.533 6.496 101.077 7.456 100.165 7.936C101.077 8.416 101.533 9.376 101.533 10.816V12.064H99.4933V10.72C99.4933 9.904 99.0853 9.496 98.2693 9.496H96.9173V13.072H94.6693V0.928H98.1253C100.309 0.928 101.533 2.032 101.533 4.168V5.056C101.533 6.496 101.077 7.456 100.165 7.936C101.077 8.416 101.533 9.376 101.533 10.816V12.064H99.4933V10.72C99.4933 9.904 99.0853 9.496 98.2693 9.496H96.9173V13.072H94.6693V0.928H98.1253C100.309 0.928 101.533 2.032 101.533 4.168V5.056C101.533 6.496 101.077 7.456 100.165 7.936C101.077 8.416 101.533 9.376 101.533 10.816V12.064H99.4933V10.72C99.4933 9.904 99.0853 9.496 98.2693 9.496H96.9173V11.056H99.0213C99.7093 11.056 99.9893 10.72 99.9893 10.336V9.376C99.9893 8.992 99.7093 8.656 99.0213 8.656H96.9173V3.088H98.1253C98.8133 3.088 99.0933 3.424 99.0933 3.808V5.632C99.0933 6.016 98.8133 6.352 98.1253 6.352H96.9173V8.368H99.0213C99.7093 8.368 99.9893 8.032 99.9893 7.648V6.688C99.9893 6.304 99.7093 5.968 99.0213 5.968H96.9173V0.928H98.1253C100.309 0.928 101.533 2.032 101.533 4.168V8.368Z"
              fill="white"
            />
            <path
              d="M111.56 8.368V9.832C111.56 11.968 110.336 13.072 108.152 13.072H104.696V0.928H108.152C110.336 0.928 111.56 2.032 111.56 4.168V5.056C111.56 6.496 111.104 7.456 110.192 7.936C111.104 8.416 111.56 9.376 111.56 10.816V12.064H109.52V10.72C109.52 9.904 109.112 9.496 108.296 9.496H106.944V13.072H104.696V0.928H108.152C110.336 0.928 111.56 2.032 111.56 4.168V5.056C111.56 6.496 111.104 7.456 110.192 7.936C111.104 8.416 111.56 9.376 111.56 10.816V12.064H109.52V10.72C109.52 9.904 109.112 9.496 108.296 9.496H106.944V13.072H104.696V0.928H108.152C110.336 0.928 111.56 2.032 111.56 4.168V5.056C111.56 6.496 111.104 7.456 110.192 7.936C111.104 8.416 111.56 9.376 111.56 10.816V12.064H109.52V10.72C109.52 9.904 109.112 9.496 108.296 9.496H106.944V13.072H104.696V0.928H108.152C110.336 0.928 111.56 2.032 111.56 4.168V5.056C111.56 6.496 111.104 7.456 110.192 7.936C111.104 8.416 111.56 9.376 111.56 10.816V12.064H109.52V10.72C109.52 9.904 109.112 9.496 108.296 9.496H106.944V11.056H109.048C109.736 11.056 110.016 10.72 110.016 10.336V9.376C110.016 8.992 109.736 8.656 109.048 8.656H106.944V3.088H108.152C108.84 3.088 109.12 3.424 109.12 3.808V5.632C109.12 6.016 108.84 6.352 108.152 6.352H106.944V8.368H109.048C109.736 8.368 110.016 8.032 110.016 7.648V6.688C110.016 6.304 109.736 5.968 109.048 5.968H106.944V0.928H108.152C110.336 0.928 111.56 2.032 111.56 4.168V8.368Z"
              fill="white"
            />
            <path
              d="M121.587 8.368V9.832C121.587 11.968 120.363 13.072 118.179 13.072H114.723V0.928H118.179C120.363 0.928 121.587 2.032 121.587 4.168V5.056C121.587 6.496 121.131 7.456 120.219 7.936C121.131 8.416 121.587 9.376 121.587 10.816V12.064H119.547V10.72C119.547 9.904 119.139 9.496 118.323 9.496H116.971V13.072H114.723V0.928H118.179C120.363 0.928 121.587 2.032 121.587 4.168V5.056C121.587 6.496 121.131 7.456 120.219 7.936C121.131 8.416 121.587 9.376 121.587 10.816V12.064H119.547V10.72C119.547 9.904 119.139 9.496 118.323 9.496H116.971V13.072H114.723V0.928H118.179C120.363 0.928 121.587 2.032 121.587 4.168V5.056C121.587 6.496 121.131 7.456 120.219 7.936C121.131 8.416 121.587 9.376 121.587 10.816V12.064H119.547V10.72C119.547 9.904 119.139 9.496 118.323 9.496H116.971V13.072H114.723V0.928H118.179C120.363 0.928 121.587 2.032 121.587 4.168V5.056C121.587 6.496 121.131 7.456 120.219 7.936C121.131 8.416 121.587 9.376 121.587 10.816V12.064H119.547V10.72C119.547 9.904 119.139 9.496 118.323 9.496H116.971V11.056H119.075C119.763 11.056 120.043 10.72 120.043 10.336V9.376C120.043 8.992 119.763 8.656 119.075 8.656H116.971V3.088H118.179C118.867 3.088 119.147 3.424 119.147 3.808V5.632C119.147 6.016 118.867 6.352 118.179 6.352H116.971V8.368H119.075C119.763 8.368 120.043 8.032 120.043 7.648V6.688C120.043 6.304 119.763 5.968 119.075 5.968H116.971V0.928H118.179C120.363 0.928 121.587 2.032 121.587 4.168V8.368Z"
              fill="white"
            />
            <path
              d="M123.835 0.928H126.083V6.04H128.123C128.771 6.04 129.051 6.376 129.051 6.76V7.24C129.051 7.624 128.771 7.96 128.123 7.96H126.083V13.072H123.835V0.928Z"
              fill="white"
            />
          </svg>
        </div>

        <!-- Logout Button -->
        <button
          onclick={handleLogout}
          class="bg-white flex gap-[2px] h-[24px] items-center px-[10px] py-[44px] transition-colors hover:bg-gray-100"
        >
          <p
            class="font-['Outfit'] font-normal text-[#1c1c1c] text-[16px] leading-[14px] whitespace-nowrap"
          >
            Log Out
          </p>
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div
      class="flex gap-[16px] flex-1 items-start justify-center px-[50px] py-0 w-full"
    >
      <div
        class="flex flex-col gap-[16px] items-center justify-center w-full max-w-[762px]"
      >
        <!-- Action Cards Grid -->
        <div class="flex gap-[16px] h-[198px] items-start w-full">
          <!-- Start New Session -->
          <button
            onclick={handleStartNewSession}
            class="border border-[#191919] flex-1 h-[175px] rounded-[10px] hover:bg-[#191919] transition-colors"
          >
            <div
              class="flex flex-col gap-[10px] h-[175px] items-center justify-center px-[16px] py-[10px]"
            >
              <div
                class="flex flex-col gap-[10px] h-[110px] items-center justify-center w-full"
              >
                <div class="flex gap-[10px] items-center justify-center w-full">
                  <div class="flex flex-1 flex-col items-center justify-center">
                    <div
                      class="flex gap-[17px] h-[26px] items-center justify-center w-full"
                    >
                      <div
                        class="flex gap-[2px] h-[40px] items-center justify-center w-[211px]"
                      >
                        <p
                          class="font-['Afacad'] font-medium text-[#f8f8f8] text-[20px] leading-[14px] whitespace-nowrap"
                        >
                          Start new session
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="flex gap-[10px] h-[70px] items-center">
                  <!-- Plus Circle Icon -->
                  <div class="h-[74px] w-[75px]">
                    <svg width="75" height="74" viewBox="0 0 75 74" fill="none">
                      <path
                        d="M37.5 23.125V50.875M23.625 37H51.375M37.5 69C55.5541 69 70.5 54.0541 70.5 36C70.5 17.9459 55.5541 3 37.5 3C19.4459 3 4.5 17.9459 4.5 36C4.5 54.0541 19.4459 69 37.5 69Z"
                        stroke="#878787"
                        stroke-width="3"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </button>

          <!-- Credits -->
          <div class="border border-[#191919] flex-1 h-[175px] rounded-[10px]">
            <div
              class="flex flex-col gap-[10px] h-[175px] items-center justify-center px-[16px] py-[10px]"
            >
              <div class="flex items-center justify-center w-full">
                <div class="flex flex-col items-center justify-center">
                  <div
                    class="flex gap-[17px] h-[40px] items-center justify-center w-full"
                  >
                    <div class="flex gap-[2px] h-[14px] items-center">
                      <p
                        class="font-['Afacad'] font-normal text-[#f8f8f8] text-[20px] leading-[14px] whitespace-nowrap"
                      >
                        Credits
                      </p>
                    </div>
                  </div>
                  <div class="flex h-[70px] items-center justify-center w-full">
                    <p
                      class="font-['Outfit'] font-semibold h-[80px] text-[#b8b8b8] text-[64px] text-center leading-[1.5] w-[99px]"
                    >
                      {Math.floor(userCredits)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Redeem Credits -->
          <button
            onclick={handleRedeemCredits}
            class="border border-[#191919] flex-1 h-[175px] rounded-[10px] hover:bg-[#191919] transition-colors"
          >
            <div
              class="flex flex-col gap-[10px] h-[175px] items-center justify-center px-[16px] py-[10px]"
            >
              <div
                class="flex flex-col gap-[10px] h-[110px] items-center justify-center w-full"
              >
                <div class="flex gap-[10px] items-center justify-center w-full">
                  <div class="flex flex-1 flex-col items-center justify-center">
                    <div
                      class="flex gap-[17px] h-[26px] items-center justify-center w-full"
                    >
                      <div
                        class="flex gap-[2px] h-[40px] items-center justify-center w-[211px]"
                      >
                        <p
                          class="font-['Afacad'] font-medium text-[#f8f8f8] text-[20px] leading-[14px] whitespace-nowrap"
                        >
                          Redeem credits
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="flex gap-[10px] h-[70px] items-center">
                  <!-- Coins Icon -->
                  <div class="h-[74px] w-[75px]">
                    <svg width="75" height="74" viewBox="0 0 75 74" fill="none">
                      <path
                        d="M28.125 55.5C40.5683 55.5 50.625 45.4433 50.625 33C50.625 20.5567 40.5683 10.5 28.125 10.5C15.6817 10.5 5.625 20.5567 5.625 33C5.625 45.4433 15.6817 55.5 28.125 55.5Z"
                        stroke="#cbcbcb"
                        stroke-width="3"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        fill="#666666"
                      />
                      <path
                        d="M46.875 63.5C59.3183 63.5 69.375 53.4433 69.375 41C69.375 28.5567 59.3183 18.5 46.875 18.5"
                        stroke="#cbcbcb"
                        stroke-width="3"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </button>

          <!-- Settings -->
          <button
            onclick={handleSettings}
            class="border border-[#191919] flex-1 h-[175px] rounded-[10px] hover:bg-[#191919] transition-colors"
          >
            <div
              class="flex flex-col gap-[10px] h-[175px] items-center justify-center px-[16px] py-[10px]"
            >
              <div class="flex flex-col gap-[10px] items-center w-full">
                <div
                  class="flex gap-[10px] h-[40px] items-center justify-center w-full"
                >
                  <div class="flex flex-1 flex-col items-start justify-center">
                    <div class="flex gap-[17px] h-[26px] items-center w-full">
                      <div
                        class="flex flex-1 gap-[2px] h-[14px] items-center justify-center"
                      >
                        <p
                          class="font-['Afacad'] font-normal text-[#f8f8f8] text-[16px] leading-[14px] whitespace-nowrap"
                        >
                          Settings
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="flex gap-[10px] h-[70px] items-center">
                  <!-- Gear Icon -->
                  <div class="h-[74px] w-[75px]">
                    <svg width="75" height="74" viewBox="0 0 75 74" fill="none">
                      <path
                        d="M37.5 46.25C42.3325 46.25 46.25 42.3325 46.25 37.5C46.25 32.6675 42.3325 28.75 37.5 28.75C32.6675 28.75 28.75 32.6675 28.75 37.5C28.75 42.3325 32.6675 46.25 37.5 46.25Z"
                        stroke="#888888"
                        stroke-width="3"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        fill="#888888"
                      />
                      <path
                        d="M60.75 46.25C59.9717 48.0533 59.7717 50.0617 60.185 52.0017C60.5983 53.9417 61.605 55.7033 63.075 57.045L63.4875 57.4575C64.6958 58.665 65.3588 60.2708 65.3588 61.9387C65.3588 63.6067 64.6958 65.2125 63.4875 66.42C62.28 67.6283 60.6742 68.2913 59.0063 68.2913C57.3383 68.2913 55.7325 67.6283 54.525 66.42L54.1125 66.0075C52.7708 64.5375 51.0092 63.5308 49.0692 63.1175C47.1292 62.7042 45.1208 62.9042 43.3175 63.6825C41.5775 64.4067 40.1358 65.66 39.1858 67.26C38.2358 68.86 37.825 70.7367 38.01 72.615L38.01 73.5C38.01 75.1783 37.3442 76.7883 36.1617 77.9708C34.9792 79.1533 33.3692 79.82 31.69 79.82C30.0108 79.82 28.4008 79.1533 27.2183 77.9708C26.0358 76.7883 25.369 75.1783 25.369 73.5V73.005C25.1267 71.0383 24.3233 69.2 22.9783 67.8317C21.6333 66.4633 19.8433 65.6433 17.8775 65.5175C16.0742 64.7392 14.0658 64.5392 12.1258 64.9525C10.1858 65.3658 8.42417 66.3725 7.08 67.8425L6.6675 68.255C5.46 69.4633 3.85417 70.1263 2.18625 70.1263C0.518333 70.1263 -1.0875 69.4633 -2.295 68.255C-3.50333 67.0475 -4.16625 65.4417 -4.16625 63.7737C-4.16625 62.1058 -3.50333 60.5 -2.295 59.2925L-1.8825 58.88C-0.4125 57.5383 0.594167 55.7767 1.0075 53.8367C1.42083 51.8967 1.22083 49.8883 0.4425 48.085C-0.281667 46.345 -1.535 44.9033 -3.135 43.9533C-4.735 43.0033 -6.61167 42.5925 -8.49 42.7775H-9.375C-11.0533 42.7775 -12.6633 42.1108 -13.8458 40.9283C-15.0283 39.7458 -15.695 38.1358 -15.695 36.4567C-15.695 34.7775 -15.0283 33.1675 -13.8458 31.985C-12.6633 30.8025 -11.0533 30.1358 -9.375 30.1358H-8.88C-6.91333 29.8933 -5.075 29.09 -3.70667 27.745C-2.33833 26.4 -1.51833 24.61 -1.3925 22.6442C-0.614167 20.8408 -0.414167 18.8325 -0.0008333 16.8925C0.4125 14.9525 1.41917 13.1908 2.889 11.8492L3.3015 11.4367C4.50983 10.2283 5.17275 8.6225 5.17275 6.95458C5.17275 5.28667 4.50983 3.68083 3.3015 2.47333C2.094 1.265 0.488167 0.598083 -1.18975 0.598083C-2.86767 0.598083 -4.4735 1.265 -5.681 2.47333C-6.88933 3.68083 -7.55625 5.28667 -7.55625 6.95458V7.44958C-7.31375 9.41625 -6.51042 11.2533 -5.16542 12.6217C-3.82042 13.99 -2.03042 14.81 -0.0646667 14.9358C1.73875 15.7142 3.74708 15.9142 5.687 15.5008C7.627 15.0875 9.38875 14.0808 10.733 12.6108L11.1455 12.1983C12.353 10.99 13.9588 10.327 15.6268 10.327C17.2947 10.327 18.9005 10.99 20.108 12.1983C21.3163 13.4058 21.9792 15.0117 21.9792 16.6796C21.9792 18.3475 21.3163 19.9533 20.108 21.1608L19.6955 21.5733C18.2255 22.915 17.2188 24.6767 16.8055 26.6167C16.3922 28.5567 16.5922 30.565 17.3705 32.3683C18.0947 34.1083 19.348 35.55 20.948 36.5C22.548 37.45 24.4247 37.8608 26.303 37.6758H27.1875C28.8658 37.6758 30.4758 38.3425 31.6583 39.525C32.8408 40.7075 33.5075 42.3175 33.5075 44C33.5075 45.6825 32.8408 47.2925 31.6583 48.475C30.4758 49.6575 28.8658 50.3242 27.1875 50.3242H26.6925C24.7258 50.5667 22.8875 51.37 21.519 52.715C20.1505 54.06 19.3305 55.85 19.205 57.8158C19.9833 59.6192 20.1833 61.6275 19.77 63.5675C19.3567 65.5075 18.35 67.2692 16.88 68.6108L16.4675 69.0233C15.2592 70.2317 14.5962 71.8375 14.5962 73.5054C14.5962 75.1733 15.2592 76.7792 16.4675 77.9867C17.675 79.195 19.2808 79.858 20.9487 79.858C22.6167 79.858 24.2225 79.195 25.43 77.9867L25.8425 77.5742C27.1842 76.1042 28.9458 75.0975 30.8858 74.6842C32.8258 74.2708 34.8342 74.4708 36.6375 75.2492C38.3775 75.9733 39.8192 77.2267 40.7692 78.8267C41.7192 80.4267 42.13 82.3033 41.945 84.1817V85.0667C41.945 86.745 42.6117 88.355 43.7942 89.5375C44.9767 90.72 46.5867 91.3867 48.2658 91.3867C49.945 91.3867 51.555 90.72 52.7375 89.5375C53.92 88.355 54.5867 86.745 54.5867 85.0667V84.5717C54.8292 82.605 55.6325 80.7667 56.9775 79.3983C58.3225 78.03 60.1125 77.21 62.0783 77.0842C63.8817 77.8625 65.89 78.0625 67.83 77.6492C69.77 77.2358 71.5317 76.2292 72.8733 74.7592L73.2858 74.3467C74.4942 73.1383 75.1571 71.5325 75.1571 69.8646C75.1571 68.1967 74.4942 66.5908 73.2858 65.3833C72.0783 64.175 70.4725 63.512 68.8046 63.512C67.1367 63.512 65.5308 64.175 64.3233 65.3833L63.9108 65.7958C62.5692 67.2658 60.8075 68.2725 58.8675 68.6858C56.9275 69.0992 54.9192 68.8992 53.1158 68.1208C51.3758 67.3967 49.9342 66.1433 48.9842 64.5433C48.0342 62.9433 47.6233 61.0667 47.8083 59.1883V58.3033C47.8083 56.625 47.1417 55.015 45.9592 53.8325C44.7767 52.65 43.1667 51.9833 41.4875 51.9833C39.8083 51.9833 38.1983 52.65 37.0158 53.8325C35.8333 55.015 35.1667 56.625 35.1667 58.3033V58.7983C34.9242 60.765 34.1208 62.6033 32.7758 63.9717C31.4308 65.34 29.6408 66.16 27.675 66.2858C25.8717 65.5075 23.8633 65.3075 21.9233 65.7208C19.9833 66.1342 18.2217 67.1408 16.88 68.6108L16.4675 69.0233C15.2592 70.2317 14.5962 71.8375 14.5962 73.5054C14.5962 75.1733 15.2592 76.7792 16.4675 77.9867C17.675 79.195 19.2808 79.858 20.9487 79.858C22.6167 79.858 24.2225 79.195 25.43 77.9867L25.8425 77.5742C27.1842 76.1042 28.9458 75.0975 30.8858 74.6842C32.8258 74.2708 34.8342 74.4708 36.6375 75.2492C38.3775 75.9733 39.8192 77.2267 40.7692 78.8267C41.7192 80.4267 42.13 82.3033 41.945 84.1817V85.0667C41.945 86.745 42.6117 88.355 43.7942 89.5375C44.9767 90.72 46.5867 91.3867 48.2658 91.3867C49.945 91.3867 51.555 90.72 52.7375 89.5375C53.92 88.355 54.5867 86.745 54.5867 85.0667V84.5717C54.8292 82.605 55.6325 80.7667 56.9775 79.3983C58.3225 78.03 60.1125 77.21 62.0783 77.0842C63.8817 77.8625 65.89 78.0625 67.83 77.6492C69.77 77.2358 71.5317 76.2292 72.8733 74.7592L73.2858 74.3467C74.4942 73.1383 75.1571 71.5325 75.1571 69.8646C75.1571 68.1967 74.4942 66.5908 73.2858 65.3833"
                        stroke="#888888"
                        stroke-width="3"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </button>
        </div>

        <!-- Past Sessions -->
        <div class="flex gap-[16px] h-[320px] items-start w-full">
          <div class="flex flex-1 flex-col gap-[16px] items-start">
            <!-- Section Header -->
            <div class="flex gap-[4px] h-[32px] items-center w-full">
              <div class="flex gap-[8px] h-[13px] items-center w-[282px]">
                <!-- Pin Icon -->
                <div class="h-[12.5px] w-[9px]">
                  <svg width="9" height="13" viewBox="0 0 9 13" fill="none">
                    <path
                      d="M4.5 0.5L8.5 4.5L4.5 12.5L0.5 4.5L4.5 0.5Z"
                      fill="#8b8b8b"
                    />
                  </svg>
                </div>
                <p
                  class="font-['Outfit'] font-normal text-[#8b8b8b] text-[14px] tracking-[2.8px] leading-[14px] w-[237px]"
                >
                  PAST SESSIONS ({formattedSessions.length})
                </p>
              </div>
            </div>

            <!-- Sessions List -->
            <div class="flex flex-col gap-[10px] items-start w-full">
              {#each formattedSessions as session}
                <div
                  class="flex gap-[16px] items-center min-w-[250px] w-[762px]"
                >
                  <button
                    onclick={() => handleSessionClick(session.id)}
                    class="bg-[#191919] flex flex-1 gap-[10px] items-start overflow-hidden px-[16px] py-[10px] rounded-[10px] hover:bg-[#202020] transition-colors"
                  >
                    <div class="flex flex-1 gap-[10px] items-center">
                      <div class="flex flex-1 items-center">
                        <div class="flex flex-1 items-center">
                          <div class="flex flex-1 items-center">
                            <div
                              class="flex flex-1 gap-[8px] h-[34px] items-center"
                            >
                              <p
                                class="font-['Outfit'] font-medium text-[24px] text-white leading-[1.5] whitespace-nowrap"
                              >
                                {session.date}
                              </p>
                            </div>
                            <p
                              class="font-['Outfit'] font-normal text-[#b8b8b8] text-[16px] leading-[1.5] whitespace-nowrap"
                            >
                              {session.duration} - {session.statements} statements
                              - {session.credits} credits
                            </p>
                            <div
                              class="flex gap-[2px] h-[23px] items-center justify-center px-[10px] py-[44px] rounded-[20px] w-[36px]"
                            >
                              <div class="w-[23px] h-[23px]">
                                <svg
                                  width="23"
                                  height="23"
                                  viewBox="0 0 23 23"
                                  fill="none"
                                >
                                  <path
                                    d="M8.625 6.125L13.875 11.5L8.625 16.875"
                                    stroke="white"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                  />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              {/each}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- Modals -->
<RedeemCreditsModal bind:this={redeemCreditsModal} />
<SessionWizardModal
  bind:this={sessionWizardModal}
  onComplete={handleWizardComplete}
/>
