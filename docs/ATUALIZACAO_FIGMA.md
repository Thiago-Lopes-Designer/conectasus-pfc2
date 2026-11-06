> Registro histórico da primeira atualização. Para os recursos incorporados e resultados atuais, consulte **ENTREGA_VISUAL_V2.md**. As imagens antes ausentes foram fornecidas posteriormente.

# Atualização visual e funcional — 05/11/2026

## Diagnóstico e materiais efetivamente analisados

O projeto React/Express/MySQL anterior estava disponível em `conectasus/`. Ele foi alterado no próprio diretório; não houve reconstrução do backend nem substituição por dados estáticos. Foram lidos o frontend, o schema, o seed, as rotas e os testes existentes, os diagramas DOT e o documento de requisitos. A apresentação PFC I disponível foi extraída para conferência do tema e contexto. O manuscrito integral do PFC II e o código Streamlit não estavam disponíveis nesta atualização; menções a eles em PLANO.md são registros da entrega anterior, não novas verificações.

Os 21 prints organizados foram inventariados e inspecionados em uma folha de contato. A home foi examinada em tamanho integral; as capturas da implementação foram inspecionadas visualmente. As referências são prints recortados e capturas de componentes com escalas diferentes, não frames completos com medidas/fontes exportadas. Portanto não há percentual demonstrado de fidelidade nem comparação automática de pixels. O alvo foi recuperar composição, imagens originais, azul, tipografia próxima, cards e navegação. Há diferenças listadas abaixo.

O código anterior já resolvia RF01–RF11: cadastro, login, catálogo, confirmação, histórico, cancelamento e atualização administrativa de status. A principal divergência era visual, com ilustração própria na home, logo redesenhado, cabeçalho simplificado e ausência dos recursos exportados. Os papéis existentes eram `patient` e `admin`, sem vínculo de usuário com profissional.

## Etapas executadas

A. Auditoria do código e dos materiais locais, preservando regras e autenticação.
B. Extração e incorporação de todos os nove PNGs exportados em `public/figma/`.
C. Componentes compartilhados Header, Footer, Logo e Asset em `src/Layout.jsx`; botões, avisos, detalhes e cards existentes aproveitados.
D. Home com fotografia original, etapas conectadas e benefícios.
E. Login do paciente/profissional, menu, painel, busca, cards de profissionais com horários, revisão, histórico e gestão.
F. Campos opcionais retrocompatíveis na API e migração aditiva no seed.
G. Build, MySQL real, API, navegador e verificações automáticas de acessibilidade e largura, com evidências.

## Mapeamento dos recursos

| Arquivo original em public/figma | Uso |
|---|---|
| bg-1 1.png | Fotografia original do banner da home |
| logo-conecta 1.png | Identidade do cabeçalho, menu e autenticação |
| header.png | Logotipo vertical no rodapé |
| conta_govbr_v2 1.png | Lateral dos logins; aviso explícito de autenticação própria |
| icon-1.png | Ícone original da busca no cabeçalho |
| ui-image.png | Variante adicional do logo, preservada, sem uso obrigatório |
| button.png | Ícone adicional exportado, preservado |
| icon.png | Ícone adicional exportado, preservado |
| icon-2.png | Ícone adicional exportado, preservado |

Os bytes dos PNGs foram copiados, sem redesenho ou recorte de prints. A fonte Poppins foi incorporada localmente (400, 500, 600 e 700) para aproximar o aspecto dos prints; a família não foi confirmada por metadados do Figma. Fonte e licença OFL estão em `public/fonts/`. A aplicação não depende de um serviço externo para carregar fontes. Ícones sem correspondência exportada continuam usando lucide-react.

## Funcionalidades nesta entrega

