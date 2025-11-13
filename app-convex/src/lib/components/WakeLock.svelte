<script lang="ts">
  interface Props {
    enabled: boolean;
  }

  const { enabled }: Props = $props();

  let wakeLock: WakeLockSentinel | null = null;
  $effect(() => {
    if (enabled) {
      navigator.wakeLock
        .request('screen')
        .then((lock) => {
          wakeLock = lock;
        })
        .catch((err) => {
          console.error('Failed to acquire wake lock:', err);
        });

      return () => {
        if (wakeLock) {
          wakeLock
            .release()
            .then(() => {
              wakeLock = null;
            })
            .catch((err) => {
              console.error('Failed to release wake lock:', err);
            });
        }
      };
    }
  });
</script>
