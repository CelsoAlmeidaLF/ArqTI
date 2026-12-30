export type PerfilCarga = 'leve' | 'moderado' | 'pesado';
export type RecursoInfraestrutura = 'Processador' | 'Memoria' | 'Disco' | 'Banda';

export interface IConfiguracaoCapacidade {
  readonly Perfil?: PerfilCarga;
  readonly TaxaSimultaneidade?: number;
  readonly Usuarios?: number;
  readonly Processador?: number;
  readonly Memoria?: number;
  readonly Disco?: number;
  readonly Banda?: number;
}

export interface IResultadoConsumo {
  readonly UsuariosCadastrados: number;
  readonly Processador: number;
  readonly Memoria: number;
  readonly Disco: number;
  readonly Banda: number;
}

interface IPerfilConsumo {
  readonly Processador: number;
  readonly Memoria: number;
  readonly Disco: number;
  readonly Banda: number;
}

/**
 * Camada de Domínio — Calculador de Capacidade de Infraestrutura.
 * Padrão: Strategy + Orientação a Objetos em TypeScript estrito.
 */
export class CalculadorCapacidade {
  private readonly _perfis: Readonly<Record<PerfilCarga, IPerfilConsumo>> = Object.freeze({
    // os mesmos de CAP_PERFIS no index.html (app oficial); test/capacidade.test.mjs confere
    leve: Object.freeze({ Processador: 0.008, Memoria: 0.006, Disco: 5, Banda: 0.35 }),
    moderado: Object.freeze({ Processador: 0.0158, Memoria: 0.01, Disco: 20, Banda: 0.8 }),
    pesado: Object.freeze({ Processador: 0.03, Memoria: 0.018, Disco: 120, Banda: 2.5 })
  });

  private readonly _baseSistema: Readonly<Record<'Processador' | 'Memoria' | 'Disco', number>> = Object.freeze({
    Processador: 0.15,
    Memoria: 1.9,
    Disco: 20
  });

  public CalcularConsumo(configuracao: IConfiguracaoCapacidade | null | undefined, usuarios?: number): IResultadoConsumo {
    const perfil = configuracao?.Perfil ? (this._perfis[configuracao.Perfil] ?? this._perfis.moderado) : this._perfis.moderado;
    const taxaSegura = Math.max(1, Number(configuracao?.TaxaSimultaneidade) || 30);
    const quantidadeUsuarios = Math.max(0, Number(usuarios ?? configuracao?.Usuarios) || 0);
    const usuariosCadastrados = Math.round(quantidadeUsuarios / (taxaSegura / 100));

    return Object.freeze({
      UsuariosCadastrados: usuariosCadastrados,
      Processador: this._baseSistema.Processador + quantidadeUsuarios * perfil.Processador,
      Memoria: this._baseSistema.Memoria + quantidadeUsuarios * perfil.Memoria,
      Disco: this._baseSistema.Disco + (usuariosCadastrados * perfil.Disco) / 1000,
      Banda: (usuariosCadastrados * perfil.Banda) / 1000
    });
  }

  public CalcularLimiteUsuarios(
    configuracao: IConfiguracaoCapacidade | null | undefined,
    recurso: RecursoInfraestrutura,
    percentual: number
  ): number {
    const perfil = configuracao?.Perfil ? (this._perfis[configuracao.Perfil] ?? this._perfis.moderado) : this._perfis.moderado;
    const taxaSegura = Math.max(1, Number(configuracao?.TaxaSimultaneidade) || 30);
    const consumoUnitario =
      recurso === 'Processador' || recurso === 'Memoria'
        ? perfil[recurso]
        : perfil[recurso] / (taxaSegura / 100) / 1000;

    if (!consumoUnitario || consumoUnitario <= 0) return 0;

    const capacidadeRecurso = Number(configuracao?.[recurso]) || 0;
    const baseRecurso = recurso === 'Banda' ? 0 : this._baseSistema[recurso];
    return Math.max(0, Math.floor(((capacidadeRecurso * percentual) / 100 - baseRecurso) / consumoUnitario));
  }
}
