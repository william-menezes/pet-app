import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

/**
 * Navegação completa para a página da tag. Não usa o roteador do cliente: a página da tag busca os dados no
 * servidor (SSR) e registra o scan depois de abrir (research R5). Fica num serviço para os testes trocarem.
 */
@Injectable({ providedIn: 'root' })
export class CodeEntryNavigator {
  private readonly doc = inject(DOCUMENT);

  /** `code` já normalizado (9 caracteres). */
  open(code: string): void {
    this.doc.location.assign(`/${code}`);
  }

  /** Valor de `?codigo=` na chegada, ou `null`. Só faz sentido no navegador. */
  initialParam(): string | null {
    return new URLSearchParams(this.doc.location.search).get('codigo');
  }
}
