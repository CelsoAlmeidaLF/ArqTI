# ArqTI: Arquitetura, Bolha DNS, Rede LAN e Bancos de dados

Visualizador e editor interativo em 3D, em arquivo único (`index.html`). Usa **Three.js**, o **kit HUD da Systekna** com atmosfera cyberpunk inspirada em Ghost in the Shell, ícones **SVG inline** e persistência local via **`localStorage`**.

O arquivo já contém o Three.js e as fontes: abre **sem internet** e sem servidor.

**Abrir o app:** https://celsoalmeidalf.github.io/ArqTI/

Versão 4.10.0. Mudanças em [CHANGELOG.md](CHANGELOG.md).

---

## 1. Objetivo

Inspecionar, apresentar e editar, sem backend:

- a arquitetura em camadas de um sistema (ex.: **Systekna / PVDMei**), com clientes, APIs e bancos;
- a relação entre registros **DNS** e o **IP do servidor**, com navegação do DNS para o cilindro;
- a topologia de uma **rede LAN** (`192.168.2.1` a `192.168.2.13`);
- os **bancos de dados**: tabelas, colunas e relacionamentos, inclusive entre bancos.

---

## 2. Como usar

1. Abra `index.html` em um navegador atual, no computador ou no celular.
2. Troque de modo em **Arquitetura**, **Bolha DNS**, **Rede LAN** e **Bancos**.
3. Navegue na cena:

| Ação | Computador | Celular |
| :--- | :--- | :--- |
| Girar | Arrastar ou setas | Arrastar com um dedo |
| Zoom | Scroll, `+` e `-` | Pinça |
| Selecionar | Clicar no nó | Tocar no nó |
| Recentrar | Botão Recentrar | Botão Recentrar |

### Funções

- **Ligações entre os modos:** nos detalhes de cada item, sempre nos dois sentidos.
  - **Serviço** (nó da Arquitetura): em quais hosts roda, quais DNS levam a ele e portas (opcional).
  - **Host:** quais serviços rodam nele e quais DNS chegam até ele.
  - **DNS:** a qual serviço leva e em qual host ele roda.
- **Simular quedas:** derruba um ou mais hosts, serviços ou DNS e mostra em vermelho tudo que para junto em todos os modos, inclusive os bancos. A simulação continua ao trocar de aba, e cada aba mostra quantos itens caíram.
  - Host: derruba quem está ligado nele e os serviços que rodam só nele. Um serviço em mais de um host só cai quando todos caem.
  - Serviço: derruba quem depende dele e os DNS que levam a ele.
- **Novo nó:** botão verde na cena (ou tecla `N`). Na Arquitetura, cria o nó e abre a edição. Na Bolha DNS vira **Novo DNS** e na Rede LAN vira **Novo host**, que abrem o cadastro.
- **Editar nós:** rótulo, informação, ícone, camada e ligações. Cada mudança é salva na hora e pode ser desfeita.
- **Bolha DNS → cilindro:** com o painel fechado, tocar em um registro abre o nó correspondente. O destino é escolhido em *Serviço*. O DNS principal salvo não muda.
- **Configuração DNS:** na Bolha DNS, o lápis lista os registros agrupados por IP. Cada registro tem tipo, IP ou destino, nome e porta, e pode ser cadastrado, editado ou excluído.
- **Configuração de rede:** na Rede LAN, o lápis lista as redes e os hosts de cada uma.
  - **Rede:** nome, IP da rede (`192.168.10.0`), máscara (`255.255.255.0` ou `24`), gateway, DNS primário e secundário, DHCP e VLAN. Cada rede é um anel do cilindro com cor própria; com mais de 8 hosts, ocupa mais anéis. O gateway da rede principal é o núcleo. A Internet (`0.0.0.0/0`) é um anel à parte e nunca é a principal. São até 16 redes.
  - **Host:** nome, dispositivo, rede, IP fixo ou DHCP, gateway e DNS próprios (em branco, usa os da rede), a que está ligado (ou **Sem ligação**, padrão na Internet), tipo de conexão, MAC e observação. O próximo IP livre vem sugerido. Na Internet, o IP precisa ser público.
