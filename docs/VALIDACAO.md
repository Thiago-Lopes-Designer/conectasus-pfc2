# Validação técnica e demonstração

## Demonstração na banca de 30/11/2026

1. Abra o portal em uma janela comum e o painel administrativo em uma janela privada. Use a conta de paciente de demonstração ou cadastre um nome e um e-mail fictícios.
2. No paciente, clique em **Novo agendamento**. Escolha Clínica Geral, uma unidade e um horário. Mostre a revisão antes de confirmar e a consulta com status **Agendada**.
3. No administrador, localize o mesmo número de consulta e salve **Confirmada**. No paciente, use **Atualizar lista** para mostrar a mudança.
4. Cancele a consulta pelo paciente. Mostre o diálogo de confirmação e o registro **Cancelada**. Volte ao agendamento para demonstrar que a vaga futura reapareceu.
5. Se houver tempo, use outra consulta para demonstrar a sequência **Confirmada → Em andamento → Concluída**. Explique a validação de papéis na API e a restrição única que protege a vaga no MySQL.

## Avaliação de usabilidade prevista no TCC

O teste técnico verifica o funcionamento da aplicação. O PFC II também prevê avaliação heurística por avaliadores e testes com participantes. Antes da coleta, valide recrutamento, procedimento e consentimento com a orientadora. Use tarefas fictícias independentes, como cadastrar-se, agendar, localizar a consulta, identificar o status e cancelar.

| Registro por tarefa | Valores a preencher durante a sessão |
|---|---|
| Participante e tarefa | Código anônimo e identificador da tarefa |
| Sucesso | Concluiu, concluiu com ajuda, não concluiu |
| Tempo | Segundos entre início e término |
| Erros e ajuda | Quantidade, etapa e natureza |
| Observações | Dificuldades e comentários sem dados pessoais |
| Pós-teste | Escala Likert 1–5 para clareza, facilidade, confiança e utilidade |

Para a avaliação heurística, registre tela, heurística de Nielsen, problema, gravidade e proposta de ajuste. Após a coleta, descreva taxa de sucesso por tarefa, tempos, erros, ajuda e distribuição das respostas. Use apenas dados realmente obtidos.

## Resultados registrados em 04/11/2026

Ambiente local de teste com Node.js 24.22.1, MySQL 8.0.46 e Chromium 153.0.8010.0. Banco isolado com dados sintéticos.

| Verificação executada | Resultado observado |
|---|---|
| `npm run build` | Concluído com Vite. O empacotador emitiu avisos sobre a diretiva `use client` de uma dependência de ícones. |
| `GET /api/health` no servidor da aplicação | HTTP 200, corpo `{"status":"ok"}` |
| `npm test` | 7 cenários de API aprovados. O Node contabilizou 8 aprovações ao incluir o teste pai. Nenhuma falha na execução final. |
| Reservas simultâneas do mesmo horário | Uma requisição HTTP 201 e uma HTTP 409. A vaga sumiu do catálogo após a reserva e retornou após cancelamento. |
| Regras de acesso e status | Bloqueio de acesso anônimo, separação de perfis, isolamento por paciente, rejeição de transição indevida, histórico sem duplicar cancelamentos repetidos e revogação de sessão no logout. |
| `npm run test:browser` | Fluxo completo aprovado em Chromium com sessões isoladas: cadastro, login, agendamento, confirmação pelo administrador, atualização pelo paciente, diálogo de cancelamento e saída. Sem erros JavaScript de página na execução final. |
| axe e responsividade | Zero violações detectadas e sem rolagem horizontal na página inicial, revisão e consultas após cancelamento a 390 px, e no painel administrativo a 1280 px. |

A primeira execução com MySQL identificou que a coluna do hash de senha comportava 160 caracteres, um a menos que o formato usado. A coluna passou a aceitar 180 e a suíte foi reexecutada. A evidência de API confirma regras e persistência durante o cenário e a de navegador confirma o fluxo técnico. Os tempos do executor representam a duração da suíte local. Ainda faltam a coleta com participantes, a inspeção heurística formal, a medição de desempenho em hospedagem e a revisão completa de acessibilidade. Os arquivos Docker e as instruções foram preparados. A imagem Docker e o deploy no Railway não foram executados.