- Cabeçalho, busca por especialidade, menu lateral com diálogo nativo e fechamento por Escape, navegação e rodapé responsivos.
- Home com fotografia original, chamada para agendar, três etapas conectadas e cards Agilidade, Comodidade e Segurança.
- Telas de acesso do paciente e profissional com autenticação própria e indicação acadêmica.
- Cadastro e sessões anteriores preservados, com proteção por papel na API.
- Painel do paciente consulta agendamentos reais da API e apresenta a próxima consulta e acesso ao histórico.
- Pesquisa por especialidade (inclusive a partir do painel/cabeçalho) e cidade Marabá. O catálogo de especialidades, unidades, profissionais fictícios, vagas e datas vem do MySQL.
- Cards de profissionais permitem escolher um horário diretamente ou abrir mais datas/horários.
- Revisão com tipo de visita (primeira consulta, retorno, encaminhamento) e primeira vez com profissional.
- Consultas futuras, realizadas e canceladas no histórico, filtradas pelos estados existentes; mensagem específica quando não há registros.
- Paginação de seis registros nas listas e organização administrativa por data, preservando as ações de status.
- Cancelamento com confirmação, preservação do registro e liberação da vaga futura.

## Decisões sobre autenticação e papéis

E-mail `.test` foi mantido: trocar por CPF exigiria alterar validação, índice único, cadastro, fixtures e testes sem benefício para o recorte acadêmico. CPF real não é coletado. A imagem gov.br é apenas parte da referência visual e não habilita login oficial.

“Acesso do profissional” é uma entrada visual para o papel `admin` já existente. Uma conta paciente usada nessa entrada é desconectada e recebe orientação para usar o acesso correto. O cadastro público continua criando somente pacientes. As rotas administrativas exigem `admin`, independentemente do que apareça no frontend.

Os requisitos locais agrupam administrador/profissional; não descrevem prontuário, agenda individual por médico ou regras de atribuição de pacientes. Não foi criado um terceiro papel com permissões presumidas. Os nomes de profissionais são metadados fictícios do catálogo por especialidade, não contas médicas, cadastro de CRM ou gestão de pessoal. A disponibilidade e o bloqueio concorrente continuam definidos por especialidade, unidade e horário, conforme o modelo anterior. Uma agenda de profissionais individual, com conflito entre unidades, precisaria de um modelo próprio.

## Alterações e atualização do MySQL

`npm run seed` executa `CREATE TABLE IF NOT EXISTS`, inspeciona as colunas existentes e aplica apenas as adições faltantes:

| Tabela / coluna | Tipo e valor inicial |
|---|---|
| appointments.visit_type | ENUM first, return, referral; padrão first |
| appointments.first_visit | BOOLEAN; padrão TRUE |
| specialties.professional_name | VARCHAR(100); nome fictício preparado pelo seed |

Consultas antigas recebem valores de demonstração padrão para campos que antes não existiam; isso não representa informação clínica obtida no passado. Não há exclusão de consultas, usuários ou histórico. Contas existentes mantêm suas senhas. Os nomes demonstrativos dos profissionais são reaplicados pelo seed.

POST /api/appointments continua aceitando o contrato anterior `{slotId}` e aceita os novos campos opcionais `visitType` e `firstVisit`, com validação de enumeração e booleano. GET de consultas devolve os campos persistidos. O índice de vaga ocupada, transações, histórico de status, sessões HttpOnly e autorização por titularidade foram preservados.

Rode o seed antes de iniciar o servidor atualizado. O código novo consulta as colunas adicionadas. A migração foi testada sobre a estrutura anterior e a reexecução do seed foi verificada com usuários e consulta gravada. Recomenda-se manter uma exportação do banco local antes de qualquer atualização de schema.

## Resultados reais desta atualização

Ambiente: Linux do executor Work; Node.js 24.22.1; MySQL Community 8.0.36 com InnoDB real por TCP; Chrome Headless Shell 131.0.6778.204 controlado pelo Playwright. O Compose permanece com MySQL 8.4. Não foram executados Windows, Docker Desktop, build da imagem Docker, MySQL 8.4 nem hospedagem nesta rodada. O MySQL de teste foi iniciado com socket Unix desativado, em ambiente temporário, devido às restrições do executor. Isso não altera a configuração entregue para o Windows.