- **Custo mensal:** soma servidores e outros custos em R$ e US$. Veja a seção 2.4.
- **Capacidade:** calcula processamento, memória, disco e banda conforme os usuários simultâneos. Veja a seção 2.2.
- **Bancos de dados:** um globo em que cada nó é um banco ou uma tabela. Veja a seção 2.1.
- **IP na Bolha DNS:** o IP do servidor aparece no centro do núcleo da bolha, com os pontos e anéis passando na frente. Para trocar, use **Projeto → IP do servidor**.
- **Buscar:** procura em todos os modos por nome, IP, DNS, tipo, tabela ou coluna.
- **Projetos:** lista de projetos salvos, para abrir, criar, duplicar ou excluir. *Exportar todos* gera um backup único. Importar sempre cria projetos novos, sem trocar os que já existem.
- **PIN:** em **Configurações → PIN e biometria**. Criptografa os projetos no aparelho e trava o app depois do tempo escolhido. Veja a seção 5.
- **Relatórios em PDF:** em **Projeto**, um para cada assunto: *Arquitetura do sistema*, *DNS*, *Arquitetura de rede*, *Bancos de dados* e *Capacidade e custos*, além do *Completo*. Cada um traz resumo, imagem 3D, tabelas e diagnóstico; os de arquitetura trazem também o impacto de queda. São gerados no próprio aparelho.
- **Projeto:** marca, DNS, IP, gateway, diagnóstico, exportar e importar JSON, salvar imagem e restaurar padrão.
- **Configurações** (engrenagem ao lado do aviso; no topo no celular, no rodapé no computador): **PIN e biometria**, **Limpar demonstração** (só enquanto houver dados de exemplo), **Instalar o app**, **Aparência**, **Backup** e **Sobre o app**, com nome, descrição e versão.
- **Primeiro uso:** o app pergunta se você quer explorar a demonstração, começar do zero ou importar um backup.

### Modo Edição e modo Visualização

O botão de **lápis** (Edição) ou **olho** (Visualização), ou `Ctrl+E`, troca o modo. O app lembra a escolha no aparelho.

Em **Visualização**, nada altera o projeto aberto e nenhum projeto é excluído: os botões de criar, editar, ligar e excluir somem, os campos ficam travados e os atalhos avisam. Continuam liberados: navegar, buscar, simular quedas (e o pico da capacidade), exportar PDF, imagem, SQL, JSON e backup, tema e preferências de tela, PIN, e abrir, importar, duplicar ou criar outro projeto. O modo evita mudança por engano; a proteção de acesso é o PIN.

### Atalhos entre os itens

- Banco de dados: **Ir para** o serviço ou host onde ele fica.
- Tabela: o toque em um relacionamento abre a outra tabela; o lápis edita o relacionamento.
- Registro DNS: lista o banco de dados do serviço dele.
- **IP do DNS e host:** quando os IPs são iguais, o app sugere a ligação e pede confirmação. Não confirme se o IP for de um intermediário, como a Cloudflare. Ligados, um leva ao outro e a queda do host derruba o IP e os registros.
- **Copiar link:** endereço do tipo `#/n/<projeto>/<aba>/<código>`. O código vem do identificador do item, sem nome nem IP. Abre somente no aparelho que tem o projeto salvo, depois do PIN, se houver.

### 2.1 Bancos de dados

