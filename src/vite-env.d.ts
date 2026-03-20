/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

interface ImportMetaEnv {
  readonly VITE_BASE: string
  readonly VITE_GITHUB_REPO_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
