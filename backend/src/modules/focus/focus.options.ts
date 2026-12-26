export interface FocusModuleOptions {
  defaultDurationMinutes: number;
  maxDurationMinutes: number;
  historyLimit: number;
}

export const FOCUS_MODULE_OPTIONS = Symbol('FOCUS_MODULE_OPTIONS');

export function createFocusOptions(): FocusModuleOptions {
  return {
    defaultDurationMinutes: 25,
    maxDurationMinutes: 180,
    historyLimit: 20,
  };
}
