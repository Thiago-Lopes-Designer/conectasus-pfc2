# ConectaSUS+ — entrega visual V2

Atualização de 05/11/2026, sobre o projeto React/Express/MySQL já existente. Este documento substitui o diagnóstico visual da primeira entrega. Os relatórios anteriores permanecem como histórico.

## Resultado

Os sete novos PNGs fornecidos pelo autor foram incorporados como arquivos locais, sem gerar substitutos nem usar screenshots como páginas achatadas. O frontend mantém formulários, menus e cards interativos, ligados aos mesmos endpoints. Os arquivos de backend, banco, seed e testes da API foram comparados byte a byte com o ZIP anterior e permaneceram idênticos.

### Recursos originais incorporados

| Recurso | Arquivo em public/figma/originais | Aplicação |
|---|---|---|
| Imagem gov.br em resolução maior | login-govbr.png | Lateral dos logins, com aviso de autenticação acadêmica própria |
| Ilustração do painel | painel-paciente.png | À direita da busca no painel do paciente |
| Campanha de vacinação | banner-vacinacao.png | Primeiro banner informativo do painel |
| Zé Gotinha | banner-ze-gotinha.png | Segundo banner informativo do painel |
| Foto da médica | profissional.png | Profissional fictícia Joana, nos resultados e na confirmação |
| Histórico vazio | historico-vazio.png | Estado sem consultas e filtros sem resultado |
| Mapa de Marabá | mapa-maraba.png | Coluna lateral dos resultados, como imagem demonstrativa |

`docs/referencias/recursos.json` registra o nome original, o caminho local e o SHA-256 dos sete arquivos. Os demais recursos do primeiro ZIP, incluindo logotipos e fotografia da home, foram preservados. A fonte Poppins continua local, com sua licença. A foto é ilustrativa: não identifica uma médica real ou uma conta oficial. Outros profissionais fictícios sem retrato correspondente usam ícone, em vez de reutilizar essa foto indiscriminadamente.

## Telas e componentes

| Área | Alteração |
|---|---|
| Cabeçalho | Duas linhas com identidade, título/subtítulo, conta autenticada, busca quando aplicável e identificação acadêmica. Cabeçalho compacto nos logins. Breadcrumbs na busca e no histórico. |
| Menu lateral | Diálogo acessível, abertura/fechamento, Escape, categorias expansíveis e destinos de navegação reais. |
| Conta | Diálogo com nome fictício, papel, dados da conta, explicação de privacidade e saída. Não simula nível prata/ouro do gov.br. |
| Painel do paciente | Chamada em duas linhas com pesos diferentes, busca em azul, ilustração original, próxima consulta, navegação entre consultas futuras e cancelamento direto com confirmação. |
| Histórico no painel | Card azul com acesso à lista. Quantidade de registros, consultas e estados vêm da API. |
| Campanhas | Dois banners originais lado a lado no desktop e empilhados no celular; aviso de referência ilustrativa. Não há carrossel fictício com setas sem função. |
| Busca | Cards amplos com foto, especialidade, unidade, localidade, datas e botões de horários. Coluna do mapa no desktop. |
| Datas | Setas funcionais para datas disponíveis no card, horário diretamente selecionável e acesso à seleção completa de datas/horários. Vagas indisponíveis não são inventadas para imitar o print. |
| Confirmação | Card profissional à esquerda; tipo de visita, primeira vez, data, horário e ações à direita; empilhamento responsivo no celular. |
| Logins | Composição e proporções revistas, logo original, imagem lateral original, card com sombra, campos, mostrar/ocultar senha e links funcionais de ajuda e privacidade. |
| Histórico completo | Imagem original no estado vazio, filtros de status e paginação com tamanho de página, contagem real, página atual e setas. |
| Profissional/admin | Título “Suas consultas”, agrupamento por data, avatar, nome do paciente, tipo de visita, primeira consulta, unidade e horário. Mantidos filtros, atualização da lista e ações administrativas de status. |
| Rodapé | Logo vertical e cinco colunas, aproximando distribuição e espaçamentos dos prints. Itens levam a telas informativas ou funcionalidades existentes. |
| Acessibilidade | Rótulos, foco visível, diálogos nativos, navegação por teclado, mensagens de erro/sucesso, imagem alternativa e controle de contraste. |

### Organização do código

- `src/Layout.jsx`: cabeçalhos, logotipos, menus, rodapé e páginas informativas.
- `src/Medical.jsx`: identidade do profissional, card de disponibilidade, paginação, histórico vazio, cancelamento compartilhado e confirmação.
- `src/main.jsx`: estado da aplicação, autenticação e integração dos fluxos com a API existente.
- `src/style.css`: estilos básicos do projeto anterior.
- `src/figma.css`: fontes locais, identidade compartilhada e home preservada.
- `src/fidelity.css`: layouts desta entrega, responsividade e ajustes de contraste.
- `scripts/browser-check.js`: jornadas e inspeções automatizadas atualizadas.

