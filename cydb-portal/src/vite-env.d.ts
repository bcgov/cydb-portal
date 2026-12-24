/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly SOCIAL_MIDDLEWARE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface Window {
  __APP_CONFIG__?: {
    SOCIAL_MIDDLEWARE_URL?: string
  }
}
