/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the NestJS API used by Axios (default: "/api") */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