- **Acesso:** pela aba **Bancos**, pelo ícone do banco na Arquitetura ou pelo servidor na Rede LAN. A partir do serviço ou servidor, a cena mostra só aquele banco e as tabelas ligadas a ele; o botão no topo volta.
- **Globo:** os bancos ficam dentro do globo e as tabelas na superfície, em volta do banco delas. Cada banco se liga às suas tabelas. Bancos diferentes se ligam quando há relacionamento entre as tabelas deles.
- **Tocar em um nó:** o banco mostra as tabelas e as ligações com outros bancos; a tabela mostra colunas e relacionamentos. **Novo nó** pergunta se ele é tabela ou banco.
- **Banco:** nome da base, sistema (MySQL, MariaDB, PostgreSQL, SQL Server, Oracle ou SQLite) e onde fica: em um serviço ou direto em um servidor.
- **Tabela:** nasce com a coluna `id` como chave primária automática. Espaços e acentos nos nomes são trocados (`Itens do pedido` vira `Itens_do_pedido`).
- **Coluna:** tipo, tamanho, chave primária, numeração automática, obrigatória, valor único, valor padrão, descrição e ordem.
- **Relacionamento:** N:1, 1:N, 1:1 ou N:N. Pode criar a coluna de ligação ou usar uma existente. No N:N o app cria a tabela que liga as duas. Também define o que acontece ao apagar.
- **Entre bancos:** a ligação aparece em roxo, de banco para banco. Ao selecionar uma tabela, o app destaca o caminho até a tabela do outro banco. No SQL ela sai como comentário, porque o banco não garante essa regra; o sistema precisa cuidar dela.
- **Gerar SQL:** copia ou baixa o `.sql` de criação no formato do sistema escolhido. O app não se conecta a nenhum banco nem lê um que já exista. Se o sistema escolhido fosse recusar o script (texto longo como único, tamanho acima do limite, valor padrão incompatível), o app mostra o motivo e não gera. A conferência não soma o tamanho total da linha.
- **Quedas:** se o serviço ou o servidor cai, o banco cai junto, e os bancos que dependem das tabelas dele aparecem como afetados.

O SQL foi executado em PostgreSQL 16, MariaDB, MySQL 8 e SQLite. Para SQL Server e Oracle ele não foi executado: confira em um ambiente de teste antes.

### 2.2 Capacidade

Abra pelo medidor na barra de ferramentas ou por **Projeto → Calcular capacidade**. Informe os usuários simultâneos, o tipo de uso e o servidor atual. O app mostra o servidor recomendado, o uso de cada recurso, quantos usuários o servidor aguenta e uma tabela de escalonamento. **Simular pico** dobra os usuários.

As fórmulas são as mesmas da tela Capacidade da VPS, do painel Systekna:

- processamento = 0,15 vCPU + usuários × vCPU por usuário;
- memória = 1,9 GB + usuários × GB por usuário;
- disco = 20 GB + cadastrados × MB por cadastro;
- banda = cadastrados × GB por cadastro ao mês;
- cadastrados = usuários simultâneos ÷ taxa de uso ao mesmo tempo.

| Tipo de uso | vCPU / usuário | Memória / usuário | Disco / cadastrado | Banda / cadastrado ao mês |
| :--- | :--- | :--- | :--- | :--- |
| Leve | 0,008 | 6 MB | 5 MB | 0,35 GB |
| Moderado | 0,0158 | 10 MB | 20 MB | 0,8 GB |
| Pesado | 0,03 | 18 MB | 120 MB | 2,5 GB |

A recomendação mantém o uso em até 60%. Acima de 60% é atenção; acima de 85%, crítico. **São estimativas:** os coeficientes não foram calibrados com teste de carga. Os valores ficam salvos em cada projeto, no campo `capacidade`.

### 2.3 Capacidade por servidor

1. Na **Rede LAN**, edite o host e informe vCPU, memória e disco.
2. Na **Arquitetura**, ligue o serviço ao host e informe o consumo: pelos usuários simultâneos ou digitando os valores.

O host ganha uma barra de uso e a cor da situação na cena: verde até 60%, amarelo até 85% e vermelho acima disso. A aba **Capacidade → Servidores** lista todos, do mais cheio ao mais livre, e o diagnóstico avisa quando um passa do limite.

- Cada servidor soma uma vez o consumo do sistema ligado.
- Serviço em mais de um host divide processamento e memória entre os que estão no ar; o disco se repete em cada um. Em **Simular quedas**, a carga passa para os que sobraram.
- A conta por usuários já inclui a API e o banco: use em um só serviço de cada sistema.

### 2.4 Custo mensal

Em **Projeto → Custo mensal**. O custo dos servidores vem do cadastro do host; domínio, e-mail e licenças entram como outros custos (até 200). Cada valor aparece em R$ e US$.

O dólar é digitado ou vem do botão **Usar a PTAX do Banco Central**. Essa é a única consulta externa do app: só acontece ao tocar no botão e não envia nada do projeto.

### 2.5 Movimento na cena

