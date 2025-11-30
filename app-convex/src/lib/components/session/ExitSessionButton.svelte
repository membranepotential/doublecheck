<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';

  async function onExitSession() {
    await goto(resolve('/(user)/dashboard'));
  }
</script>

<button
  onclick={onExitSession}
  class="font-medium bg-white text-charcoal px-4 py-2 rounded-xl text-[18px] hover:brightness-80 transition duration-200 cursor-pointer font-family-outfit"
  aria-label="Exit and go to dashboard"
>
  Exit Session
</button>
