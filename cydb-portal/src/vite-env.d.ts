/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly SOCIAL_MIDDLEWARE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
