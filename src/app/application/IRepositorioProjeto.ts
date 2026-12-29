import { InjectionToken } from '@angular/core';

export interface IIndiceProjetos {
  readonly lista: readonly unknown[];
}

/**
 * Camada de Aplicação — Interface (Porta) de Repositório de Projetos (SOLID - DIP).
 */
export interface IRepositorioProjeto {
  ListarIndices(): IIndiceProjetos;
  ObterPorIdentificador(identificador: string): unknown | null;
  Salvar(identificador: string, projeto: unknown): void;
  Remover(identificador: string): void;
}

export const TOKEN_REPOSITORIO_PROJETO = new InjectionToken<IRepositorioProjeto>('IRepositorioProjeto');
