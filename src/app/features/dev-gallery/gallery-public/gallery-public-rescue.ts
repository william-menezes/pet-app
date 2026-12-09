import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';

import { NotActivatedView } from '../../public/tag-page/not-activated-view/not-activated-view';
import { NotFoundView } from '../../public/tag-page/not-found-view/not-found-view';
import { RescueView } from '../../public/tag-page/rescue-view/rescue-view';
import type { LostElapsed, PublicRescueProfile } from '../../../models';

export const RESCUE_STATES = ['rescue', 'lost', 'no-photo', 'owner', 'not-activated', 'not-found'] as const;
export type RescueState = (typeof RESCUE_STATES)[number];

const CODE = '7K3M-Q9XA-C';
const PHOTO = '/landing/pacoca-demo.webp';
const WHATSAPP = 'https://wa.me/5520900000000?text=Encontrei%20o%20Pa%C3%A7oca';

const FULL: PublicRescueProfile = {
  code: CODE,
  pet: { name: 'Paçoca', photo_url: PHOTO },
  temperament: ['Dócil', 'Medroso com barulho'],
  care_notes: 'Toma remédio para alergia duas vezes ao dia.',
  tutor_first_name: 'Ana',
  whatsapp_url: WHATSAPP,
  phone_display: '(20) 90000-0000',
};

const PROFILES = {
  rescue: FULL,
  lost: {
    ...FULL,
    lost: { since: '2026-01-01T12:00:00.000Z', reward: true, message: 'Ele atende pelo nome. Por favor, ligue assim que puder.' },
  },
  'no-photo': { ...FULL, pet: { name: 'Paçoca' } },
  owner: FULL,
} satisfies Record<string, PublicRescueProfile>;

const ELAPSED: LostElapsed = { unit: 'hours', amount: 3 };

/**
 * Galeria: os seis estados da página da tag com perfis fixos, sem backend (`/dev/ui/public/rescue/<estado>` ou
 * `?state=<estado>`). Cada estado sai em tela cheia, sem o cromo da galeria: é a referência de pixels da T020.
 */
@Component({
  selector: 'app-gallery-public-rescue',
  imports: [RescueView, NotActivatedView, NotFoundView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @switch (state()) {
      @case ('rescue') {
        <app-rescue-view [profile]="profiles.rescue" />
      }
      @case ('lost') {
        <app-rescue-view [profile]="profiles.lost" [lostElapsed]="elapsed" />
      }
      @case ('no-photo') {
        <app-rescue-view [profile]="profiles['no-photo']" />
      }
      @case ('owner') {
        <app-rescue-view [profile]="profiles.owner" [ownerView]="true" />
      }
      @case ('not-activated') {
        <app-not-activated-view [code]="code" />
      }
      @case ('not-found') {
        <app-not-found-view />
      }
      @default {
        <main class="mx-auto flex max-w-xl flex-col gap-3 p-6" data-testid="dev-gallery-public-rescue-index">
          <h1 class="font-display text-2xl font-bold text-foreground">Estados da página da tag</h1>
          <ul class="flex flex-col gap-2">
            @for (item of states; track item) {
              <li>
                <a class="inline-flex min-h-11 items-center text-link underline" [href]="'/dev/ui/public/rescue/' + item" [attr.data-testid]="'dev-gallery-public-rescue-link-' + item">{{ item }}</a>
              </li>
            }
          </ul>
        </main>
      }
    }
  `,
})
export class GalleryPublicRescue {
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
  private readonly query = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });

  protected readonly profiles = PROFILES;
  protected readonly elapsed = ELAPSED;
  protected readonly code = CODE;
  protected readonly states = RESCUE_STATES;

  protected readonly state = computed<RescueState | null>(() => {
    const value = this.params().get('state') ?? this.query().get('state');
    return (RESCUE_STATES as readonly string[]).includes(value ?? '') ? (value as RescueState) : null;
  });
}
