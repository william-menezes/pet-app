/// <reference types="node" />
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PET_NAME_MAX } from '../../../../models/pet-limits';
import {
  DEMO_BASE,
  DEMO_DEFAULT_STATE,
  DEMO_NAME_MAX,
  type DemoState,
  demoCtaLabel,
  demoLostElapsed,
  demoSummary,
  toDemoProfile,
} from './demo-profile';

const off: DemoState = { name: 'Paçoca', whatsapp: false, phone: false, temperament: false, care: false, lost: false };

describe('toDemoProfile', () => {
  it('com tudo desligado mostra só nome, foto e código', () => {
    expect(toDemoProfile(off)).toEqual({
      code: '7K3M-Q9XA-C',
      pet: { name: 'Paçoca', photo_url: '/landing/pacoca-demo.webp' },
    });
  });

  it('o padrão liga WhatsApp e temperamento', () => {
    const p = toDemoProfile(DEMO_DEFAULT_STATE);
    expect(p.whatsapp_url).toBe('#demonstracao');
    expect(p.temperament).toEqual(['Dócil', 'Brincalhão']);
    expect(p.phone_display).toBeUndefined();
    expect(p.care_notes).toBeUndefined();
    expect(p.lost).toBeUndefined();
  });

  it('whatsapp liga só o botão, e nunca aponta para wa.me', () => {
    const p = toDemoProfile({ ...off, whatsapp: true });
    expect(p.whatsapp_url).toBe('#demonstracao');
    expect(p.whatsapp_url).not.toContain('wa.me');
    expect(Object.keys(p).sort()).toEqual(['code', 'pet', 'whatsapp_url']);
  });

  it('phone liga só o telefone fictício', () => {
    const p = toDemoProfile({ ...off, phone: true });
    expect(p.phone_display).toBe('(20) 90000-0000');
    expect(Object.keys(p).sort()).toEqual(['code', 'pet', 'phone_display']);
  });

  it('temperament liga só as etiquetas', () => {
    const p = toDemoProfile({ ...off, temperament: true });
    expect(p.temperament).toEqual(['Dócil', 'Brincalhão']);
    expect(Object.keys(p).sort()).toEqual(['code', 'pet', 'temperament']);
  });

  it('care liga só o cartão de cuidados', () => {
    const p = toDemoProfile({ ...off, care: true });
    expect(p.care_notes).toBe('Tomo remédio para o coração duas vezes por dia.');
    expect(Object.keys(p).sort()).toEqual(['care_notes', 'code', 'pet']);
  });

  it('lost liga o bloco do modo perdido, com recompensa e recado', () => {
    const p = toDemoProfile({ ...off, lost: true });
    expect(p.lost).toEqual({
      since: DEMO_BASE.lost.since,
      reward: true,
      message: 'Sumiu perto da praça. Qualquer notícia, me chame no WhatsApp.',
    });
    expect(Object.keys(p).sort()).toEqual(['code', 'lost', 'pet']);
  });

  it('nunca inclui o primeiro nome do tutor', () => {
    const all: DemoState = { name: 'Rex', whatsapp: true, phone: true, temperament: true, care: true, lost: true };
    expect(toDemoProfile(all).tutor_first_name).toBeUndefined();
  });

  it('não devolve a lista da constante (a prévia não pode alterá-la)', () => {
    const p = toDemoProfile({ ...off, temperament: true });
    expect(p.temperament).not.toBe(DEMO_BASE.temperament);
  });

  describe('nome', () => {
    it('vazio ou só espaços volta para Paçoca', () => {
      expect(toDemoProfile({ ...off, name: '' }).pet.name).toBe('Paçoca');
      expect(toDemoProfile({ ...off, name: '   ' }).pet.name).toBe('Paçoca');
    });

    it('é aparado e mantido como texto, sem interpretar HTML', () => {
      expect(toDemoProfile({ ...off, name: '  Rex  ' }).pet.name).toBe('Rex');
      expect(toDemoProfile({ ...off, name: '<b>Rex</b>' }).pet.name).toBe('<b>Rex</b>');
    });

    it('o limite é o do cadastro do pet (40)', () => {
      expect(DEMO_NAME_MAX).toBe(PET_NAME_MAX);
      expect(DEMO_NAME_MAX).toBe(40);
    });
  });
});

