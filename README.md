# ConectaSUS+

Protótipo acadêmico para o PFC II de Thiago Costa Lopes, Engenharia da Computação, Unifesspa. O sistema simula o agendamento e o acompanhamento de consultas no contexto de Marabá, PA. Use exclusivamente dados fictícios. O portal é independente do SUS e do Gov.br.

## Entrega visual V2 — recursos originais incorporados

Esta versão inclui a ilustração do painel, os dois banners, a foto da médica, o histórico vazio e o mapa fornecidos posteriormente, além das referências maiores. Cabeçalhos, menus, busca, confirmação, logins, área profissional e rodapé foram ajustados sobre o código existente. **O backend e o schema não mudaram nesta V2.**

O guia atual está em [docs/ENTREGA_VISUAL_V2.md](docs/ENTREGA_VISUAL_V2.md), com atualização no Windows, decisões, limites e resultados reais dos testes. As vinte capturas finais estão em `docs/screenshots-v2/`. O mapa é demonstrativo; login, dados e consultas continuam fictícios.

## Windows e VS Code — atualização de 05/11/2026

Continue usando sua pasta `C:\Projetos\ConectaSUS`. Pare o servidor com Ctrl+C, preserve o seu `.env` e o volume MySQL existente. Substitua os arquivos de código pelos desta entrega (a pasta raiz do ZIP é `conectasus`). Não execute `docker compose down -v`: isso apagaria o volume do banco.

No PowerShell do VS Code, dentro da pasta com `package.json` e `compose.yaml`:

```powershell
# Somente se ainda não existir .env:
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd ci
docker compose up -d --wait mysql
npm.cmd run seed
npm.cmd run build
npm.cmd start
```

Acesse http://localhost:3000. O comando `seed` deve ser executado nesta atualização: ele acrescenta os campos novos sem excluir agendamentos ou alterar senhas existentes. Para uma preparação automatizada, o arquivo `scripts/preparar-windows.ps1` executa as mesmas etapas até o build, respeitando o `.env` existente. Os comandos foram preparados para PowerShell; a validação desta entrega ocorreu em Linux, conforme `docs/ENTREGA_VISUAL_V2.md`.

Testes locais (em ambiente de demonstração):

```powershell
npm.cmd test
npx.cmd playwright install chromium
# Com npm.cmd start ativo em outro terminal:
npm.cmd run test:browser
```

`TEST_DATABASE_URL` precisa apontar a uma conta de teste com permissão para criar bancos temporários; a suíte cria e remove um banco isolado. O teste de navegador cadastra um paciente fictício e deixa consultas demonstrativas no banco configurado. Capturas e verificações automáticas são gravadas em `docs/screenshots/`.

Veja o relatório atual em `docs/ENTREGA_VISUAL_V2.md`. O diagnóstico da primeira atualização foi preservado em `docs/ATUALIZACAO_FIGMA.md`. O histórico da entrega anterior foi preservado em `docs/PLANO.md` e `docs/VALIDACAO.md` e não representa validação das telas novas.

## Rodar no Mac com Docker Desktop

Pré-requisitos: Node.js 24 (ou 22.13+), npm e Docker Desktop com Compose. No Terminal, entre na pasta descompactada que contém este README:

```bash
cp .env.example .env
npm ci
docker compose up -d --wait mysql
npm run seed
npm run build
npm start
```

