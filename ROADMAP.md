# Roadmap — TreadmillPro

## 1. Visão geral

O TreadmillPro é uma aplicação web progressiva (PWA) destinada ao planejamento, à execução e ao acompanhamento de treinamentos em esteiras.

Este roadmap estabelece o planejamento de evolução funcional, técnica e arquitetural do projeto.

Além de ampliar as funcionalidades da aplicação, o projeto possui finalidade educacional e profissional, permitindo a aplicação prática de conhecimentos de desenvolvimento Full Stack, qualidade de software, Análise de Dados e Engenharia de Dados.

## 2. Informações do projeto

| Informação | Valor |
|---|---|
| Projeto | TreadmillPro |
| Versão estável inicial | v1.0.0 |
| Lançamento inicial | 03/12/2026 |
| Licença | MIT |
| Autor | Leandro José da Silva |
| Próxima versão planejada | v1.0.1 |
| Última revisão do roadmap | 03/12/2026 |

- [Aplicação oficial](https://leandrojs82.github.io/TreadmillPro/)
- [Repositório GitHub](https://github.com/leandrojs82/TreadmillPro)
- [Release v1.0.0](https://github.com/leandrojs82/TreadmillPro/releases/tag/v1.0.0)

## 3. Planejamento de versões

| Versão | Tema | Prioridade | Situação |
|---|---|---|---|
| v1.0.0 | Primeira versão estável | — | Concluída |
| v1.0.1 | Manutenção técnica | P0 | Planejada |
| v1.1.0 | Gerenciamento de dados | P1 | Planejada |
| v1.2.0 | Dashboard e Análise de Dados | P1 | Planejada |
| v1.3.0 | Qualidade e compatibilidade | P1 | Planejada |
| v1.4.0 | Planejamento de treinamentos | P2 | Planejada |
| v2.0.0 | Arquitetura Full Stack | P2 | Planejada |
| v2.1.0 | Engenharia de Dados | P2 | Planejada |

### Classificação de prioridades

- P0 — Prioridade imediata.
- P1 — Alta prioridade.
- P2 — Evolução futura.

As versões e prioridades poderão ser revisadas conforme a complexidade, as necessidades dos usuários e os resultados das homologações.

## 4. v1.0.0 — Primeira versão estável

**Situação:** concluída e homologada.

### Funcionalidades entregues

- [x] Criação e gerenciamento de treinos.
- [x] Configuração de múltiplas fases.
- [x] Cronômetro de treinamento.
- [x] Transições automáticas.
- [x] Alertas sonoros.
- [x] Cálculo estimado de distância.
- [x] Histórico de treinamentos.
- [x] Persistência local.
- [x] Instalação como PWA.
- [x] Funcionamento offline.
- [x] Modos retrato e paisagem.
- [x] Integração e entrega contínua.
- [x] Publicação no GitHub Pages.
- [x] Documentação técnica.
- [x] Licenciamento MIT.
- [x] Publicação da GitHub Release.

### Indicadores de referência

| Indicador | Resultado |
|---|---:|
| Lighthouse — Performance | 100 |
| Lighthouse — Acessibilidade | 100 |
| Lighthouse — Boas práticas | 100 |
| Lighthouse — SEO | 100 |
| Testes automatizados | 7/7 |
| Vulnerabilidades identificadas na auditoria de lançamento | 0 |
| Homologação final da release | 34/34 |

Os resultados representam as verificações realizadas durante o lançamento da versão v1.0.0.

## 5. v1.0.1 — Manutenção técnica

**Objetivo:** preservar a estabilidade e reduzir a dívida técnica.

### Backlog

- [ ] Avaliar os avisos de descontinuação das GitHub Actions.
- [ ] Verificar versões compatíveis das Actions utilizadas.
- [ ] Atualizar o pipeline de CI/CD quando necessário.
- [ ] Revisar as dependências do projeto.
- [ ] Avaliar a declaração explícita do Vite nas dependências de desenvolvimento.
- [ ] Revisar a estratégia de versionamento do cache.
- [ ] Corrigir eventuais defeitos identificados.
- [ ] Executar testes de regressão.
- [ ] Atualizar a documentação e o CHANGELOG.
- [ ] Publicar a versão de manutenção.

### Critérios de aceitação

- Pipeline de CI/CD aprovado.
- Testes automatizados existentes aprovados.
- Build de produção aprovado.
- Auditoria de dependências sem vulnerabilidades conhecidas não tratadas.
- Instalação e funcionamento offline preservados.
- Histórico de treinamentos preservado.
- Nenhuma regressão funcional identificada.

### Competências desenvolvidas

Manutenção de software, CI/CD, gerenciamento de dependências, segurança e versionamento semântico.

## 6. v1.1.0 — Gerenciamento de dados

**Objetivo:** reduzir o risco de perda dos dados locais e facilitar sua portabilidade.

### Backlog

- [ ] Definir um formato versionado para exportação.
- [ ] Exportar treinos em JSON.
- [ ] Exportar histórico em CSV.
- [ ] Importar treinos.
- [ ] Validar a estrutura dos arquivos importados.
- [ ] Identificar registros duplicados.
- [ ] Definir estratégias de mesclagem e substituição.
- [ ] Implementar backup completo.
- [ ] Implementar recuperação de dados.
- [ ] Adicionar testes automatizados.
- [ ] Atualizar a documentação.

### Critérios de aceitação

- Arquivos exportados possuem estrutura válida.
- Dados exportados podem ser recuperados.
- Arquivos inválidos são rejeitados sem alterar os dados existentes.
- Registros duplicados recebem tratamento adequado.
- Operações destrutivas exigem confirmação.
- Funcionamento offline preservado.

### Competências desenvolvidas

JSON, CSV, serialização, validação de dados, persistência e portabilidade.

## 7. v1.2.0 — Dashboard e Análise de Dados

**Objetivo:** transformar o histórico de treinamentos em informações úteis.

### Backlog

- [ ] Definir indicadores de desempenho.
- [ ] Calcular distância acumulada.
- [ ] Calcular tempo total de treinamento.
- [ ] Calcular velocidade média ponderada pelo tempo.
- [ ] Implementar filtros por período.
- [ ] Criar gráficos de evolução.
- [ ] Criar comparações semanais e mensais.
- [ ] Implementar estados sem dados.
- [ ] Validar os cálculos com dados conhecidos.
- [ ] Adicionar testes automatizados.

### Critérios de aceitação

- Indicadores correspondem aos registros de origem.
- Filtros atualizam corretamente os resultados.
- Gráficos são responsivos e acessíveis.
- Dados ausentes são tratados adequadamente.
- Métricas estimadas são identificadas como estimativas.

### Competências desenvolvidas

Estatística descritiva, análise exploratória, indicadores, visualização e qualidade dos dados.

## 8. v1.3.0 — Qualidade e compatibilidade

**Objetivo:** ampliar a confiabilidade e a compatibilidade da aplicação.

### Backlog

- [ ] Configurar a medição de cobertura de testes.
- [ ] Identificar funcionalidades críticas sem cobertura.
- [ ] Ampliar os testes unitários.
- [ ] Ampliar os testes de integração.
- [ ] Avaliar e configurar o Playwright.
- [ ] Implementar testes E2E.
- [ ] Automatizar cenários de funcionamento offline.
- [ ] Revisar a acessibilidade.
- [ ] Homologar a aplicação em dispositivos iOS.
- [ ] Atualizar a documentação de testes.

### Critérios de aceitação

- Cobertura de testes mensurada e documentada.
- Fluxos críticos protegidos por testes automatizados.
- Pipeline de integração contínua aprovado.
- Compatibilidade documentada por dispositivo e navegador.
- Limitações identificadas registradas.

### Competências desenvolvidas

Qualidade de software, cobertura de código, testes E2E, automação e acessibilidade.

## 9. v1.4.0 — Planejamento de treinamentos

**Objetivo:** ampliar os recursos de organização pessoal.

### Backlog

- [ ] Criar calendário de treinamentos.
- [ ] Definir metas semanais e mensais.
- [ ] Criar modelos reutilizáveis de treinos.
- [ ] Implementar filtros avançados de histórico.
- [ ] Acompanhar o cumprimento das metas.
- [ ] Integrar os indicadores ao dashboard.
- [ ] Adicionar testes automatizados.

### Critérios de aceitação

- Treinamentos podem ser planejados e consultados.
- Metas podem ser criadas e acompanhadas.
- Modelos de treino podem ser reutilizados.
- Dados existentes são preservados.
- Funcionalidades permanecem disponíveis offline quando aplicável.

### Competências desenvolvidas

Modelagem de domínio, regras de negócio, manipulação de datas e experiência do usuário.

## 10. v2.0.0 — Arquitetura Full Stack

**Objetivo:** evoluir a aplicação para uma arquitetura com frontend, backend e banco de dados.

### Tecnologias propostas

- React e TypeScript.
- Java.
- Spring Boot.
- Spring Security.
- Spring Data JPA.
- PostgreSQL.
- API REST.
- Flyway.
- Docker.
- GitHub Actions.

### Backlog

- [ ] Definir a arquitetura da solução.
- [ ] Modelar o banco de dados.
- [ ] Criar o projeto Spring Boot.
- [ ] Configurar o PostgreSQL.
- [ ] Implementar migrações de banco de dados.
- [ ] Implementar a API REST.
- [ ] Implementar autenticação e autorização.
- [ ] Garantir o isolamento dos dados dos usuários.
- [ ] Integrar o frontend à API.
- [ ] Implementar a migração dos dados locais.
- [ ] Definir estratégias de sincronização.
- [ ] Tratar conflitos entre dados locais e remotos.
- [ ] Preservar o funcionamento offline.
- [ ] Implementar testes de integração.
- [ ] Configurar ambientes com Docker.
- [ ] Definir infraestrutura e estratégia de publicação.

### Critérios de aceitação

- API documentada e testada.
- Dados persistidos no PostgreSQL.
- Autenticação e autorização funcionando.
- Isolamento dos dados entre usuários validado.
- Sincronização testada.
- Migração dos dados anteriores validada.
- Estratégias de backup e recuperação documentadas.
- Segurança e privacidade avaliadas.

### Competências desenvolvidas

Java Spring Boot, PostgreSQL, APIs REST, segurança, modelagem relacional, Docker e arquitetura Full Stack.

## 11. v2.1.0 — Engenharia de Dados

**Objetivo:** criar uma estrutura analítica baseada nos dados gerados pela aplicação.

### Backlog

- [ ] Identificar as fontes de dados.
- [ ] Definir requisitos analíticos.
- [ ] Implementar processos de extração.
- [ ] Implementar limpeza e transformação.
- [ ] Definir regras de qualidade dos dados.
- [ ] Criar modelo dimensional.
- [ ] Criar tabelas fato e dimensão.
- [ ] Implementar cargas incrementais.
- [ ] Garantir a idempotência dos processos.
- [ ] Implementar registros de execução e monitoramento.
- [ ] Criar consultas SQL analíticas.
- [ ] Desenvolver dashboards analíticos.
- [ ] Documentar o pipeline de dados.

### Critérios de aceitação

- Pipeline reproduzível e documentado.
- Dados transformados conforme regras estabelecidas.
- Cargas incrementais não geram duplicidades.
- Indicadores reconciliados com os dados de origem.
- Falhas identificáveis por registros de execução.
- Dados pessoais protegidos e acessos controlados.

### Competências desenvolvidas

ETL/ELT, SQL avançado, PostgreSQL, modelagem dimensional, qualidade de dados, cargas incrementais e observabilidade.

## 12. Dependências entre versões

A manutenção técnica estabelece uma base estável para as próximas funcionalidades.

A exportação e o backup precedem a evolução analítica e a futura migração para o backend.

A arquitetura Full Stack estabelece as fontes de dados necessárias para o pipeline analítico planejado.

As atividades de qualidade e segurança são transversais e devem ocorrer em todas as versões, independentemente da versão dedicada a esses temas.

## 13. Estratégia de desenvolvimento

Cada funcionalidade deverá seguir o fluxo:

1. Definição do requisito.
2. Criação de uma GitHub Issue.
3. Definição dos critérios de aceitação.
4. Criação de uma branch.
5. Implementação incremental.
6. Execução de testes automatizados.
7. Homologação manual.
8. Atualização da documentação.
9. Criação de Pull Request.
10. Validação do pipeline.
11. Integração à branch main.
12. Homologação em produção.

## 14. Versionamento semântico

O projeto utiliza Semantic Versioning (SemVer).

- MAJOR: alterações incompatíveis.
- MINOR: novas funcionalidades compatíveis.
- PATCH: correções compatíveis.

O número definitivo de cada versão deverá refletir a natureza das alterações efetivamente entregues.

## 15. Definição de pronto — Definition of Done

Uma funcionalidade será considerada concluída quando:

- [ ] Requisitos atendidos.
- [ ] Critérios de aceitação aprovados.
- [ ] Código revisado.
- [ ] Testes automatizados aprovados.
- [ ] Build aprovado.
- [ ] Segurança avaliada.
- [ ] Ausência de regressões conhecidas.
- [ ] Documentação atualizada.
- [ ] Pull Request integrado.
- [ ] Homologação concluída.

## 16. Limitações e riscos conhecidos

- Os dados da versão v1.0.0 são armazenados localmente.
- A limpeza dos dados do navegador pode remover o histórico.
- A cobertura percentual dos testes ainda não foi mensurada.
- A compatibilidade com iOS ainda não foi homologada.
- A distância percorrida é estimada.
- A aplicação não controla fisicamente a esteira.
- A futura sincronização exigirá tratamento de conflitos.
- A infraestrutura do backend ainda não foi definida.
- A tag v1.0.0 foi corrigida antes da publicação da GitHub Release. Eventuais cópias externas anteriores podem apontar para o commit original.

## 17. Governança do roadmap

Este documento representa um planejamento evolutivo, não um compromisso com datas fixas de lançamento.

As funcionalidades poderão ser reorganizadas conforme necessidades técnicas, segurança, dependências e prioridades.

O roadmap deverá ser revisado ao término de cada versão.

## 18. Documentação complementar

- [Apresentação do projeto](README.md)
- [Histórico de alterações](CHANGELOG.md)
- [Arquitetura](docs/ARCHITECTURE.md)
- [Testes e homologação](docs/TESTING.md)
- [Capturas de tela](docs/screenshots/README.md)
- [Licença MIT](LICENSE)

---

TreadmillPro — Desenvolvimento contínuo, qualidade de software e aprendizagem aplicada.