describe('demoLostElapsed', () => {
  it('acompanha o modo perdido: dois dias; desligado, nada', () => {
    expect(demoLostElapsed({ ...off, lost: true })).toEqual({ unit: 'days', amount: 2 });
    expect(demoLostElapsed(off)).toBeNull();
  });
});

describe('demoSummary', () => {
  it('descreve o padrão', () => {
    expect(demoSummary(DEMO_DEFAULT_STATE)).toBe(
      'Exemplo da página de Paçoca. Aparecem: botão do WhatsApp e temperamento. Modo perdido desligado.',
    );
  });

  it('lista quatro itens e o modo perdido ligado', () => {
    const all: DemoState = { name: 'Rex', whatsapp: true, phone: true, temperament: true, care: true, lost: true };
    expect(demoSummary(all)).toBe(
      'Exemplo da página de Rex. Aparecem: botão do WhatsApp, telefone, temperamento e cuidados importantes. Modo perdido ligado.',
    );
  });

  it('com um item só, sem conjunção', () => {
    expect(demoSummary({ ...off, phone: true })).toBe(
      'Exemplo da página de Paçoca. Aparecem: telefone. Modo perdido desligado.',
    );
  });

  it('sem itens opcionais, diz isso', () => {
    expect(demoSummary(off)).toBe(
      'Exemplo da página de Paçoca. Nenhum item opcional aparece. Modo perdido desligado.',
    );
  });

  it('usa o nome padrão quando o campo está vazio', () => {
    expect(demoSummary({ ...off, name: '  ' })).toContain('Exemplo da página de Paçoca.');
  });
});

describe('demoCtaLabel', () => {
  it('com nome, sem artigo', () => {
    expect(demoCtaLabel({ ...off, name: 'Rex' })).toBe('Quero a tag para Rex');
    expect(demoCtaLabel({ ...off, name: '  Rex  ' })).toBe('Quero a tag para Rex');
  });

  it('sem nome, só "Quero a tag"', () => {
    expect(demoCtaLabel({ ...off, name: '' })).toBe('Quero a tag');
    expect(demoCtaLabel({ ...off, name: '   ' })).toBe('Quero a tag');
  });
});

/**
 * FR-048A: o repositório é público e os códigos do lote real nunca podem aparecer no código-fonte da landing.
 * O teste só lê os códigos locais para comparar: não imprime nenhum e não copia nenhum para arquivo versionado.
 */
describe('códigos de exemplo da landing (FR-048A)', () => {
  const root = process.cwd();
  const landing = resolve(root, 'src/app/features/public/landing');
  const toolsDir = resolve(root, 'tools/tag-generator');
  const lotes = existsSync(toolsDir)
    ? readdirSync(toolsDir)
        .filter((d) => /^lote/.test(d) && existsSync(join(toolsDir, d, 'codes.txt')))
        .map((d) => join(toolsDir, d, 'codes.txt'))
    : [];

  function sources(dir: string): string[] {
    return readdirSync(dir).flatMap((entry) => {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) return sources(full);
      return /\.(ts|html)$/.test(entry) ? [full] : [];
    });
  }

  const CODE = /\b[0-9A-HJKMNP-TV-Z]{4}-?[0-9A-HJKMNP-TV-Z]{4}-?[0-9A-HJKMNP-TV-Z]\b/g;
  const normalize = (c: string) => c.replace(/-/g, '');

  it('o código de exemplo existe no código-fonte (o teste não é vazio)', () => {
    const found = sources(landing).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(CODE)].map((m) => normalize(m[0])));
    expect(found).toContain('7K3MQ9XAC');
  });

  it.skipIf(lotes.length === 0)('nenhum deles está em um lote local', () => {
    const real = new Set(lotes.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(CODE)].map((m) => normalize(m[0]))));
    expect(real.size).toBeGreaterThan(0);
    const clashes = sources(landing).filter((f) =>
      [...readFileSync(f, 'utf8').matchAll(CODE)].some((m) => real.has(normalize(m[0]))),
    );
    // Só o número de arquivos: nunca imprimir o código nem o caminho de um código real.
    expect(clashes.length).toBe(0);
  });
});
