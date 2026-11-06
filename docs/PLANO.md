# Diagnóstico e plano do ConectaSUS+

A apresentação do PFC I estabelece o problema, o recorte de Marabá e as cinco etapas da Design Science Research. O manuscrito PFC2_Thiago.pdf (p. 23–36) especifica o protótipo web e os Quadros 3–12. O ZIP de 03/11 detalha casos de uso, arquitetura e fluxo de agendamento. A análise considerou os arquivos DOT e o documento de requisitos do ZIP.

| Material | Aproveitamento | Divergência ou pendência |
|---|---|---|
| PFC I | Problema de pesquisa, DCU, usabilidade e recorte acadêmico | Apresentação resume objetivos e metodologia. O manuscrito do PFC II especifica a implementação. |
| PFC II e casos de uso | RF01–RF10, papéis paciente e administrador, cinco estados | Alterar status aparece nos casos de uso e no fluxo administrativo, mas falta no Quadro 3. Implementado como RF11 a pedido do autor. Validar a atualização no manuscrito com a orientadora. |
| Arquitetura e fluxo DOT | React → Express → MySQL e revisão antes de registrar a consulta | Estados, transições, disputa de vaga e regra de cancelamento precisavam de definição operacional. |
| Streamlit/SQLite | Jornada de cadastro, agendamento, listagem e visão profissional relatada anteriormente | Código-fonte e banco antigos não foram localizados entre os materiais acessíveis. Não houve inspeção ou migração de código/dados. |
| Figma | Referência visual da jornada | Miniatura oficial do arquivo mostrou a home, acesso, painel, listagem, seleção e detalhe. O modo interativo ficou no carregamento. A réplica usa composição e paleta aproximadas. |
| Avaliação DSR | Heurísticas de Nielsen e protocolo de tarefas com participantes | Recrutamento, consentimento, coleta e análise com usuários permanecem como trabalho acadêmico presencial ou remoto. |

## Sequência de implementação

1. Consolidar escopo e regras, preservar RF01–RF10 e explicitar RF11.
2. Montar MySQL, agenda fictícia, autenticação e autorização por papel.
3. Implementar a jornada React, incluindo revisão, confirmação, histórico e cancelamento.
4. Montar o painel administrativo e refletir mudanças no acompanhamento do paciente.
5. Verificar API, MySQL, concorrência e navegação. Registrar evidências e limites.
6. Preparar imagem Docker, ambiente local, deploy e roteiro de banca.

## O que mudou em relação ao Figma

A referência visual mostrou cabeçalho branco, azul-escuro e azul-claro, destaque de agendamento na home, seção “Como funciona?”, faixa azul de benefícios, acesso em duas colunas e painel com áreas de consulta e informação. O React reproduz essa organização em versões responsivas. A ilustração vetorial do portal foi desenhada para o projeto. A miniatura inclui Gov.br, cartões de profissionais e mapa. O protótipo usa login fictício próprio, especialidade e unidades simuladas, conforme a arquitetura e o escopo do PFC II. A página de administração foi desenhada para o RF11. Conferir fontes, espaçamentos, ativos e telas individuais quando houver exportação dos quadros ou acesso ao arquivo completo.

## Matriz de implementação

| Requisitos | Implementação | Evidência |
|---|---|---|
| RF01–RF02 | Cadastro .test e login por senha | API e navegador |
| RF03–RF05 | Catálogo filtrado por vagas futuras, etapas de especialidade, unidade, data e hora | API e navegador |
| RF06 | Revisão explícita e confirmação atômica | API e navegador |
| RF07–RF09 | Listagem por conta, status atual, atualização sob demanda e cancelamento | API e navegador |
| RF10–RF11 | Painel restrito, filtro e transições permitidas | API e navegador |
| RNF01, RUA01–RUA07 | Layout responsivo, formulários com rótulos, foco visível, mensagens e confirmação antes de gravar | Verificações técnicas e revisão com participantes prevista |
| RNF02 | Sem meta quantitativa no TCC | Latência de rede em hospedagem pendente de medição |
| RNF03–RNF04, RNF06 | MySQL, sessões e autorização no servidor, React separado da API e do SQL | API e inspeção do código |
| RNF05 | Código preparado para Git com lockfile e exclusão de segredos | Publicação no GitHub pendente |
| RUA08 | Práticas de acessibilidade e verificações automatizadas | Inspeção humana e avaliação completa WCAG 2.2 AA pendentes |
