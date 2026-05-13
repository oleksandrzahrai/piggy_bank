interface ImportMetaEnv {
  readonly VITE_GOOGLE_OAUTH_CLIENT_ID: string | undefined;
  readonly VITE_GOOGLE_OAUTH_REDIRECT_URL: string | undefined;
  readonly VITE_LOGOUT_URL: string;
  readonly VITE_VUE_APP_API_HOST: string | undefined;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: string;
    VUE_ROUTER_MODE: 'hash' | 'history' | 'abstract' | undefined;
    VUE_ROUTER_BASE: string | undefined;
    // GOOGLE_OAUTH_CLIENT_ID: string | undefined;
    // GOOGLE_OAUTH_REDIRECT_URL: string | undefined;
    // LOGOUT_URL: string;
  }
}
