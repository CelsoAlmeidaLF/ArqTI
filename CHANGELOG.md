# Mudanças

## 4.10.0 (30/12/2026)

Modo Visualização e novos atalhos. Projetos já salvos abrem sem mudança.

- **Visualização** agora é somente leitura de verdade: nada altera o projeto aberto nem exclui projetos. Os botões de criar, editar, ligar e excluir somem e os atalhos avisam. Navegar, buscar, simular quedas, exportar, PIN, preferências, abrir, importar, duplicar e criar outro projeto continuam liberados.
- **Botão de modo** (lápis ou olho) na barra de leitura, em todas as abas, no computador e no celular.
- **Atalhos:** do banco para o serviço ou host; de uma tabela para a tabela ligada (o lápis edita a relação); do registro DNS para o banco do serviço.
- **IP do DNS e host:** quando os IPs são iguais, o app sugere a ligação e grava só depois de confirmada. Com ela, a queda do host derruba o IP e os registros dele, inclusive no IP central.
- **Link de cada nó:** botão **Copiar link**. O endereço não leva nome nem IP, só abre onde o projeto está salvo e respeita o PIN.

## 4.9.0 (30/12/2026)

Segurança e privacidade. Projetos já salvos e PINs já criados continuam funcionando.

- **SQL:** quebra de linha na descrição de banco, tabela ou coluna não vira mais comando no script gerado.
- **Importação:** ids reservados do JavaScript (como `__proto__`) ganham o prefixo `id-` e não travam mais o app. Projeto que não abrir continua guardado, e os outros abrem.
- **PIN:** aceita frase com letras, números e símbolos. PIN novo precisa de 8 caracteres, ou 10 se forem só números. Botão para mostrar o que foi digitado. Voltando a uma versão anterior, um PIN com letras não pode ser digitado.
- **Bloqueio:** ao bloquear, a tela, o manifesto e a cena são limpos.
- **Content-Security-Policy:** o app só executa os próprios scripts e só consulta o Banco Central. Depois de editar `<script>`, rode `node tools/csp.mjs`.
- **Publicação:** actions fixadas por SHA, permissão de publicar só no job que publica e conferência da CSP antes do envio.

## 4.8.0 (30/12/2026)

Regras de negócio. Projetos já salvos continuam abrindo; o que estiver fora das regras novas aparece no diagnóstico.

- **Publicação:** o app 3D é o que vai para a raiz (branch `main`) e para `/hom/` (branch `hom`). O Angular de `src/` fica no repositório e não é publicado.
- **Cache do app instalado:** produção e homologação têm caches separados; atualizar uma não apaga a outra.
- **Redes:** cada rede guarda o próprio gateway ao mudar de posição. A Internet (0.0.0.0/0) não vira rede principal; se um projeto trouxer a Internet no topo, a primeira rede local assume.
- **VPS:** nova opção **Sem ligação**, padrão para host novo na Internet. VPS já ligada ao roteador ganha um aviso com o botão **Desligar do roteador** (pode desfazer). Na Internet, o host precisa de IP público.
- **Limites:** com 16 redes ou 200 outros custos, o app avisa e não aceita mais; arquivo acima do limite não é importado.
- **DNS:** não aceita CNAME junto de outro registro no mesmo nome, laço de CNAME, nome em formato de IP nem parte com mais de 63 caracteres. O diagnóstico aponta A sem IPv4 e AAAA sem IPv6.
- **SQL:** o app não gera script que o sistema escolhido recusaria e mostra o motivo. No SQLite, o script liga a conferência de chaves estrangeiras.
- **Portas:** faixas (`8080-8085`) e protocolo (`53/udp`, `53/tcp`) são preservados.
- **Outros:** banco sem tabelas aparece no impacto de queda; faixas completas da Cloudflare (IPv4 e IPv6); MX fora da divisão de usuários; trocar o gateway mantém a máscara; números como `1,234.56` são lidos corretamente.
- **Angular (`src/`):** mesmos coeficientes de capacidade do app 3D e alerta crítico de memória quando o limite seguro é 0. `npm test` compara os dois.

## 4.7.10 (30/12/2026)

- Primeiro acesso e **Sobre o app** voltaram a abrir.
- PDF de rede e completo funcionam em projetos com rede Internet, que também deixa de receber o aviso de faixa ausente.
- Editar a rede Internet para rede local passa a valer.
- A tecla Delete não remove mais as ligações do núcleo, nem dá erro com um banco em foco.
- Manifesto: não some da tela nem salta ao ser clicado; o de DNS mostra destino e porta.
- Desfazer com um cadastro aberto não deixa o valor desfeito no formulário.
- Valores como `constructor` em arquivo importado são corrigidos, e um nó com esse nome não é dado como repetido.

## 4.6.0 a 4.7.9 (29/12/2026)

- Anel de **Internet (WAN 0.0.0.0/0)** para VPS e reordenação de redes.
- Modo de edição e visualização (`Ctrl+E`), duplicar rede e tecla `Delete`.
- **Manifesto** JSON/YAML na tela do computador, com copiar, ocultar e arrastar.
- Campo de tecnologia nos serviços.

## 4.5.0 (29/12/2026)

- **Giro com inércia:** a cena continua girando ao soltar e para sozinha.
- **Queda em onda:** a falha se espalha pelas ligações, na ordem em que cada item para.
- **Tráfego como fluido:** mais bolinhas onde passam mais usuários; no gargalo, o fluxo fica lento e muda de cor.
- Quem usa menos movimento no aparelho não vê a inércia nem a onda.

## 4.4.0 (29/12/2026)

- **Capacidade por servidor:** cada host recebe vCPU, memória e disco, e cada serviço, o seu consumo. A cena mostra o uso em verde, amarelo ou vermelho, inclusive ao simular quedas.
- **Custo mensal:** servidores e outros custos em R$ e US$, com dólar digitado ou pela PTAX do Banco Central.
- **Relatório em PDF** de capacidade e custos, também incluído no completo.
- Os projetos já salvos abrem sem mudança.

## 4.3.0 (29/12/2026)

- Novo cálculo de **Capacidade**: quanto mais usuários simultâneos, quanto de processamento, memória, disco e banda é preciso, com servidor recomendado, gráfico, tabela de escalonamento e simulação de pico.
- O núcleo da cena não tem mais o ícone: ficam só as legendas, centralizadas, com o nome do projeto em cima em todos os modos.
- Os projetos já salvos abrem sem mudança e recebem os valores iniciais da capacidade.

## 4.2.0 (29/12/2026)

- **Bancos** agora é um globo: cada nó é um banco ou uma tabela. Os bancos se ligam entre si e às suas tabelas.
- Tocar em um banco mostra as tabelas dele e as ligações com outros bancos.
- **Novo nó** pergunta se ele é tabela ou banco, e a busca também encontra bancos.
- Os projetos já salvos abrem sem mudança nos dados.

## 4.1.0 (29/12/2026)

- O app passa a se chamar **ArqTI** (antes, Systekna 3D).
- Backups e projetos exportados saem com o nome `arqti`. Os arquivos antigos continuam sendo importados.
- Projetos, PIN e biometria já salvos no mesmo endereço continuam valendo.
- Publicação no GitHub Pages.
