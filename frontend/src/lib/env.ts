export interface PublicEnv {
  apiBaseUrl: string;
  appName: string;
  appEnv: string;
}

export function getPublicEnv(): PublicEnv {
  return {
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
    appName: import.meta.env.VITE_APP_NAME ?? 'Nazem',
    appEnv: import.meta.env.VITE_APP_ENV ?? 'development',
  };
}
