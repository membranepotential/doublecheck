/**
 * Centralized modal controller using Svelte 5 runes and Promises
 *
 * Usage:
 * ```typescript
 * // Modals without data - return type is automatically inferred
 * const config = await modals.open('sessionWizard');
 * if (config) {
 *   // config is typed as SessionConfiguration
 *   config.audioSource // ✓ TypeScript knows this exists
 * }
 *
 * // Modals with data - data parameter is required and typed
 * const result = await modals.open('insufficientCredits', {
 *   availableCredits: 50,
 *   requiredCredits: 100
 * });
 * if (result?.action === 'redeem') {
 *   // result.action is typed as 'redeem'
 * }
 * ```
 */

import type { SessionConfiguration } from './audio/sources';
import type { Props as AuthProps } from '$lib/components/modals/AuthModal.svelte';
import type { Props as InsufficientCreditsProps } from '$lib/components/modals/InsufficientCreditsModal.svelte';
import type { Props as ShareDialogProps } from '$lib/components/modals/ShareDialog.svelte';

// Define return types for each modal
export interface AuthResult {
  success: boolean;
}

export interface InsufficientCreditsResult {
  action: 'redeem';
}

export interface RedeemCreditsResult {
  success: boolean;
  credits: number;
}

export interface EndSessionResult {
  confirmed: boolean;
}

// Map modal types to their return types
export interface ModalReturnTypeMap {
  auth: AuthResult;
  sessionWizard: SessionConfiguration;
  insufficientCredits: InsufficientCreditsResult;
  redeemCredits: RedeemCreditsResult;
  shareDialog: void;
  endSession: EndSessionResult;
}

// Map modal types to their input data types
export interface ModalDataTypeMap {
  auth: AuthProps;
  sessionWizard: Record<string, never>;
  insufficientCredits: InsufficientCreditsProps;
  redeemCredits: Record<string, never>;
  shareDialog: ShareDialogProps;
  endSession: Record<string, never>;
}

export type ModalType = keyof ModalReturnTypeMap;

type ModalState =
  | {
      type: null;
      data?: undefined;
      resolve?: undefined;
    }
  | {
      [T in ModalType]: {
        type: T;
        data: ModalDataTypeMap[T];
        resolve?: (value: ModalReturnTypeMap[T] | null) => void;
      };
    }[ModalType];

const modalState = $state<ModalState>({
  type: null,
});

/**
 * Centralized modal controller
 * Provides type-safe modal management with automatic type inference
 */
export const modals = {
  /**
   * Get the full modal state (reactive)
   * This preserves TypeScript's discriminated union narrowing
   */
  get state(): ModalState {
    return modalState;
  },

  /**
   * Get the current modal type (reactive)
   */
  get current(): ModalType | null {
    return modalState.type;
  },

  /**
   * Get the current modal data (reactive)
   * Type is inferred based on current modal type
   */
  get data(): ModalDataTypeMap[ModalType] | null {
    return modalState?.data ?? null;
  },

  /**
   * Open a modal and wait for it to close with a result
   * Return type is automatically inferred based on the modal type
   */
  open<T extends ModalType>(
    type: T,
    ...args: ModalDataTypeMap[T] extends Record<string, never>
      ? []
      : [data: ModalDataTypeMap[T]]
  ): Promise<ModalReturnTypeMap[T] | null> {
    return new Promise((resolve) => {
      Object.assign(modalState, { type, data: args[0], resolve });
    });
  },

  /**
   * Close the current modal with an optional result
   * Type should match the return type of the current modal
   */
  close<T extends ModalType>(result?: ModalReturnTypeMap[T]) {
    const resolve = modalState.resolve as
      | ((value: ModalReturnTypeMap[T] | null) => void)
      | undefined;
    resolve?.(result ?? null);

    Object.assign(modalState, { type: null });
  },

  /**
   * Check if a specific modal is open
   */
  isOpen(type: ModalType): boolean {
    return modalState.type === type;
  },
};
