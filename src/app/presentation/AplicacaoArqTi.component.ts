import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CalculadorCapacidade, PerfilCarga } from '../domain/CalculadorCapacidade';
import {
  IBancoDados,
  ModoVisualizacao,
  SimuladorPropagacaoFalhas
} from '../domain/SimuladorPropagacaoFalhas';
import { CasoUsoDiagnosticarArquitetura } from '../application/CasoUsoDiagnosticarArquitetura';
import { TOKEN_REPOSITORIO_PROJETO } from '../application/IRepositorioProjeto';

interface INoTopologiaExemplo {
  readonly id: string;
  readonly nome: string;
  readonly camada: string;
  readonly tipoLink?: 'fisico' | 'vpn';
  readonly cidr?: string;
}

@Component({
  selector: 'stk-aplicacao-arqti',
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main style="padding:24px;max-width:960px;margin:0 auto;">
      <header style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px;">
        <div>
          <h1 style="margin:0;">ArqTI — Arquitetura &amp; Capacidade</h1>
          <p style="margin:4px 0 0;opacity:.8;">Angular 21 · TypeScript Estrito · Arquitetura Hexagonal</p>
        </div>
        <button type="button" class="bt" (click)="botaoAlternarTema_click()">Alternar tema</button>
      </header>

      <section class="hud" style="padding:16px;border-radius:12px;margin-bottom:16px;">
        <h2 style="margin-top:0;">Simulação de Capacidade</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
          <label class="campo">Usuários simultâneos
            <input type="number" min="1" [ngModel]="Usuarios()" (ngModelChange)="campoUsuarios_change($event)" />
          </label>
          <label class="campo">Taxa simultaneidade (%)
            <input type="number" min="1" max="100" [ngModel]="TaxaSimultaneidade()" (ngModelChange)="campoTaxa_change($event)" />
          </label>
          <label class="campo">Memória disponível (GB)
            <input type="number" min="1" [ngModel]="MemoriaDisponivel()" (ngModelChange)="campoMemoria_change($event)" />
          </label>
          <label class="campo">Perfil de carga
            <select [ngModel]="Perfil()" (ngModelChange)="seletorPerfil_change($event)">
              <option value="leve">Leve</option>
              <option value="moderado">Moderado</option>
              <option value="pesado">Pesado</option>
            </select>
          </label>
        </div>

        @if (Diagnostico().Consumo; as consumo) {
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:16px;">
            <div><small>Cadastrados</small><div><strong>{{ consumo.UsuariosCadastrados }}</strong></div></div>
            <div><small>Processador</small><div><strong>{{ consumo.Processador.toFixed(2) }} vCPU</strong></div></div>
            <div><small>Memória</small><div><strong>{{ consumo.Memoria.toFixed(2) }} GB</strong></div></div>
            <div><small>Disco</small><div><strong>{{ consumo.Disco.toFixed(2) }} GB</strong></div></div>
            <div><small>Banda/mês</small><div><strong>{{ consumo.Banda.toFixed(2) }} TB</strong></div></div>
          </div>
        }

        @for (alerta of Diagnostico().Alertas; track alerta.Mensagem) {
          <p role="alert" class="erro" style="margin-top:12px;">{{ alerta.Mensagem }}</p>
        }
      </section>

      <section class="hud" style="padding:16px;border-radius:12px;margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
          <h2 style="margin:0;">Topologia &amp; Hiperlink para Banco de Dados</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="bt" (click)="carregarPresetWanVpn_click()">Preset Internet + LAN</button>
            <button type="button" class="bt" (click)="navegarParaModo('arch')">Arquitetura</button>
            <button type="button" class="bt" (click)="navegarParaModo('bd')">Arquitetura BD</button>
          </div>
        </div>

        @if (ModoAtivo() === 'arch') {
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;">
            @for (no of NosArquitetura(); track no.id) {
              <article
                style="padding:12px;border-radius:10px;background:var(--surface-2, #202824);"
                [style.border]="no.tipoLink === 'vpn' ? '1px dashed var(--info, #7FA6CF)' : '1px solid var(--line, #2C3733)'"
              >
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <small style="opacity:.75;">{{ no.camada }}</small>
                  @if (no.tipoLink === 'vpn') {
                    <small style="color:var(--info, #7FA6CF);font-family:'IBM Plex Mono',monospace;">VPN</small>
                  }
                </div>
                <div style="font-weight:600;margin:4px 0 4px;">{{ no.nome }}</div>
                @if (no.cidr) {
                  <div style="font-size:.82rem;opacity:.8;font-family:'IBM Plex Mono',monospace;margin-bottom:8px;">{{ no.cidr }}</div>
                }
                @if (ObterBancoDoNo('arch', no.id); as banco) {
                  <button
                    type="button"
                    class="bt"
                    style="display:inline-flex;align-items:center;gap:6px;"
                    (click)="abrirArquiteturaBanco_click(banco.id)"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
                      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
                      <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"></path>
                    </svg>
                    <span>Ver arquitetura do banco</span>
                  </button>
                }
              </article>
            }
          </div>
        } @else {
          <div style="display:grid;gap:12px;">
            @if (BancoFocado(); as banco) {
              <article style="padding:14px;border:1px solid var(--accent, #6FCF97);border-radius:10px;background:var(--surface-2, #202824);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                  <div>
                    <small style="color:var(--accent, #6FCF97);">Banco focado</small>
                    <div style="font-weight:600;font-size:1.05rem;">{{ banco.nome ?? banco.id }}</div>
                    <small style="opacity:.75;">Vínculo origem: {{ banco.onde }}</small>
                  </div>
                  <button type="button" class="bt" (click)="voltarParaArquitetura_click()">Voltar para Arquitetura</button>
                </div>
              </article>
            } @else {
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;">
                @for (banco of BancosDados(); track banco.id) {
                  <button type="button" class="bt" (click)="abrirArquiteturaBanco_click(banco.id)">
                    {{ banco.nome ?? banco.id }}
                  </button>
                }
              </div>
            }
          </div>
        }
      </section>

      <section class="hud" style="padding:16px;border-radius:12px;">
        <h2 style="margin-top:0;">Cofre (PIN)</h2>
        <label class="campo">PIN de acesso
          <span class="campo-senha-envoltoria">
            <input [type]="SenhaVisivel() ? 'text' : 'password'" inputmode="numeric" maxlength="12" autocomplete="off" />
            <button type="button" class="botao-olho-senha" aria-label="Mostrar ou ocultar senha" (click)="botaoAlternarSenha_click()">
              @if (SenhaVisivel()) {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.77 21.77 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a21.8 21.8 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              } @else {
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>
              }
            </button>
          </span>
        </label>
        <p style="margin:8px 0 0;opacity:.75;">Projetos no índice local: {{ QuantidadeProjetos() }}</p>
      </section>
    </main>
  `
})
export class AplicacaoArqTiComponent {
  private readonly _casoUsoDiagnostico = inject(CasoUsoDiagnosticarArquitetura);
  private readonly _repositorioProjeto = inject(TOKEN_REPOSITORIO_PROJETO);
  private readonly _calculador = inject(CalculadorCapacidade);
  private readonly _simulador = new SimuladorPropagacaoFalhas();

  protected readonly ModoAtivo = signal<ModoVisualizacao>('arch');
  protected readonly BancoFocadoId = signal<string | null>(null);

  protected readonly NosArquitetura = signal<readonly INoTopologiaExemplo[]>([]);
  protected readonly BancosDados = signal<readonly IBancoDados[]>([]);

  protected readonly BancoFocado = computed(() => {
    const id = this.BancoFocadoId();
    return id ? this.BancosDados().find((banco) => banco.id === id) ?? null : null;
  });

  constructor() {
    this.carregarTopologiaDoRepositorio();
  }

  private carregarTopologiaDoRepositorio(): void {
    const indices = this._repositorioProjeto.ListarIndices().lista;
    const primeiro = indices[0];
    const idProjeto =
      typeof primeiro === 'string'
        ? primeiro
        : (primeiro as { id?: string } | undefined)?.id;

    const bruto = idProjeto
      ? (this._repositorioProjeto.ObterPorIdentificador(idProjeto) as {
          nos?: readonly { id: string; nome?: string; camada?: string }[];
          bancos?: readonly IBancoDados[];
          bd?: readonly IBancoDados[];
        } | null)
      : null;

    if (bruto?.nos?.length) {
      this.NosArquitetura.set(
        bruto.nos.map((no) => ({
          id: no.id,
          nome: no.nome ?? no.id,
          camada: no.camada ?? 'Camada'
        }))
      );
    } else {
      this.NosArquitetura.set([
        { id: 'api-gateway', nome: 'API Gateway', camada: 'Borda' },
        { id: 'db-clientes', nome: 'DB Clientes (PostgreSQL)', camada: 'Dados' }
      ]);
    }

    const bancos = bruto?.bancos ?? bruto?.bd;
    if (bancos?.length) {
      this.BancosDados.set(bancos);
    } else {
      this.BancosDados.set([
        { id: 'bd-clientes', nome: 'Arquitetura BD — Clientes', onde: 'arch|db-clientes' }
      ]);
    }
  }

  protected readonly Usuarios = signal<number>(100);
  protected readonly TaxaSimultaneidade = signal<number>(30);
  protected readonly MemoriaDisponivel = signal<number>(8);
  protected readonly Perfil = signal<PerfilCarga>('moderado');
  protected readonly SenhaVisivel = signal<boolean>(false);
  protected readonly QuantidadeProjetos = signal<number>(this._repositorioProjeto.ListarIndices().lista.length);

  protected readonly Diagnostico = computed(() =>
    this._casoUsoDiagnostico.Executar({
      Capacidade: {
        Usuarios: this.Usuarios(),
        TaxaSimultaneidade: this.TaxaSimultaneidade(),
        Memoria: this.MemoriaDisponivel(),
        Perfil: this.Perfil()
      }
    })
  );

  public campoUsuarios_change(valor: number): void {
    this.Usuarios.set(Math.max(0, Number(valor) || 0));
  }

  public campoTaxa_change(valor: number): void {
    this.TaxaSimultaneidade.set(Math.max(1, Number(valor) || 30));
  }

  public campoMemoria_change(valor: number): void {
    this.MemoriaDisponivel.set(Math.max(1, Number(valor) || 8));
  }

  public seletorPerfil_change(perfil: PerfilCarga): void {
    this.Perfil.set(perfil);
  }

  public botaoAlternarSenha_click(): void {
    this.SenhaVisivel.update((visivel) => !visivel);
  }

  public carregarPresetWanVpn_click(): void {
    this.NosArquitetura.set([
      { id: 'wan-global', nome: 'Internet (Global / WAN)', camada: 'Internet Global', tipoLink: 'fisico', cidr: '0.0.0.0/0' },
      { id: 'vps-hostinger', nome: 'VPS Hostinger', camada: 'Servidores Públicos', tipoLink: 'fisico', cidr: 'IP público (/32)' },
      { id: 'vps-cloud-b', nome: 'VPS Cloud B', camada: 'Servidores Públicos', tipoLink: 'fisico', cidr: 'IP público (/32)' },
      { id: 'lan-vivo', nome: 'VIVO Principal', camada: 'LAN Principal', tipoLink: 'fisico', cidr: '192.168.15.0/24' },
      { id: 'lan-tenda', nome: 'TENDA Quarto', camada: 'Sub-rede Interna', tipoLink: 'fisico', cidr: '192.168.2.0/24' },
      { id: 'db-clientes', nome: 'DB Clientes (PostgreSQL)', camada: 'Dados', tipoLink: 'fisico' }
    ]);
    this.BancosDados.set([
      { id: 'bd-clientes', nome: 'Arquitetura BD — Clientes', onde: 'arch|db-clientes' }
    ]);
    this.ModoAtivo.set('arch');
    this.BancoFocadoId.set(null);
  }

  public ObterBancoDoNo(modo: ModoVisualizacao, identificadorNo: string): IBancoDados | null {
    return this._simulador.ResolverBancoPorNo(modo, identificadorNo, this.BancosDados());
  }

  public navegarParaModo(modo: ModoVisualizacao): void {
    this.ModoAtivo.set(modo);
    if (modo !== 'bd') {
      this.BancoFocadoId.set(null);
    }
  }

  public abrirArquiteturaBanco_click(bancoId: string): void {
    this.BancoFocadoId.set(bancoId);
    this.ModoAtivo.set('bd');
  }

  public voltarParaArquitetura_click(): void {
    this.BancoFocadoId.set(null);
    this.ModoAtivo.set('arch');
  }

  public botaoAlternarTema_click(): void {
    const raiz = document.documentElement;
    raiz.dataset['tema'] = raiz.dataset['tema'] === 'claro' ? 'escuro' : 'claro';
    void this._calculador;
  }
}