| Verificação final | Resultado |
|---|---|
| npm run build | Aprovado, Vite 8; avisos de diretiva use client da dependência de ícones, sem erro de build |
| npm test | Nove cenários + teste pai: dez aprovações, zero falhas |
| Migração | Schema anterior atualizado; seed repetido preserva usuários e campos de consulta gravada |
| Concorrência | Uma reserva aceita e outra rejeitada para a mesma vaga |
| Controle de acesso | Anônimo bloqueado, paciente sem acesso administrativo, consultas isoladas por titular |
| Novos campos | Tipo inválido rejeitado; encaminhamento e firstVisit=false conferidos diretamente no MySQL |
| Fluxo Playwright | Cadastro, login, histórico vazio, menu, seleção, revisão, confirmação, status administrativo, atualização pelo paciente, cancelamento e saída aprovados |
| Acessibilidade automática | Onze inspeções com zero violações axe detectadas, sem rolagem horizontal |
| JavaScript no navegador | Nenhum erro de página durante o fluxo final |

As onze inspeções abrangem home a 390 e 1440 px, login paciente, painel paciente, menu paciente, histórico vazio, seleção, revisão, login profissional, administração e cancelamento. Capturas reais em `docs/screenshots/`. Os logs finais estão em `docs/evidencias/`. As imagens do fluxo usam exclusivamente contas e consultas fictícias.

Houve falhas de preparação no executor: navegador padrão não pôde iniciar por exigir socket Unix, a primeira conexão MySQL foi recusada por isolamento de processos, e um novo teste reutilizava uma sessão que havia sido encerrada. O ambiente foi ajustado para executar banco, servidor e navegador no mesmo processo supervisor, foi usado Headless Shell, e o teste passou a autenticar novamente antes de conferir os novos campos. A execução final passou. Essas falhas não foram omitidas nem convertidas em aprovações.

## Comparação visual e limitações restantes

A home recupera a foto original, chamada em azul com variação de peso, etapas conectadas, benefícios e logo vertical no rodapé. Os logins recuperam a composição lateral com imagem original e card de acesso. Cards de profissionais e horários, azul-claro das áreas internas e rodapés se aproximam das referências. As capturas foram revisadas visualmente e motivaram ajustes de fonte, título, card de login, horários e agrupamento por data.

Ainda não é uma réplica quadro a quadro. Faltam nos recursos enviados a ilustração do painel, as fotos dos profissionais, a imagem do estado vazio e os banners informativos do Ministério da Saúde. A ilustração própria da implementação anterior foi mantida apenas no painel, e fotos ausentes usam avatar de ícone, sem inventar retratos. Os avisos informativos são acadêmicos, sem reproduzir campanhas oficiais não fornecidas. O mapa não foi implementado: foi substituído por uma explicação da localização e do caráter fictício das unidades, pois endereços simulados não devem aparentar pontos reais.

Os prints não informam dimensões dos frames originais nem todos os estados responsivos. Tipografia, proporções e espaços ainda podem diferir. O agendamento mantém suas etapas explícitas para preservar prevenção de erros. O rodapé não copia categorias de serviços oficiais ausentes do escopo. Menus contêm somente destinos funcionais; não há links falsos para serviços gov.br.

Remarcação direta não foi implementada por ser funcionalidade adicional ao escopo original. O usuário pode cancelar e criar outra consulta, em duas ações independentes; não há promessa de troca atômica de vaga. Recuperação de senha é explicada como ausente, sem link que simule envio de e-mail. A lista de cidades contém apenas Marabá, conforme recorte do projeto; não é uma busca geográfica nacional.

Faltam validação no Windows do usuário, validação em MySQL 8.4 e Docker, hospedagem, avaliação heurística formal e testes de usabilidade com participantes. Zero violações no axe não equivale a conformidade integral WCAG. RF11 e os campos adicionais devem ser refletidos no texto do PFC II com a orientadora. Nenhuma coleta com participantes foi simulada.

## Resumo para a banca

O React apresenta a interface e obtém registros da API Express. O servidor valida sessão, permissões e dados; o MySQL guarda contas fictícias, vagas, consultas e histórico. A proteção de concorrência usa transação e restrição única sobre a vaga ocupada. O cancelamento modifica o estado e preserva o registro. A mudança administrativa aparece ao paciente após atualizar a lista. A reformulação visual reutilizou os PNGs disponíveis, mantendo as regras e acrescentando campos de confirmação com migração aditiva. A validação técnica é automatizada; a avaliação com usuários constitui outra etapa e permanece pendente.
