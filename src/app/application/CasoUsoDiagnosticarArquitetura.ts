import { CalculadorCapacidade, IConfiguracaoCapacidade, IResultadoConsumo } from '../domain/CalculadorCapacidade.js';
import { SimuladorPropagacaoFalhas } from '../domain/SimuladorPropagacaoFalhas.js';

export interface IAlertaDiagnostico {
  readonly Severidade: 'informativo' | 'aviso' | 'critico';
  readonly Mensagem: string;
}

export interface IProjetoDiagnostico {
  readonly Capacidade?: IConfiguracaoCapacidade;
}

export interface IResultadoDiagnostico {
  readonly Consumo: IResultadoConsumo | null;
  readonly Alertas: readonly IAlertaDiagnostico[];
}

/**
 * Camada de Aplicação — Caso de Uso de Diagnóstico de Arquitetura.
 */
export class CasoUsoDiagnosticarArquitetura {
  private readonly _calculador: CalculadorCapacidade;
  private readonly _simulador: SimuladorPropagacaoFalhas;

  constructor(calculador: CalculadorCapacidade, simulador: SimuladorPropagacaoFalhas) {
    this._calculador = calculador;
    this._simulador = simulador;
  }

  public Executar(projeto: IProjetoDiagnostico | null | undefined): IResultadoDiagnostico {
    const alertas: IAlertaDiagnostico[] = [];
    const capacidade = projeto?.Capacidade;

    if (capacidade) {
      const consumo = this._calculador.CalcularConsumo(capacidade, capacidade.Usuarios);
      const limiteSeguro = this._calculador.CalcularLimiteUsuarios(capacidade, 'Memoria', 85);
      const usuarios = Number(capacidade.Usuarios) || 0;

      // limite 0: a memória não basta nem para o sistema ligado, então qualquer demanda é crítica
      if (Number(capacidade.Memoria) > 0 && usuarios > limiteSeguro) {
        alertas.push({
          Severidade: 'critico',
          Mensagem: `Demanda de ${usuarios} usuários excede o limite seguro de memória (${limiteSeguro}).`
        });
      }
      return Object.freeze({ Consumo: consumo, Alertas: alertas });
    }

    void this._simulador;
    return Object.freeze({ Consumo: null, Alertas: alertas });
  }
}