## Comparação com as referências

As imagens maiores enviadas pelo autor foram examinadas juntamente com os prints anteriores. As capturas desta implementação foram inspecionadas visualmente durante os ajustes. A comparação levou a corrigir largura da busca, quebra de título/subtítulo do cabeçalho, posição do título da página, foto e tipografia dos profissionais, alinhamento do avatar administrativo, largura da faixa de horário e distribuição dos cards.

| Referência fornecida | Evidência da implementação em docs/screenshots-v2 |
|---|---|
| Painel: image(20261105-190218).png e image(20261105-190235).png | 17-painel-paciente-com-consulta-desktop.png e 05-painel-paciente-mobile.png |
| Busca: image(20261105-190256).png e image(20261105-190307).png | 09-profissionais-desktop.png e 08-profissionais-mobile.png |
| Confirmação: image(20261105-190326).png | 10-confirmacao-desktop.png e 11-confirmacao-mobile.png |
| Login paciente: image(20261105-190357).png | 03-login-paciente-desktop.png |
| Login profissional: image(20261105-190409).png | 12-login-profissional-desktop.png |
| Área profissional: image(20261105-190705).png e image(20261105-190715).png | 13-area-profissional-desktop.png e 14-area-profissional-mobile.png |
| Menu: image(20261105-190425).png | 06-menu-mobile.png |

Não há declaração de equivalência pixel a pixel ou percentual de fidelidade. As referências são capturas recortadas, algumas com controles do modo de apresentação. Os layouts foram reconstruídos em HTML/CSS responsivo e comparados por inspeção visual, sem usar as capturas como interface.

### Adaptações deliberadas

- “Governo Federal” e autenticação gov.br foram substituídos pela identificação do projeto e pelo aviso de demonstração. A imagem gov.br é mantida como referência visual; o login continua próprio por e-mail `.test`.
- O espaço branco sobre a chamada no print do painel não virou um componente vazio sem função. Não foram copiados avisos do navegador ou controles de apresentação do Figma.
- Cards exibem nomes e endereços fictícios do banco, não os textos fixos dos prints.
- Azul dos botões de horário foi escurecido ligeiramente para manter contraste do texto branco.
- O mapa é uma imagem estática fornecida pelo autor. Sua legenda explica que os pontos não correspondem aos dados fictícios da agenda. Não há geolocalização, rota ou ligação com serviços oficiais.
- Remarcação atômica permanece fora do escopo desta versão. O botão de consulta leva aos registros; não existe botão “Remarcar” sem ação. Cancelar e agendar novamente são ações separadas.
- O papel profissional continua sendo o `admin` existente. Não foram criados permissões ou vínculos médicos sem definição acadêmica.
- Links de calendário nacional, auditorias ou serviços oficiais ausentes do escopo foram substituídos por informações da demonstração. As páginas informativas explicam essas limitações e não enviam mensagens externas.

## Testes realmente executados

Ambiente: Linux do Work, Node.js 24.22.1, MySQL Community 8.0.36 real com InnoDB e Chrome Headless Shell 131.0.6778.204 controlado pelo Playwright. Banco e contas sintéticos, isolados dos dados locais do usuário. As variáveis dos testes foram fornecidas ao processo; a mensagem “.env not found” dos logs refere-se a esse ambiente temporário, não à ausência de configuração na entrega.

| Verificação | Resultado final |
|---|---|
| Build Vite | Aprovado. Avisos da diretiva use client da biblioteca de ícones, sem erro de build. |
| API / MySQL | Nove cenários + teste pai, dez aprovações, zero falhas. |
| Regras preservadas | Cadastro fictício, sessões, autorização, concorrência de vaga, isolamento por paciente, cancelamento, histórico, status e campos adicionais continuam aprovados. |
| Jornada no navegador | Cadastro, login do paciente, login profissional, histórico vazio, menu, busca, datas, confirmação, atualização administrativa, atualização pelo paciente, cancelamento na lista e saída aprovados. |
| Atalhos do painel | Seleção direta de horário, card da próxima consulta e cancelamento direto com confirmação aprovados. |
| Campos persistidos | Encaminhamento e primeira vez = Não retornaram pela API após o registro; a suíte da API também os confere no MySQL. |
| Paginação | Registros adicionais preparados pela API; mudança de página e tamanho de página verificadas. Filtros de realizados sem resultado e cancelados conferidos. |
| Controles adicionais | Mostrar/ocultar senha, categorias do menu, fechamento por Escape, menu da conta, página de privacidade, alternância de contraste e link de pular conteúdo por Enter verificados. |
| Vinte inspeções de tela | Zero violações detectadas pelo axe; sem rolagem horizontal; imagens presentes na tela carregaram com dimensões naturais não vazias. |
| Cabeçalho | Verificação geométrica de título e subtítulo em linhas separadas nas vinte inspeções. |
| Erros de JavaScript | Nenhum erro de página na execução final. |
| Arquivos originais | Sete PNGs novos preservados byte a byte; registro SHA-256 incluído. |

