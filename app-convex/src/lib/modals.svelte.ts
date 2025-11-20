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

import type { Statement } from '$convex/statement';
import type { SessionConfiguration } from './audio/sources';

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

// Define input data types for each modal
export interface InsufficientCreditsData {
  availableCredits: number;
  requiredCredits?: number;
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
  auth: never;
  sessionWizard: never;
  insufficientCredits: InsufficientCreditsData;
  redeemCredits: never;
  shareDialog: { statement: Statement };
  endSession: never;
}

export type ModalType = keyof ModalReturnTypeMap | null;

interface ModalState {
  type: ModalType;
  data?: any;
  resolve?: (value: any) => void;
}

const modalState = $state<ModalState>({
  type: null,
  data: undefined,
  resolve: undefined,
});

/**
 * Centralized modal controller
 * Provides type-safe modal management with automatic type inference
 */
export const modals = {
  /**
   * Get the current modal type (reactive)
   */
  get current(): ModalType {
    return modalState.type;
  },

  /**
   * Get the current modal data (reactive)
   * Type is inferred based on current modal type
   */
  get data(): unknown {
    return modalState.data;
  },

  /**
   * Open a modal and wait for it to close with a result
   * Return type is automatically inferred based on the modal type
   */
  open<T extends Exclude<ModalType, null>>(
    type: T,
    ...args: ModalDataTypeMap[T] extends never
      ? []
      : [data: ModalDataTypeMap[T]]
  ): Promise<ModalReturnTypeMap[T] | null> {
    return new Promise((resolve) => {
      modalState.type = type;
      modalState.data = args[0];
      modalState.resolve = resolve;
    });
  },

  /**
   * Close the current modal with an optional result
   * Type should match the return type of the current modal
   */
  close<T extends Exclude<ModalType, null>>(
    result?: T extends Exclude<ModalType, null> ? ModalReturnTypeMap[T] : never,
  ) {
    if (modalState.resolve) {
      modalState.resolve(result ?? null);
    }
    modalState.type = null;
    modalState.data = undefined;
    modalState.resolve = undefined;
  },

  /**
   * Check if a specific modal is open
   */
  isOpen(type: ModalType): boolean {
    return modalState.type === type;
  },
};
