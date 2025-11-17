<script lang="ts">
  import { useQuery } from 'convex-svelte';

  import { goto, invalidate } from '$app/navigation';
  import { api } from '$convex/_generated/api';
  import { authClient } from '$lib/auth-client';
  import RedeemCreditsModal from '$lib/components/modals/RedeemCreditsModal.svelte';
  import SessionWizardModal, {
    type SessionConfiguration,
  } from '$lib/components/modals/SessionWizardModal.svelte';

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
    const startTime = new Date(session.startTime || session._creationTime);
    const formattedDate = startTime.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
    const formattedTime = startTime.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    // Format actual duration in minutes from session data
    const durationMinutes = Math.ceil((session.duration || 0) / (1000 * 60));
    const durationText =
      durationMinutes > 0 ? `${durationMinutes} min` : 'Less than 1 min';

    // Get source type display
    const sourceTypeDisplay =
      session.sourceType === 'recording' ? 'Audio File' : 'Microphone';

    // Calculate statements count from topics
    const statementCount = session.topics?.length || 0;

    return {
      id: session._id,
      name: session.displayName || 'Session',
      date: formattedDate,
      time: formattedTime,
      duration: durationText,
      sourceType: sourceTypeDisplay,
      statements: statementCount,
      topics: session.topics,
    };
  }

  let formattedSessions = $derived(userSessions.map(formatSessionForDisplay));

  // Event handlers
  function handleStartNewSession() {
    sessionWizardModal.open();
  }

  async function handleWizardComplete(config: SessionConfiguration) {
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

    await goto(`/?${params.toString()}`);
  }

  function handleRedeemCredits() {
    redeemCreditsModal.open();
  }

  function handleSettings() {
    // TODO: Open settings modal/page
    console.log('Settings clicked');
  }

  async function handleSessionClick(sessionId: string) {
    // Navigate to main app with the session ID
    await goto(`/?session=${sessionId}`);
  }

  async function handleLogout() {
    const result = await authClient.signOut();
    if (result.error) {
      console.error('Sign out error:', result.error);
      return;
    }
    await invalidate('app:token');
    await goto('/');
  }
</script>

