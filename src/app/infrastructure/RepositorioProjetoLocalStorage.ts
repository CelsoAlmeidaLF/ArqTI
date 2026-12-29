import { Injectable } from '@angular/core';
import { IIndiceProjetos, IRepositorioProjeto } from '../application/IRepositorioProjeto';

/**
 * Camada de Infraestrutura — Adapter Angular de Persistência em LocalStorage.
 */
@Injectable()
export class RepositorioProjetoLocalStorage implements IRepositorioProjeto {
  private readonly _prefixo = 'arqti.projeto.';
  private readonly _chaveIndice = 'arqti.indice';

  public ListarIndices(): IIndiceProjetos {
    try {
      const bruto = globalThis.localStorage.getItem(this._chaveIndice);
      return bruto ? (JSON.parse(bruto) as IIndiceProjetos) : { lista: [] };
    } catch {
      return { lista: [] };
    }
  }

  public ObterPorIdentificador(identificador: string): unknown | null {
    try {
      const bruto = globalThis.localStorage.getItem(`${this._prefixo}${identificador}`);
      return bruto ? JSON.parse(bruto) : null;
    } catch {
      return null;
    }
  }

  public Salvar(identificador: string, projeto: unknown): void {
    globalThis.localStorage.setItem(`${this._prefixo}${identificador}`, JSON.stringify(projeto));
  }

  public Remover(identificador: string): void {
    globalThis.localStorage.removeItem(`${this._prefixo}${identificador}`);
  }
}
