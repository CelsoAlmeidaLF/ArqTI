/**
 * Camada de Aplicação — Interface (Porta) de Notificação ao Usuário.
 */
export interface IServicoNotificacao {
  Notificar(mensagem: string, duracao?: number): void;
}