- **Giro com inércia:** ao soltar o dedo ou o mouse, a cena continua girando e para sozinha em cerca de 2 segundos. Tocar na cena para na hora.
- **Queda em onda:** em **Simular quedas**, a falha viaja pelas ligações e cada item para na ordem em que é atingido. A ordem vem das dependências; o tempo é só visual.
- **Tráfego:** com usuários informados no consumo dos serviços, cada ligação mostra de 2 a 10 bolinhas conforme os usuários que passam por ela. Se o servidor está acima de 60%, o fluxo fica lento e amarelo; acima de 85%, mais lento e vermelho. Ligação sem usuários informados fica com uma bolinha. Ao selecionar um nó, o rótulo da ligação mostra os usuários.
- **Como o tráfego é estimado:** as dependências recebem todos os usuários do serviço; quem acessa o serviço divide os usuários em partes iguais. Não é medição de rede.
- Com **menos movimento** ligado no aparelho, a inércia e a onda não acontecem.

### Tipos de registro DNS

| Tipo | Campos | Uso |
| :--- | :--- | :--- |
| `A` | IPv4, nome, porta | Nome para um IPv4 |
| `AAAA` | IPv6, nome, porta | Nome para um IPv6 |
| `CNAME` | Nome, nome de destino, porta | Apelido de outro nome |
| `MX` | Nome, servidor de e-mail, porta | E-mail do domínio |
| `TXT` | Nome, texto | SPF, DKIM, verificação |

Um nome com `CNAME` não aceita outro registro, e um `CNAME` não pode fechar laço. Portas de serviço aceitam faixa (`8080-8085`) e protocolo (`53/udp`).

A porta é uma anotação do serviço: registros DNS desses tipos não guardam porta. Um IP diferente do núcleo entra na bolha como um nó próprio, com os seus DNS em volta, e sai quando fica sem nenhum.

### Atalhos

| Tecla | Ação |
| :--- | :--- |
| `1` `2` `3` | Trocar de modo |
| `N` | Criar nó |
| `Ctrl+K` | Buscar |
| `Ctrl+Z` / `Ctrl+Shift+Z` | Desfazer / refazer |
| `P` | Apresentar |
| `Esc` | Fechar painel ou sair da apresentação |

---

## 3. Diagnóstico

O painel **Projeto** verifica:

- nós sem ligação, rótulos e ligações repetidas;
- `CNAME` ou `MX` ligados direto ao IP (devem apontar para um nome);
- IP do servidor ou gateway inválido;
- IP que pertence à Cloudflare (endereço do proxy, não do servidor);
- IP repetido, fora da faixa da rede, igual ao do gateway ou fixo dentro do DHCP;
- faixas de rede sobrepostas, VLAN repetida, gateway fora da faixa e rede sem DNS;
- registros DNS sem serviço, ou com serviço excluído;
- laço de `CNAME`, `A` sem IPv4, `AAAA` sem IPv6 e nome inválido;
- VPS ligada ao roteador local, IP não público na Internet e Internet sem rede local;
- o que impede gerar o SQL de um banco;
- dois serviços na mesma porta do mesmo host, e serviços sem host.

É uma verificação do desenho. O app **não** consulta DNS nem monitora servidores de verdade.

---

## 4. Arquitetura do código

O script do app vem depois do Three.js, no fim do arquivo, dividido em nove partes numeradas: constantes, armazenamento, consultas, cena, câmera, navegação, interface, entrada e início.

- `editar(fn, msg)` é o único caminho para alterar dados: guarda o estado anterior, valida, salva e redesenha.
- `sanear(dados)` valida o que vem do `localStorage` ou de um JSON importado: descarta ligações órfãs e corrige camadas, cores e ids inválidos.
- `construir(modo)` monta a cena de um modo e chama `descartar()`, que executa `.dispose()` em geometrias, materiais e texturas.
- `esc()` trata todo texto do usuário antes de entrar no HTML.

### Chaves no `localStorage`

Na primeira abertura, os dados das versões 1.x viram o primeiro projeto da lista. As chaves antigas não são apagadas.

