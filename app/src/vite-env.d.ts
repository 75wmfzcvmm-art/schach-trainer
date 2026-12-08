declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  /** Supabase-Projekt für die Rangliste (GitHub-Secret / .env.local); fehlt: keine Rangliste. */
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}