<div class="bg-app-bg070e0e] min-h-screen w-full">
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
          <a href="/" aria-label="Home">
            <svg
              class="mr-4"
              width="129"
              height="14"
              viewBox="0 0 129 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M125.799 13.014L122.433 8.532L125.781 4.32H128.499L124.575 9.072L124.665 7.92L128.679 13.014H125.799ZM120.255 13.014V0H122.613V13.014H120.255Z"
                fill="#DFDFDF"
              />
              <path
                d="M115.859 13.1941C114.971 13.1941 114.173 12.9961 113.465 12.6001C112.757 12.2041 112.199 11.6641 111.791 10.9801C111.383 10.2961 111.179 9.52807 111.179 8.67607C111.179 7.81207 111.383 7.03807 111.791 6.35407C112.199 5.67007 112.757 5.13007 113.465 4.73407C114.185 4.32607 114.983 4.12207 115.859 4.12207C116.543 4.12207 117.173 4.24807 117.749 4.50007C118.325 4.75207 118.823 5.11207 119.243 5.58007L117.731 7.11007C117.503 6.85807 117.227 6.66607 116.903 6.53407C116.591 6.40207 116.243 6.33607 115.859 6.33607C115.427 6.33607 115.037 6.43807 114.689 6.64207C114.353 6.83407 114.083 7.10407 113.879 7.45207C113.687 7.78807 113.591 8.19007 113.591 8.65807C113.591 9.11407 113.687 9.52207 113.879 9.88207C114.083 10.2301 114.353 10.5061 114.689 10.7101C115.037 10.9021 115.427 10.9981 115.859 10.9981C116.255 10.9981 116.609 10.9321 116.921 10.8001C117.245 10.6561 117.521 10.4521 117.749 10.1881L119.279 11.7181C118.835 12.1981 118.325 12.5641 117.749 12.8161C117.173 13.0681 116.543 13.1941 115.859 13.1941Z"
                fill="#DFDFDF"
              />
              <path
                d="M106.535 13.1941C105.623 13.1941 104.813 13.0021 104.105 12.6181C103.397 12.2221 102.833 11.6821 102.413 10.9981C102.005 10.3141 101.801 9.53407 101.801 8.65807C101.801 7.79407 101.999 7.02607 102.395 6.35407C102.803 5.67007 103.355 5.13007 104.051 4.73407C104.747 4.32607 105.521 4.12207 106.373 4.12207C107.213 4.12207 107.951 4.31407 108.587 4.69807C109.235 5.07007 109.739 5.58607 110.099 6.24607C110.471 6.89407 110.657 7.63207 110.657 8.46007C110.657 8.61607 110.645 8.77807 110.621 8.94607C110.609 9.10207 110.579 9.28207 110.531 9.48607L103.223 9.50407V7.74007L109.433 7.72207L108.479 8.46007C108.455 7.94407 108.359 7.51207 108.191 7.16407C108.035 6.81607 107.801 6.55207 107.489 6.37207C107.189 6.18007 106.817 6.08407 106.373 6.08407C105.905 6.08407 105.497 6.19207 105.149 6.40807C104.801 6.61207 104.531 6.90607 104.339 7.29007C104.159 7.66207 104.069 8.10607 104.069 8.62207C104.069 9.15007 104.165 9.61207 104.357 10.0081C104.561 10.3921 104.849 10.6921 105.221 10.9081C105.593 11.1121 106.025 11.2141 106.517 11.2141C106.961 11.2141 107.363 11.1421 107.723 10.9981C108.083 10.8421 108.395 10.6141 108.659 10.3141L110.045 11.7001C109.625 12.1921 109.109 12.5641 108.497 12.8161C107.897 13.0681 107.243 13.1941 106.535 13.1941Z"
                fill="#DFDFDF"
              />
              <path
                d="M98.4789 13.014V8.028C98.4789 7.512 98.3169 7.092 97.9929 6.768C97.6689 6.444 97.2489 6.282 96.7329 6.282C96.3969 6.282 96.0969 6.354 95.8329 6.498C95.5689 6.642 95.3589 6.846 95.2029 7.11C95.0589 7.374 94.9869 7.68 94.9869 8.028L94.0689 7.56C94.0689 6.876 94.2129 6.282 94.5009 5.778C94.7889 5.262 95.1849 4.86 95.6889 4.572C96.2049 4.284 96.7929 4.14 97.4529 4.14C98.1129 4.14 98.6949 4.284 99.1989 4.572C99.7149 4.86 100.117 5.256 100.405 5.76C100.693 6.264 100.837 6.846 100.837 7.506V13.014H98.4789ZM92.6289 13.014V0H94.9869V13.014H92.6289Z"
                fill="#DFDFDF"
              />
              <path
                d="M88.2337 13.1941C87.3457 13.1941 86.5477 12.9961 85.8397 12.6001C85.1317 12.2041 84.5737 11.6641 84.1657 10.9801C83.7577 10.2961 83.5537 9.52807 83.5537 8.67607C83.5537 7.81207 83.7577 7.03807 84.1657 6.35407C84.5737 5.67007 85.1317 5.13007 85.8397 4.73407C86.5597 4.32607 87.3577 4.12207 88.2337 4.12207C88.9177 4.12207 89.5477 4.24807 90.1237 4.50007C90.6997 4.75207 91.1977 5.11207 91.6177 5.58007L90.1057 7.11007C89.8777 6.85807 89.6017 6.66607 89.2777 6.53407C88.9657 6.40207 88.6177 6.33607 88.2337 6.33607C87.8017 6.33607 87.4117 6.43807 87.0637 6.64207C86.7277 6.83407 86.4577 7.10407 86.2537 7.45207C86.0617 7.78807 85.9657 8.19007 85.9657 8.65807C85.9657 9.11407 86.0617 9.52207 86.2537 9.88207C86.4577 10.2301 86.7277 10.5061 87.0637 10.7101C87.4117 10.9021 87.8017 10.9981 88.2337 10.9981C88.6297 10.9981 88.9837 10.9321 89.2957 10.8001C89.6197 10.6561 89.8957 10.4521 90.1237 10.1881L91.6537 11.7181C91.2097 12.1981 90.6997 12.5641 90.1237 12.8161C89.5477 13.0681 88.9177 13.1941 88.2337 13.1941Z"
                fill="#DFDFDF"
              />
              <path
                d="M78.9445 13.194C78.0925 13.194 77.3305 13.002 76.6585 12.618C75.9865 12.234 75.4525 11.706 75.0565 11.034C74.6725 10.362 74.4805 9.60602 74.4805 8.76602C74.4805 7.93802 74.6725 7.19402 75.0565 6.53402C75.4405 5.86202 75.9625 5.33402 76.6225 4.95002C77.2825 4.56602 78.0205 4.37402 78.8365 4.37402C79.6045 4.37402 80.2825 4.54802 80.8705 4.89602C81.4705 5.24402 81.9385 5.73002 82.2745 6.35402C82.6225 6.96602 82.7965 7.67402 82.7965 8.47802C82.7965 8.57402 82.7905 8.68802 82.7785 8.82002C82.7665 8.94002 82.7425 9.08402 82.7065 9.25202H75.3805V8.17202H82.0225L81.5725 8.56802C81.5845 7.94402 81.4765 7.41002 81.2485 6.96602C81.0325 6.51002 80.7145 6.16202 80.2945 5.92202C79.8865 5.67002 79.3885 5.54402 78.8005 5.54402C78.1885 5.54402 77.6545 5.67602 77.1985 5.94002C76.7425 6.20402 76.3825 6.57602 76.1185 7.05602C75.8665 7.52402 75.7405 8.08202 75.7405 8.73002C75.7405 9.37802 75.8725 9.94802 76.1365 10.44C76.4125 10.932 76.7905 11.316 77.2705 11.592C77.7625 11.868 78.3265 12.006 78.9625 12.006C79.4785 12.006 79.9525 11.916 80.3845 11.736C80.8165 11.544 81.1825 11.262 81.4825 10.89L82.2925 11.718C81.8965 12.186 81.4045 12.552 80.8165 12.816C80.2405 13.068 79.6165 13.194 78.9445 13.194Z"
                fill="#DFDFDF"
              />
              <path
                d="M71.584 13.014V0.27002H72.844V13.014H71.584Z"
                fill="#DFDFDF"
              />
              <path
                d="M65.789 13.194C65.141 13.194 64.559 13.062 64.043 12.798C63.527 12.534 63.101 12.174 62.765 11.718C62.441 11.25 62.243 10.71 62.171 10.098V7.45202C62.243 6.82802 62.447 6.28802 62.783 5.83202C63.119 5.36402 63.545 5.00402 64.061 4.75202C64.589 4.50002 65.165 4.37402 65.789 4.37402C66.569 4.37402 67.271 4.57202 67.895 4.96802C68.519 5.35202 69.011 5.88002 69.371 6.55202C69.743 7.21202 69.929 7.96202 69.929 8.80202C69.929 9.63002 69.749 10.374 69.389 11.034C69.029 11.694 68.531 12.222 67.895 12.618C67.271 13.002 66.569 13.194 65.789 13.194ZM61.415 13.014V0.27002H62.675V6.62402L62.423 8.65802L62.675 10.746V13.014H61.415ZM65.573 11.988C66.173 11.988 66.701 11.856 67.157 11.592C67.613 11.316 67.967 10.938 68.219 10.458C68.483 9.96602 68.615 9.40802 68.615 8.78402C68.615 8.14802 68.483 7.59002 68.219 7.11002C67.967 6.63002 67.613 6.25202 67.157 5.97602C66.701 5.70002 66.179 5.56202 65.591 5.56202C65.003 5.56202 64.481 5.70002 64.025 5.97602C63.581 6.25202 63.233 6.63002 62.981 7.11002C62.729 7.59002 62.603 8.14802 62.603 8.78402C62.603 9.40802 62.729 9.96602 62.981 10.458C63.233 10.938 63.581 11.316 64.025 11.592C64.469 11.856 64.985 11.988 65.573 11.988Z"
                fill="#DFDFDF"
              />
              <path
                d="M55.8589 13.194C55.1749 13.194 54.5629 13.038 54.0229 12.726C53.4829 12.402 53.0569 11.964 52.7449 11.412C52.4449 10.86 52.2949 10.212 52.2949 9.46796V4.55396H53.5729V9.41396C53.5729 9.92996 53.6629 10.38 53.8429 10.764C54.0349 11.148 54.3049 11.448 54.6529 11.664C55.0009 11.88 55.4029 11.988 55.8589 11.988C56.5669 11.988 57.1249 11.754 57.5329 11.286C57.9529 10.818 58.1629 10.194 58.1629 9.41396V4.55396H59.4229V9.46796C59.4229 10.2 59.2729 10.848 58.9729 11.412C58.6729 11.976 58.2529 12.414 57.7129 12.726C57.1729 13.038 56.5549 13.194 55.8589 13.194Z"
                fill="#DFDFDF"
              />
              <path
                d="M46.475 13.194C45.659 13.194 44.915 12.996 44.243 12.6C43.583 12.204 43.055 11.67 42.659 10.998C42.275 10.326 42.083 9.57602 42.083 8.74802C42.083 7.93202 42.275 7.19402 42.659 6.53402C43.055 5.87402 43.583 5.35202 44.243 4.96802C44.915 4.57202 45.659 4.37402 46.475 4.37402C47.303 4.37402 48.047 4.56602 48.707 4.95002C49.367 5.33402 49.889 5.86202 50.273 6.53402C50.669 7.19402 50.867 7.93202 50.867 8.74802C50.867 9.58802 50.669 10.344 50.273 11.016C49.889 11.676 49.367 12.204 48.707 12.6C48.047 12.996 47.303 13.194 46.475 13.194ZM46.475 11.97C47.075 11.97 47.603 11.832 48.059 11.556C48.527 11.28 48.893 10.896 49.157 10.404C49.433 9.91202 49.571 9.36002 49.571 8.74802C49.571 8.13602 49.433 7.59602 49.157 7.12802C48.893 6.64802 48.527 6.27002 48.059 5.99402C47.603 5.71802 47.075 5.58002 46.475 5.58002C45.887 5.58002 45.359 5.71802 44.891 5.99402C44.423 6.27002 44.057 6.64802 43.793 7.12802C43.529 7.59602 43.397 8.13602 43.397 8.74802C43.397 9.37202 43.529 9.93002 43.793 10.422C44.057 10.902 44.423 11.28 44.891 11.556C45.359 11.832 45.887 11.97 46.475 11.97Z"
                fill="#DFDFDF"
              />
              <path
                d="M30.81 13.0141V11.7901H34.446C35.418 11.7901 36.276 11.5801 37.02 11.1601C37.764 10.7281 38.346 10.1401 38.766 9.39613C39.186 8.64013 39.396 7.77613 39.396 6.80413C39.396 5.83213 39.186 4.97413 38.766 4.23013C38.346 3.48613 37.764 2.90413 37.02 2.48413C36.276 2.05213 35.418 1.83613 34.446 1.83613H30.846V0.630127H34.482C35.382 0.630127 36.21 0.786126 36.966 1.09813C37.734 1.39813 38.4 1.83013 38.964 2.39413C39.54 2.94613 39.984 3.60013 40.296 4.35613C40.608 5.10013 40.764 5.92213 40.764 6.82213C40.764 7.69813 40.608 8.51413 40.296 9.27013C39.984 10.0261 39.546 10.6861 38.982 11.2501C38.418 11.8021 37.752 12.2341 36.984 12.5461C36.228 12.8581 35.406 13.0141 34.518 13.0141H30.81ZM30 13.0141V0.630127H31.314V13.0141H30Z"
                fill="#DFDFDF"
              />
              <path
                d="M14.3824 3.39311L5.28239 12.3306C5.13042 12.4801 4.92579 12.5639 4.71262 12.5639C4.49945 12.5639 4.29483 12.4801 4.14286 12.3306L0.242856 8.50068C0.166766 8.42586 0.106159 8.33679 0.0644945 8.23854C0.0228301 8.14029 0.000924584 8.03481 2.86425e-05 7.92809C-0.000867299 7.82138 0.0192638 7.71554 0.0592727 7.61661C0.0992815 7.51768 0.158385 7.42759 0.233207 7.3515C0.30803 7.27542 0.397107 7.21481 0.495352 7.17314C0.593598 7.13148 0.699088 7.10957 0.805799 7.10868C0.91251 7.10778 1.01835 7.12791 1.11728 7.16792C1.21622 7.20793 1.3063 7.26703 1.38239 7.34186L4.71262 10.6122L13.2439 2.23326C13.3977 2.08215 13.6052 1.99833 13.8208 2.00023C13.9276 2.00118 14.0331 2.02314 14.1314 2.06486C14.2296 2.10659 14.3187 2.16726 14.3936 2.24342C14.4684 2.31957 14.5275 2.40972 14.5675 2.50872C14.6074 2.60771 14.6275 2.71361 14.6266 2.82037C14.6256 2.92712 14.6037 3.03265 14.562 3.13092C14.5202 3.22919 14.4596 3.31828 14.3834 3.39311H14.3824ZM24.1425 2.24342C24.0678 2.1672 23.9787 2.10648 23.8804 2.06472C23.7821 2.02296 23.6766 2.00097 23.5698 2.00003C23.463 1.99909 23.3571 2.0192 23.2581 2.05922C23.1591 2.09924 23.069 2.15838 22.9929 2.23326L14.4616 10.6122L12.5492 8.73326C12.3954 8.58229 12.1879 8.49859 11.9724 8.50059C11.7569 8.50259 11.551 8.59012 11.4 8.74393C11.249 8.89773 11.1653 9.10521 11.1673 9.32073C11.1693 9.53624 11.2569 9.74213 11.4107 9.89311L13.8918 12.3306C14.0438 12.4801 14.2484 12.5639 14.4616 12.5639C14.6748 12.5639 14.8794 12.4801 15.0314 12.3306L24.1314 3.39311C24.2077 3.31838 24.2685 3.22936 24.3103 3.13112C24.3522 3.03288 24.3742 2.92735 24.3753 2.82058C24.3763 2.7138 24.3563 2.60787 24.3164 2.50883C24.2764 2.4098 24.2174 2.31961 24.1425 2.24342Z"
                fill="white"
              />
            </svg>
          </a>
        </div>
        <button
          onclick={handleLogout}
          class="flex items-center gap-2 px-4 py-2 hover:text-gray-600 border border-gray-600 hover:border-gray-500 bg-white text-gray-900 rounded-lg transition-colors"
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
        <div class="gap-[16px] h-[198px] grid grid-cols-4 items-start w-full">
          <!-- Start New Session -->
          <button
            onclick={handleStartNewSession}
            class="border border-[#191919] flex-1 col-span-1 h-[175px] rounded-[10px] hover:bg-[#191919] transition-colors"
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
                    <div class="flex flex-1 items-center justify-between">
                      <div class="flex flex-col gap-[4px]">
                        <!-- Session Name -->
                        <div class="flex gap-[8px] items-center">
                          <p
                            class="font-['Outfit'] font-semibold text-[20px] text-white leading-[1.2] text-left"
                          >
                            {session.name}
                          </p>
                          <!-- Source Type Badge -->
                          <span
                            class="bg-[#2a2a2a] text-[#b8b8b8] text-[12px] px-[8px] py-[2px] rounded-[4px] font-['Outfit'] font-normal"
                          >
                            {session.sourceType}
                          </span>
                        </div>
                        <!-- Session Details -->
                        <div class="flex gap-[12px] items-center">
                          <p
                            class="font-['Outfit'] font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
                          >
                            {session.date} at {session.time}
                          </p>
                          <span class="text-[#666666]">•</span>
                          <p
                            class="font-['Outfit'] font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
                          >
                            {session.duration}
                          </p>
                          {#if session.statements > 0}
                            <span class="text-[#666666]">•</span>
                            <p
                              class="font-['Outfit'] font-normal text-[14px] text-[#b8b8b8] leading-[1.5]"
                            >
                              {session.statements} statement{session.statements ===
                              1
                                ? ''
                                : 's'}
                            </p>
                          {/if}
                        </div>
                      </div>
                      <!-- Arrow Icon -->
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
