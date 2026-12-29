import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { CalculadorCapacidade } from './domain/CalculadorCapacidade';
import { SimuladorPropagacaoFalhas } from './domain/SimuladorPropagacaoFalhas';
import { CasoUsoDiagnosticarArquitetura } from './application/CasoUsoDiagnosticarArquitetura';
import { TOKEN_REPOSITORIO_PROJETO } from './application/IRepositorioProjeto';
import { RepositorioProjetoLocalStorage } from './infrastructure/RepositorioProjetoLocalStorage';

/**
 * Composition Root Angular (equivalente ao program.ts em Arquitetura Hexagonal).
 */
export const configuracaoAplicacao: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: CalculadorCapacidade, useClass: CalculadorCapacidade },
    { provide: SimuladorPropagacaoFalhas, useClass: SimuladorPropagacaoFalhas },
    { provide: TOKEN_REPOSITORIO_PROJETO, useClass: RepositorioProjetoLocalStorage },
    {
      provide: CasoUsoDiagnosticarArquitetura,
      useFactory: (calculador: CalculadorCapacidade, simulador: SimuladorPropagacaoFalhas) =>
        new CasoUsoDiagnosticarArquitetura(calculador, simulador),
      deps: [CalculadorCapacidade, SimuladorPropagacaoFalhas]
    }
  ]
};