| Chave | Conteúdo |
| :--- | :--- |
| `pvdmei_3d_projetos_v1` | Lista de projetos e qual está aberto |
| `pvdmei_3d_projeto_<id>` | Um projeto: `meta`, `redes`, `nodes` e `links` por modo (`arch`, `dns`, `lan`). Serviços têm `portas` e `hosts`; DNS têm `targetArch` (o serviço). Registros DNS têm também `tipo`, `porta` e `valor` |
| `pvdmei_3d_meta_v1`, `..._nodes_v1`, `..._links_v1` | Versões 1.x, lidas só na migração |
| `pvdmei_3d_ui_v1` | Tema e opções de exibição |

Os dados ficam só no navegador em que foram criados. Para levar a outro aparelho, use **Exportar JSON** e **Importar JSON**.

### Tema

As cores ficam nas variáveis CSS do início do arquivo (`:root` para o escuro e `:root[data-tema=claro]` para o claro). A cena 3D lê as mesmas variáveis.

---

## Depois de editar o `index.html`

O app só executa os scripts cujo hash está na Content-Security-Policy. Depois de qualquer mudança dentro de `<script>`, rode `node tools/csp.mjs` antes de testar ou publicar; sem isso, a tela abre em branco. `node tools/csp.mjs --verificar` só confere.

## 5. PIN e segurança

- Os projetos e a lista de projetos são cifrados com **AES-GCM de 256 bits**, com uma chave aleatória. O PIN não é guardado: ele só abre essa chave (PBKDF2, SHA-256, 600 mil iterações).
- O PIN pode ser uma frase com letras, números e símbolos (recomendado). Um PIN novo precisa de 8 caracteres, ou 10 se forem só números, até 128. PINs numéricos já criados continuam abrindo.
- **Limite da espera entre erros:** ela fica guardada no próprio aparelho e só vale dentro do app. Quem copiar os dados pode testar senhas fora dele, sem espera. O que protege é o tamanho da frase.
- **Sem o PIN não há recuperação.** Exporte um backup e guarde em lugar seguro.
- Backups, JSON, imagens e PDFs exportados **não** são cifrados.
- Funciona por HTTPS, em `localhost` ou no app instalado. Chaves usadas: `pvdmei_3d_pin_v1`, `pvdmei_3d_biometria_v1` e `pvdmei_3d_tentativas_v1`.
- **Biometria (opcional, com o PIN ligado):** usa WebAuthn com a extensão PRF. A digital ou o rosto libera um segredo do aparelho, que abre a mesma chave do PIN. O app não recebe nenhum dado biométrico. Se o aparelho ou o navegador não oferecer PRF, a opção não liga e o PIN continua valendo. Ela vale só para o endereço onde foi ligada. Remover o PIN também desliga a biometria.
- Ao ativar o PIN, as cópias antigas das versões 1.x são apagadas, porque estavam sem cifra.

---

## 6. Versão instalável (PWA)

O app está publicado em https://celsoalmeidalf.github.io/ArqTI/. Abra o endereço e toque em **Configurações → Instalar o app**, ou use o menu do navegador.

Para hospedar em outro lugar, copie `index.html`, `manifest.webmanifest`, `sw.js` e os ícones para uma pasta do servidor. Precisa ser **HTTPS** ou **localhost**. Por `http://192.168.x.x` o navegador não instala.

No GitHub Pages, os dois fluxos de `.github/workflows` montam o mesmo pacote: o app 3D da `main` na raiz e o da `hom` em `/hom/`. O Angular de `src/` não é publicado. Cada endereço tem o próprio cache, mas os dois dividem o `localStorage`: projetos e PIN são os mesmos em produção e homologação.

Depois da primeira abertura, funciona sem internet e sem o servidor. Para atualizar, suba a versão em `index.html` (`APP.versao`) e em `sw.js` (`CACHE`) e troque os arquivos: o app mostra **Nova versão disponível**.

Cada endereço guarda os próprios projetos. Para levar os do arquivo avulso ao app instalado, use **Projetos → Exportar todos** e depois **Importar**.

---

## 7. Requisitos

- Navegador atual com WebGL 2 ou WebGL (Chrome, Edge, Firefox, Brave ou Safari).
- Nenhuma conexão com a internet, exceto se você pedir a PTAX no Custo mensal.

Three.js r160 é distribuído sob a licença MIT.
