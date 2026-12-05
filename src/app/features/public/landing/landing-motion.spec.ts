import { TestBed } from '@angular/core/testing';

import { LandingMotion } from './landing-motion';

/** jsdom não tem `matchMedia` nem `IntersectionObserver`: os dois são simulados aqui. */
class FakeMediaQuery {
  private listeners = new Set<(e: MediaQueryListEvent) => void>();
  constructor(public matches: boolean) {}
  addEventListener(_: string, fn: (e: MediaQueryListEvent) => void) {
    this.listeners.add(fn);
  }
  removeEventListener(_: string, fn: (e: MediaQueryListEvent) => void) {
    this.listeners.delete(fn);
  }
  change(matches: boolean) {
    this.matches = matches;
    this.listeners.forEach((fn) => fn({ matches } as MediaQueryListEvent));
  }
}

class FakeObserver {
  static instances: FakeObserver[] = [];
  observed = new Set<Element>();
  constructor(public cb: (entries: Partial<IntersectionObserverEntry>[]) => void) {
    FakeObserver.instances.push(this);
  }
  observe(el: Element) {
    this.observed.add(el);
  }
  unobserve(el: Element) {
    this.observed.delete(el);
  }
  disconnect() {
    this.observed.clear();
  }
}

describe('LandingMotion', () => {
  const win = window as unknown as Record<string, unknown>;
  let mq: FakeMediaQuery;
  let root: HTMLElement;
  let sentinel: HTMLElement;

  function setup(reduced: boolean) {
    mq = new FakeMediaQuery(reduced);
    win['matchMedia'] = () => mq;
    win['IntersectionObserver'] = FakeObserver;
    FakeObserver.instances = [];
    root = document.createElement('div');
    sentinel = document.createElement('div');
    const item = document.createElement('p');
    item.setAttribute('data-reveal-item', '');
    root.append(item);
    document.body.append(root, sentinel);
    TestBed.configureTestingModule({ providers: [LandingMotion] });
    return TestBed.inject(LandingMotion);
  }

  afterEach(() => {
    delete win['matchMedia'];
    delete win['IntersectionObserver'];
    root.remove();
    sentinel.remove();
  });

  it('antes do init nada é ligado (conteúdo visível sem JS)', () => {
    const motion = setup(false);
    expect(motion.revealOn()).toBe(false);
    expect(motion.videoAllowed()).toBe(false);
    expect(motion.mode()).toBe('on');
  });

  it('com movimento permitido liga a revelação e o vídeo', () => {
    const motion = setup(false);
    motion.init(root, sentinel);
    expect(motion.reduced()).toBe(false);
    expect(motion.revealOn()).toBe(true);
    expect(motion.videoAllowed()).toBe(true);
  });

  it('"reduzir movimento" não liga nada', () => {
    const motion = setup(true);
    motion.init(root, sentinel);
    expect(motion.reduced()).toBe(true);
    expect(motion.mode()).toBe('reduced');
    expect(motion.revealOn()).toBe(false);
    expect(motion.videoAllowed()).toBe(false);
  });

  it('acompanha a preferência ao vivo', () => {
    const motion = setup(false);
    motion.init(root, sentinel);
    mq.change(true);
    expect(motion.revealOn()).toBe(false);
    expect(motion.videoAllowed()).toBe(false);
    mq.change(false);
    expect(motion.revealOn()).toBe(true);
  });

  it('a pausa aparece em data-motion e perde para "reduzir movimento"', () => {
    const motion = setup(false);
    motion.init(root, sentinel);
    motion.togglePaused();
    expect(motion.paused()).toBe(true);
    expect(motion.mode()).toBe('paused');
    motion.togglePaused();
    expect(motion.mode()).toBe('on');
    motion.togglePaused();
    mq.change(true);
    expect(motion.mode()).toBe('reduced');
  });

  it('o botão do vídeo pausa só o vídeo', () => {
    const motion = setup(false);
    motion.init(root, sentinel);
    motion.toggleVideo();
    expect(motion.videoPaused()).toBe(true);
    expect(motion.mode()).toBe('on');
  });

  it('economia de dados desliga só o vídeo', () => {
    const motion = setup(false);
    Object.defineProperty(navigator, 'connection', {
      value: { saveData: true },
      configurable: true,
    });
    try {
      motion.init(root, sentinel);
    } finally {
      delete (navigator as unknown as Record<string, unknown>)['connection'];
    }
    expect(motion.saveData()).toBe(true);
    expect(motion.videoAllowed()).toBe(false);
    expect(motion.revealOn()).toBe(true);
  });

  it('a sombra do cabeçalho segue o sentinela', () => {
    const motion = setup(false);
    motion.init(root, sentinel);
    const observer = FakeObserver.instances.find((o) => o.observed.has(sentinel));
    expect(observer).toBeDefined();
    observer?.cb([{ isIntersecting: false }]);
    expect(motion.scrolled()).toBe(true);
    observer?.cb([{ isIntersecting: true }]);
    expect(motion.scrolled()).toBe(false);
  });

  it('não grava nada no aparelho', () => {
    const motion = setup(false);
    const snapshot = () => [
      window.localStorage.length,
      window.sessionStorage.length,
      document.cookie,
    ];
    const before = snapshot();
    motion.init(root, sentinel);
    motion.togglePaused();
    expect(snapshot()).toEqual(before);
  });
});