Abra [http://localhost:3000](http://localhost:3000). As contas iniciais para o ambiente local são:

| Perfil | E-mail | Senha |
|---|---|---|
| Paciente | paciente@conecta.test | DemoPaciente!2026 |
| Administrador | admin@conecta.test | DemoAdmin!2026 |

As senhas acima são exemplos locais. O cadastro público cria somente pacientes. O administrador é provisionado pelo comando `seed`. Reexecutar `npm run seed` gera vagas para os próximos 45 dias, preserva registros e mantém as senhas de contas já existentes. Para usar MySQL já instalado, crie um banco vazio com `utf8mb4` e aponte `DATABASE_URL` para ele. Se a porta 3306 já estiver em uso, ajuste o lado esquerdo do mapeamento em `compose.yaml` e as duas URLs em `.env`.

## Como o sistema funciona

| Camada | Arquivos | Responsabilidade |
|---|---|---|
| React + Vite | `src/`, `index.html` | Interface responsiva, formulários, seleção e apresentação de estados |
| Node.js + Express | `server/` | API REST, sessões, papéis, autorização, validação e regras |
| MySQL | `db/schema.sql`, `db/seed.js` | Catálogo, vagas, consultas, histórico e sessões persistentes |

O React e a API são servidos pela mesma origem em produção. O navegador usa um cookie HttpOnly com validade de oito horas e SameSite=Strict. O banco armazena o hash do token e da senha. As senhas usam scrypt com sal aleatório. O cadastro aceita e-mails do domínio reservado `.test`, sem CPF, telefone ou prontuário. Use uma senha própria de demonstração. O servidor valida papel e titularidade a cada ação aplicável.

O paciente escolhe especialidade, unidade, data e hora, revisa os dados e registra a consulta como **Agendada**. A confirmação do formulário cria o registro. **Confirmada** é o status posterior atribuído pelo administrador. A coluna gerada e única `occupied_slot` impede que duas consultas ocupem a mesma vaga. O cancelamento mantém a consulta e seu histórico e torna a vaga disponível se ainda for futura. O paciente pode cancelar consultas próprias agendadas ou confirmadas antes do horário marcado. A gravação do status e do histórico acontece na mesma transação.

| Status atual | Próximos status administrativos |
|---|---|
| Agendada | Confirmada ou Cancelada |
| Confirmada | Em andamento ou Cancelada |
| Em andamento | Concluída |
| Concluída, Cancelada | Estado final |

As transições administrativas são manuais para permitir a simulação durante a banca. As datas ficam em UTC no banco e são exibidas no fuso de Marabá (America/Belem).

### API resumida

| Método e rota | Acesso |
|---|---|
| GET /api/health | Saúde do serviço e acesso ao banco |
| POST /api/register, POST /api/login | Cadastro fictício e autenticação |
| GET /api/session, POST /api/logout | Usuário autenticado |
| GET /api/catalog | Paciente, vagas futuras livres |
| GET /api/appointments, POST /api/appointments | Paciente, listagem própria ou reserva por `slotId` |
| PATCH /api/appointments/:id/cancel | Paciente titular |
| GET /api/admin/appointments, PATCH /api/admin/appointments/:id/status | Administrador |

## Testar

```bash
npm test
npx playwright install chromium
npm run test:browser
```

`npm test` usa `TEST_DATABASE_URL` e cria e remove somente um esquema aleatório com prefixo `conecta_test_`. A conta de teste precisa das permissões para essa operação. `npm run test:browser` usa a aplicação em execução e o administrador configurado no ambiente. Execute em um banco de demonstração descartável, pois o teste cria uma conta fictícia e deixa uma consulta cancelada. A URL padrão é localhost:3000, configurável por `BROWSER_TEST_URL`. Consulte [resultados e roteiro](docs/VALIDACAO.md).

O roteiro da banca, a matriz de requisitos e as evidências técnicas estão na pasta `docs/`.

## Preparar o deploy no Railway

1. Versione a pasta deste projeto em um repositório privado. O `.gitignore` exclui o `.env` com senhas. Use o diretório do `Dockerfile` como raiz do serviço.
2. No Railway, adicione o serviço MySQL e o serviço web do repositório. O serviço web usa o Dockerfile fornecido e o `PORT` da plataforma.
3. Configure `DATABASE_URL` usando a referência à URL privada do serviço MySQL (por exemplo, `${{MySQL.MYSQL_URL}}` se o serviço se chamar MySQL). Defina `COOKIE_SECURE=true` para HTTPS e ajuste `TRUST_PROXY_HOPS` à topologia do proxy. Configure `ADMIN_EMAIL` fictício e `ADMIN_PASSWORD` próprio. `DEMO_PATIENT_PASSWORD` é opcional.
4. Faça o primeiro deploy sem health check configurado. Pelo terminal do serviço implantado, execute `npm run seed`. Depois configure `/api/health` como health check, gere o domínio HTTPS e teste cadastro, login, agendamento e mudança de status em duas janelas.
5. Perto da banca, confirme que a agenda inclui datas futuras. Execute `npm run seed` novamente se precisar estender a janela.

Documentação do provedor: [MySQL](https://docs.railway.com/databases/mysql), [Dockerfile](https://docs.railway.com/builds/dockerfiles) e [health check](https://docs.railway.com/deployments/healthchecks).

- [Diagnóstico, plano e matriz de requisitos](docs/PLANO.md)
- [Resultados dos testes e roteiro para a banca](docs/VALIDACAO.md)
