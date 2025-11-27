<script module>
  import { defineMeta } from '@storybook/addon-svelte-csf';

  import TopicsSlider from '$lib/components/home/TopicsSlider.svelte';

  const { Story } = defineMeta({
    title: 'home/TopicsSlider',
    component: TopicsSlider,
  });
</script>

<Story name="Default" />
<Story name="Desktop" globals={{ viewport: { value: 'desktop' } }} />
<Story name="Mobile" globals={{ viewport: { value: 'mobile2' } }} />
