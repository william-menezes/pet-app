import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';

import { ZardButtonComponent } from '@/shared/components/button';
import { Logo } from '@/shared/components/faro/logo/logo';

import { LandingCta } from '../landing-cta';
import { LandingMotion } from '../landing-motion';

const NAV_LINK =
  'inline-flex min-h-11 items-center rounded-full px-3 text-[15px] font-medium whitespace-nowrap text-foreground hover:bg-foreground/5 xl:px-4';
const MENU_LINK =
  'flex min-h-12 items-center rounded-xl px-3 text-[17px] font-medium text-foreground hover:bg-foreground/5';

/**
 * Cabeçalho fixo (Revisão 2, item 4; DESIGN.md "Landing"): sem fundo no topo; ao rolar, fundo branco e sombra
 * Flutuante (pelo sentinela, sem ouvir a rolagem).
 *
 * - A partir de `lg` (1024): logo, Como funciona, Planos, Perguntas, espaço, Achei um pet, Entrar, Quero a tag.
 * - Abaixo de `lg`: logo, "Entrar" compacto (contorno, sem lima: o botão principal fica no hero) e o botão de
 *   menu de 44 px. A linha completa não cabe em 768 (cerca de 790 px de conteúdo), então o tablet usa o menu também.
 *
 * Menu: `<details>`, **sem overlay**. A lista abre logo abaixo da barra e empurra o conteúdo; nada prende o foco.
 * Funciona antes do JavaScript; com JS, Esc e o toque num link fecham. O botão (`summary`) fica em posição
 * absoluta na barra para a lista cair abaixo dela; com o menu aberto o cabeçalho ganha o mesmo fundo sólido.
 */
@Component({
  selector: 'app-site-header',
  imports: [RouterLink, ZardButtonComponent, Logo, LandingCta, NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'sticky top-0 z-40 block',
    '(keydown.escape)': 'closeMenu()',
    '(click)': 'onClick($event)',
  },
  template: `
    <header
      class="relative transition-shadow duration-200 has-[details[open]]:bg-card has-[details[open]]:shadow-pop"
      [class.bg-card]="motion.scrolled()"
      [class.shadow-pop]="motion.scrolled()"
      data-testid="landing-header"
    >
      <div
        class="mx-auto flex h-[var(--landing-header-h)] max-w-[1440px] items-center gap-1 px-4 md:px-6"
      >
        <a routerLink="/" class="inline-flex min-h-11 items-center rounded-md">
          <app-logo [height]="32" />
        </a>

        <nav class="ml-3 hidden items-center lg:flex" aria-label="Seções da página" i18n-aria-label>
          <a href="#como-funciona" [class]="navLink" data-testid="landing-nav-how" i18n>
            Como funciona
          </a>
          <a href="#planos" [class]="navLink" data-testid="landing-nav-plans" i18n>Planos</a>
          <a href="#perguntas" [class]="navLink" data-testid="landing-nav-faq" i18n>Perguntas</a>
        </nav>

        <div class="flex-1"></div>

        <div class="hidden items-center gap-1 lg:flex">
          <a href="#achou-um-pet" [class]="navLink" data-testid="landing-nav-found" i18n>
            Achei um pet
          </a>
          <a
            z-button
            zType="ghost"
            zSize="md"
            routerLink="/auth/login"
            class="px-4"
            data-testid="landing-header-login"
            i18n
          >
            Entrar
          </a>
        </div>

        <a
          z-button
          zType="outline"
          zSize="md"
          routerLink="/auth/login"
          class="min-w-11 px-4 lg:hidden"
          data-testid="landing-header-login-compact"
          i18n
        >
          Entrar
        </a>

        <div class="hidden lg:flex">
          <app-landing-cta [testId]="'landing-header-cta'" [compact]="true" />
        </div>

        <div class="size-11 shrink-0 lg:hidden" aria-hidden="true"></div>
      </div>

      <details #menu class="group/menu lg:hidden" data-testid="landing-header-menu">
        <summary
          #toggle
          class="absolute top-[10px] right-4 grid size-11 cursor-pointer list-none place-items-center rounded-full text-foreground hover:bg-foreground/5 md:right-6 [&::-webkit-details-marker]:hidden"
          aria-label="Menu"
          i18n-aria-label
          data-testid="landing-header-menu-toggle"
        >
          <span class="grid group-open/menu:hidden">
            <ng-icon name="menu" size="26" aria-hidden="true" />
          </span>
          <span class="hidden group-open/menu:grid">
            <ng-icon name="close" size="26" aria-hidden="true" />
          </span>
        </summary>

        <nav
          class="mx-auto max-w-[1440px] border-t border-border px-4 pt-2 pb-4 md:px-6"
          aria-label="Seções da página"
          i18n-aria-label
          data-testid="landing-header-menu-list"
        >
          <a href="#como-funciona" [class]="menuLink" data-testid="landing-menu-how" i18n>
            Como funciona
          </a>
          <a href="#planos" [class]="menuLink" data-testid="landing-menu-plans" i18n>Planos</a>
          <a href="#perguntas" [class]="menuLink" data-testid="landing-menu-faq" i18n>Perguntas</a>
          <a href="#achou-um-pet" [class]="menuLink" data-testid="landing-menu-found" i18n>
            Achei um pet
          </a>
        </nav>
      </details>
    </header>
  `,
})
export class SiteHeader {
  protected readonly motion = inject(LandingMotion);
  protected readonly navLink = NAV_LINK;
  protected readonly menuLink = MENU_LINK;

  private readonly menu = viewChild.required<ElementRef<HTMLDetailsElement>>('menu');
  private readonly toggle = viewChild.required<ElementRef<HTMLElement>>('toggle');

  /** Esc fecha o menu e devolve o foco ao botão (só se estava aberto). */
  protected closeMenu(): void {
    const menu = this.menu().nativeElement;
    if (!menu.open) return;
    menu.open = false;
    this.toggle().nativeElement.focus();
  }

  /** Tocar num link da lista fecha o menu (a rolagem até a âncora acontece normalmente). */
  protected onClick(event: Event): void {
    const menu = this.menu().nativeElement;
    const target = event.target as Element | null;
    if (menu.open && target?.closest('a') && menu.contains(target)) menu.open = false;
  }
}
