import { PET_NAME_MAX } from '../../../../models/pet-limits';
import type { LostElapsed, PublicRescueProfile } from '../../../../models/rescue-profile';

/** Estado da demonstração (data-model.md, DemoState). Vive só na aba; recarregar volta ao padrão. */
export interface DemoState {
  name: string;
  whatsapp: boolean;
  phone: boolean;
  temperament: boolean;
  care: boolean;
  lost: boolean;
}

/** Chaves que ligam e desligam itens na prévia (todas menos o nome). */
export type DemoKey = Exclude<keyof DemoState, 'name'>;

export const DEMO_DEFAULT_NAME = 'Paçoca';

export const DEMO_DEFAULT_STATE: DemoState = {
  name: DEMO_DEFAULT_NAME,
  whatsapp: true,
  phone: false,
  temperament: true,
  care: false,
  lost: false,
};

/** Reexportado para o campo de nome da demonstração: o mesmo limite do cadastro do pet. */
export const DEMO_NAME_MAX = PET_NAME_MAX;

/**
 * Perfil de exemplo (FR-029, FR-048A). Todos os valores são fictícios: código sintético fora do lote-001, DDD 20 não
 * existe no Brasil e o botão do WhatsApp aponta para a própria página (nunca para `wa.me`).
 */
export const DEMO_BASE = {
  code: '7K3M-Q9XA-C',
  photoUrl: '/landing/pacoca-demo.webp',
  whatsappUrl: '#demonstracao',
  phoneDisplay: '(20) 90000-0000',
  temperament: ['Dócil', 'Brincalhão'],
  careNotes: 'Tomo remédio para o coração duas vezes por dia.',
  lost: {
    since: '2026-11-30T12:00:00-03:00',
    reward: true as const,
    message: 'Sumiu perto da praça. Qualquer notícia, me chame no WhatsApp.',
  },
  lostElapsed: { unit: 'days', amount: 2 } satisfies LostElapsed,
} as const;

function displayName(state: DemoState): string {
  return state.name.trim() || DEMO_DEFAULT_NAME;
}

/**
 * Perfil que a `RescueView` recebe. Cada item opcional entra só com a chave ligada: campo ausente = item não
 * aparece, como na projeção pública da 003. O nome vazio volta para o padrão (a prévia nunca fica sem nome).
 */
export function toDemoProfile(state: DemoState): PublicRescueProfile {
  const profile: PublicRescueProfile = {
    code: DEMO_BASE.code,
    pet: { name: displayName(state), photo_url: DEMO_BASE.photoUrl },
  };
  if (state.temperament) profile.temperament = [...DEMO_BASE.temperament];
  if (state.care) profile.care_notes = DEMO_BASE.careNotes;
  if (state.whatsapp) profile.whatsapp_url = DEMO_BASE.whatsappUrl;
  if (state.phone) profile.phone_display = DEMO_BASE.phoneDisplay;
  if (state.lost) {
    profile.lost = { since: DEMO_BASE.lost.since, reward: DEMO_BASE.lost.reward, message: DEMO_BASE.lost.message };
  }
  return profile;
}

/** "Perdido há N" fixo; acompanha o modo perdido (entrada à parte da `RescueView`). */
export function demoLostElapsed(state: DemoState): LostElapsed | null {
  return state.lost ? { ...DEMO_BASE.lostElapsed } : null;
}

/** Parágrafo `sr-only` ao lado da moldura: a prévia é `inert` e fica fora da árvore de acessibilidade. */
export function demoSummary(state: DemoState): string {
  const shown: string[] = [];
  if (state.whatsapp) shown.push($localize`:@@landing.demo.summary.whatsapp:botão do WhatsApp`);
  if (state.phone) shown.push($localize`:@@landing.demo.summary.phone:telefone`);
  if (state.temperament) shown.push($localize`:@@landing.demo.summary.temperament:temperamento`);
  if (state.care) shown.push($localize`:@@landing.demo.summary.care:cuidados importantes`);

  const name = displayName(state);
  const intro = $localize`:@@landing.demo.summary.intro:Exemplo da página de ${name}:name:.`;
  const items =
    shown.length === 0
      ? $localize`:@@landing.demo.summary.none:Nenhum item opcional aparece.`
      : $localize`:@@landing.demo.summary.items:Aparecem: ${joinList(shown)}:list:.`;
  const lost = state.lost
    ? $localize`:@@landing.demo.summary.lost-on:Modo perdido ligado.`
    : $localize`:@@landing.demo.summary.lost-off:Modo perdido desligado.`;
  return `${intro} ${items} ${lost}`;
}

function joinList(items: string[]): string {
  if (items.length < 2) return items.join('');
  const last = items[items.length - 1];
  return `${items.slice(0, -1).join(', ')} ${$localize`:@@landing.demo.summary.and:e`} ${last}`;
}

/** Rótulo da ação no fim da demonstração (FR-033): sem artigo; sem nome, "Quero a tag". */
export function demoCtaLabel(state: DemoState): string {
  const name = state.name.trim();
  return name
    ? $localize`:@@landing.demo.cta.named:Quero a tag para ${name}:name:`
    : $localize`:@@landing.demo.cta.plain:Quero a tag`;
}
