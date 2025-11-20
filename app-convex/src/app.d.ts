// See https://svelte.dev/docs/kit/types#app.d.ts

import type { SessionConfiguration } from '$lib/audio/sources';

// for information about these interfaces
declare global {
  namespace App {
    // interface Error {}

    interface Locals {
      token?: string;
    }
    // interface PageData {}
    interface PageState {
      config?: SessionConfiguration;
    }
    // interface Platform {}
  }
}

export {};
