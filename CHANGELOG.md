# Changelog — TreadmillPro

Todas as alterações relevantes do TreadmillPro serão documentadas neste arquivo.

O formato é baseado no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), e o projeto adota o [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não publicado]

## [1.0.0] — Aguardando release oficial

Primeira versão estável planejada do TreadmillPro, contemplando a criação, o gerenciamento e a execução de treinos estruturados em esteiras.

### Adicionado

#### Gerenciamento de treinos

- Criação de treinos personalizados.

- Disponibilização de treinos predefinidos.

- Configuração de fases de treinamento.

- Definição de duração, velocidade e inclinação.

- Visualização e exclusão de treinos.

- Validação dos parâmetros de treinamento.

#### Player de treinamento

- Cronômetro regressivo.

- Indicadores de velocidade e inclinação.

- Gráfico das fases do treino.

- Barra de progresso.

- Visualização da próxima fase.

- Transição automática entre fases.

- Alertas visuais e sonoros.

- Controles de pausa, retomada, reinício e avanço.

- Controle dos alertas sonoros.

- Suporte à Screen Wake Lock API.

#### Resumo e histórico

- Resumo dos treinos concluídos.

- Cálculo da distância prevista.

- Ajuste manual da distância realizada.

- Registro do histórico de atividades.

- Persistência de treinos e histórico por meio do Local Storage.

#### Interface e responsividade

- Interface de alto contraste.

- Layout responsivo para desktop e dispositivos móveis.

- Suporte aos modos retrato e paisagem.

- Layout compacto para execução de treinos em telas com altura reduzida.

- Preservação do estado do treinamento durante a rotação da tela.

#### Progressive Web App

- Web App Manifest.

- Service Worker nativo.

- Instalação da aplicação em dispositivos compatíveis.

- Execução em modo standalone.

- Armazenamento dos recursos essenciais em Cache Storage.

- Funcionamento offline após carregamento inicial bem-sucedido.

- Versionamento do cache.

- Remoção de caches obsoletos pertencentes à aplicação.

#### Infraestrutura

- Publicação da aplicação no GitHub Pages.

- Pipeline de integração e publicação contínuas com GitHub Actions.

- Instalação automatizada de dependências.

- Auditoria de segurança.

- Execução automatizada dos testes.

- Validação da sintaxe do Service Worker.

- Compilação e publicação automatizadas.

#### Testes

- Testes automatizados com Vitest e Testing Library.

- Testes das funções de cálculo.

- Testes de componentes React.

- Homologação funcional.

- Homologação em produção.

- Homologação da PWA instalada no Windows.

- Homologação em dispositivo Android Redmi.

- Homologação do modo paisagem.

- Homologação do funcionamento offline.

#### Documentação

- README com apresentação e instruções de utilização.

- Documentação da arquitetura de software.

- Documentação das estratégias e resultados dos testes.

- Catálogo de capturas de tela.

- Instruções de instalação da PWA.

- Documentação das limitações conhecidas.

- Roadmap de possíveis evoluções.

- Histórico de alterações por meio deste CHANGELOG.

### Alterado

- Configuração do caminho base da aplicação para publicação no GitHub Pages.

- Referências aos recursos estáticos adaptadas ao caminho de publicação.

- Registro do Service Worker adaptado ao escopo da aplicação.

- Estratégias de cache aprimoradas para funcionamento offline.

- Orientação do manifesto alterada para permitir retrato e paisagem.

- Layout do player adaptado para telas horizontais.

- Cache atualizado para treadmillpro-v3.

- Documentação principal ampliada e padronizada.

### Corrigido

- Erros de tipagem TypeScript relacionados aos testes de componentes.

- Aviso de compatibilidade relacionado às metatags de instalação.

- Ausência do arquivo robots.txt.

- Caminhos dos recursos necessários à publicação no GitHub Pages.

- Problemas de sintaxe identificados durante a atualização do manifesto.

- Problemas de dimensionamento e rolagem no modo paisagem.

- Exibição dos indicadores e controles em telas com altura reduzida.

### Segurança

- Atualização do Vitest e de suas dependências relacionadas.

- Correção das vulnerabilidades identificadas na auditoria inicial.

- Configuração do .gitignore para excluir arquivos auxiliares e potenciais arquivos sensíveis.

- Publicação da aplicação por HTTPS.

- Inclusão do npm audit no pipeline de integração contínua.

### Resultados de qualidade registrados

| Validação | Resultado |
|---|---|
| Testes automatizados | 7/7 |
| Última auditoria de dependências | 0 vulnerabilidades |
| Homologação funcional inicial | 19/19 |
| Homologação em produção | 35/35 |
| Instalação da PWA no Windows | 26/26 |
| Homologação no Android Redmi | 31/31 |
| Homologação do modo paisagem | 34/34 |
| Homologação offline em produção | 39/39 |

Os resultados representam as validações registradas durante o desenvolvimento. As verificações finais serão realizadas antes da publicação da release oficial.

### Limitações conhecidas

- Ausência de sincronização automática entre dispositivos.

- Dados armazenados localmente no navegador.

- Ausência de backup centralizado.

- Ausência de integração física com equipamentos de esteira.

- Distância calculada por estimativa.

- Dependência de compatibilidade do navegador para o Wake Lock.

- Ausência de homologação em dispositivo iOS real.

- Cobertura percentual de código ainda não mensurada.

### Referências

- [Aplicação publicada](https://leandrojs82.github.io/TreadmillPro/)

- [Repositório GitHub](https://github.com/leandrojs82/TreadmillPro)

- [Documentação principal](README.md)

- [Arquitetura de software](docs/ARCHITECTURE.md)

- [Documentação de testes](docs/TESTING.md)

- [Capturas de tela](docs/screenshots/README.md)

---

O histórico será atualizado a cada nova versão do TreadmillPro.


