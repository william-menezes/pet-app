import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';

import { faroIcons } from '@/shared/icons/faro-icons';

import { LandingMotion } from '../landing-motion';
import { Marquee } from './marquee';

describe('Marquee', () => {
  function render() {
    TestBed.configureTestingModule({ providers: [LandingMotion, provideIcons(faroIcons)] });
    const fixture = TestBed.createComponent(Marquee);
    fixture.detectChanges();
    return {
      fixture,
      el: fixture.nativeElement as HTMLElement,
      motion: TestBed.inject(LandingMotion),
    };
  }

  it('só o primeiro grupo é lido: as cópias têm aria-hidden', () => {
    const { el } = render();
    const lists = Array.from(el.querySelectorAll('ul'));
    expect(lists.length).toBeGreaterThan(1);
    expect(lists[0].hasAttribute('aria-hidden')).toBe(false);
    lists.slice(1).forEach((ul) => expect(ul.getAttribute('aria-hidden')).toBe('true'));
    expect(lists[0].textContent).toContain('o caminho de volta para casa');
    expect(lists[0].querySelectorAll('li').length).toBe(5);
  });

  it('o botão "Pausar animações" reflete o estado em aria-pressed e no rótulo', () => {
    const { fixture, el, motion } = render();
    const button = el.querySelector<HTMLButtonElement>(
      '[data-testid="landing-motion-toggle"]',
    ) as HTMLButtonElement;
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent).toContain('Pausar animações');

    button.click();
    fixture.detectChanges();
    expect(motion.paused()).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toContain('Retomar animações');

    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent).toContain('Pausar animações');
  });
});
