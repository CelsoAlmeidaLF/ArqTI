export type ModoVisualizacao = 'arch' | 'dns' | 'lan' | 'bd';

export interface ILigacaoGrafo {
  readonly from: string;
  readonly to: string;
}

export interface INoArquitetura {
  readonly id: string;
  readonly hosts?: readonly string[];
}

export interface IBancoDados {
  readonly id: string;
  readonly nome?: string;
  readonly onde?: string;
}

export interface IRegistroDns {
  readonly id: string;
  readonly targetArch?: string;
}

export interface IContextoPropagacao {
  readonly Ligacoes?: Readonly<Partial<Record<ModoVisualizacao, readonly ILigacaoGrafo[]>>>;
  readonly NosArquitetura?: readonly INoArquitetura[];
  readonly BancosDados?: readonly IBancoDados[];
  readonly RegistrosDns?: readonly IRegistroDns[];
  readonly ObterTabelasDoBanco?: (identificador: string) => readonly { readonly id: string }[];
}

export interface IResultadoPropagacao {
  readonly Falhas: Readonly<Record<ModoVisualizacao, Set<string>>>;
  readonly Etapas: Map<string, number>;
}

/**
 * Camada de Domínio — Simulador de Propagação de Falhas em Grafo Multi-Camada.
 */
export class SimuladorPropagacaoFalhas {
  private readonly _modosSuportados: readonly ModoVisualizacao[] = Object.freeze(['arch', 'dns', 'lan', 'bd']);

  /**
   * Resolve o banco de dados vinculado a um nó de arquitetura através de `banco.onde` (`modo|id`).
   */
  public ResolverBancoPorNo(
    modo: ModoVisualizacao,
    identificadorNo: string,
    bancosDados: readonly IBancoDados[]
  ): IBancoDados | null {
    const chave = `${modo}|${identificadorNo}`;
    return bancosDados.find((banco) => banco.onde === chave) ?? null;
  }

  public Propagar(origens: readonly string[] | null | undefined, contexto: IContextoPropagacao | null | undefined): IResultadoPropagacao {
    const falhas: Record<ModoVisualizacao, Set<string>> = {
      arch: new Set<string>(),
      dns: new Set<string>(),
      lan: new Set<string>(),
      bd: new Set<string>()
    };
    const etapas = new Map<string, number>();

    for (const chave of origens ?? []) {
      const [modo, identificador] = String(chave).split('|') as [ModoVisualizacao, string];
      if (falhas[modo] && identificador) {
        falhas[modo].add(identificador);
        etapas.set(chave, 0);
      }
    }

    const ligacoesPorModo = contexto?.Ligacoes ?? {};
    const nosArquitetura = contexto?.NosArquitetura ?? [];
    const bancosDados = contexto?.BancosDados ?? [];
    const registrosDns = contexto?.RegistrosDns ?? [];
    const obterTabelas = contexto?.ObterTabelasDoBanco ?? (() => []);

    for (let passo = 1, houveMudanca = true; houveMudanca; passo++) {
      houveMudanca = false;
      const novosAfetados: Array<[ModoVisualizacao, string]> = [];
      const registrarQueda = (modo: ModoVisualizacao, identificador: string): void => {
        if (falhas[modo] && identificador && !falhas[modo].has(identificador)) {
          novosAfetados.push([modo, identificador]);
        }
      };

      for (const modo of this._modosSuportados) {
        for (const ligacao of ligacoesPorModo[modo] ?? []) {
          if (falhas[modo].has(ligacao.to)) registrarQueda(modo, ligacao.from);
        }
      }

      for (const servico of nosArquitetura) {
        if (servico.hosts?.length && servico.hosts.every((identificador) => falhas.lan.has(identificador))) {
          registrarQueda('arch', servico.id);
        }
      }

      for (const banco of bancosDados) {
        const [modo, identificador] = String(banco.onde ?? '').split('|') as [ModoVisualizacao, string];
        if (banco.onde && falhas[modo]?.has(identificador)) {
          for (const tabela of obterTabelas(banco.id)) {
            registrarQueda('bd', tabela.id);
          }
        }
      }

      for (const registro of registrosDns) {
        if (registro.targetArch && falhas.arch.has(registro.targetArch)) {
          registrarQueda('dns', registro.id);
        }
      }

      for (const [modo, identificador] of novosAfetados) {
        if (!falhas[modo].has(identificador)) {
          falhas[modo].add(identificador);
          etapas.set(`${modo}|${identificador}`, passo);
          houveMudanca = true;
        }
      }
    }

    return Object.freeze({ Falhas: falhas, Etapas: etapas });
  }
}
