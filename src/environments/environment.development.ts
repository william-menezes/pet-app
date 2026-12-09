/**
 * Ambiente de DESENVOLVIMENTO (substitui environment.ts via fileReplacements).
 * Apenas valores PÚBLICOS (URL + anon key). Sem segredos no repositório.
 * Aponte para o Supabase local (`supabase start`) ou para um projeto de dev.
 */
export const environment = {
  production: false,
  supabaseUrl: 'https://xojjuicpfalbwfizgqtq.supabase.co',
  supabaseAnonKey: 'sb_publishable_jQemLl9bUQXpA_LCOA18cw_J93vp_Ha',
  /** Chave pública do Turnstile. Vazia = desafio desligado. A chave de produção ainda não existe (conta Cloudflare). */
  turnstileSiteKey: '',
};