As vinte inspeções abrangem larguras de 390 e 1800 px: home, logins, painel vazio/com consulta, menu, histórico vazio, busca, confirmação, área profissional, consulta confirmada/cancelada, conta, privacidade e histórico paginado. Os logs finais e o JSON de inspeções estão em `docs/evidencias/`. As capturas estão em `docs/screenshots-v2/`. A suíte de navegador cria registros fictícios; execute-a em ambiente de demonstração, não sobre dados pessoais.

Durante a preparação, o navegador em modo single-process não suportou duas sessões isoladas no mesmo processo; os testes passaram a usar dois navegadores separados. O teste também revelou o rótulo da senha misturado ao botão de mostrar e o nome acessível do atalho de agendamento; ambos foram corrigidos. A revisão visual identificou regressões no cabeçalho durante a limpeza dos estilos; foram corrigidas e a verificação geométrica foi acrescentada. Estes registros não são apresentados como aprovações; os resultados acima são da execução final.

Não foram executados testes nesta atualização em Windows, Docker Desktop, MySQL 8.4, imagem Docker ou hospedagem. O Compose permanece configurado para MySQL 8.4 e os comandos de Windows foram preservados. Zero violações axe não significa certificação WCAG, nem substitui revisão humana, testes com leitores de tela e avaliação com participantes.

## Atualizar no Windows / VS Code

1. Pare o servidor atual com Ctrl+C no terminal.
2. Extraia o novo ZIP. Copie **o conteúdo da pasta `conectasus`** para dentro de `C:\Projetos\ConectaSUS`, substituindo os arquivos correspondentes. Não exclua a pasta existente nem o seu `.env`. O ZIP não inclui `.env` nem dados do MySQL.
3. Abra o Docker Desktop e aguarde o mecanismo iniciar.
4. No terminal PowerShell do VS Code, dentro de `C:\Projetos\ConectaSUS`, execute os comandos abaixo, um por vez. Continue somente quando o anterior terminar sem erro.

```powershell
npm.cmd ci
docker compose up -d --wait mysql
npm.cmd run seed
npm.cmd run build
npm.cmd start
```

Abra http://localhost:3000 e atualize a página com Ctrl+F5. O novo build é necessário para carregar os estilos atualizados. Nenhuma migração adicional foi introduzida nesta V2; o seed continua idempotente, preserva registros e atualiza a disponibilidade fictícia. Não use `docker compose down -v`, pois removeria o volume do banco.

As contas e senhas locais continuam as que já funcionam no seu ambiente. As contas de demonstração só são criadas se ainda não existirem. O cadastro público continua criando apenas pacientes. Para repetir os testes no seu ambiente, siga as instruções do README; resultados devem ser registrados depois de executados, sem assumir que esta validação em Linux equivale a uma execução no Windows.

## Limitações e próximos passos acadêmicos

A interface agora incorpora os recursos originais que estavam pendentes na primeira entrega. Ainda não é uma reprodução literal de cada estado do Figma: há adaptações funcionais e acadêmicas descritas acima, além de possíveis diferenças finas de fonte e medidas, pois não foram extraídos metadados do arquivo Figma. Não há integração oficial, mapa interativo, edição de perfil, recuperação de senha, prontuário, agenda individual de médicos ou remarcação atômica.

Permanecem a avaliação de usabilidade com participantes, a avaliação heurística formal, a atualização do manuscrito com as decisões, a validação local em Windows/MySQL 8.4 e a hospedagem. Não foram inventados resultados desses trabalhos.

## Explicação para a banca

Esta atualização altera a apresentação e os componentes React, preservando a arquitetura e as regras já testadas. O catálogo e as consultas continuam vindo do MySQL por meio da API Express. Os recursos PNG fornecidos no Figma foram incorporados localmente para aproximar o visual. O paciente escolhe uma vaga, revisa e confirma; o administrador altera o status; o paciente acompanha e pode cancelar. A prevenção de duplicidade e a autorização continuam no servidor e no banco, não no CSS. A avaliação técnica automatizada e a avaliação de usabilidade com participantes são etapas distintas.
