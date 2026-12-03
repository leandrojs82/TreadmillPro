\# Arquitetura de Software — TreadmillPro



\## 1. Visão geral



O TreadmillPro é uma aplicação frontend desenvolvida com React e TypeScript, utilizando Vite como ferramenta de desenvolvimento e compilação.



A aplicação adota uma arquitetura baseada em componentes, com separação de responsabilidades entre apresentação, lógica de negócio, persistência local e infraestrutura de Progressive Web App.



\## 2. Objetivos arquiteturais



\- Modularidade.
\- Separação de responsabilidades.
\- Facilidade de manutenção.
\- Reutilização de componentes.
\- Responsividade.
\- Funcionamento offline.
\- Testabilidade.
\- Baixa dependência de infraestrutura externa.



\## 3. Estrutura de diretórios



```text

src/
├── components/
├── data/
├── hooks/
├── test/
├── types/
├── utils/
├── App.tsx
├── App.test.tsx
├── index.css
└── main.tsx



public/
├── icon.svg
├── manifest.webmanifest
├── robots.txt
└── sw.js

```



\## 4. Camada de apresentação



A camada de apresentação utiliza React para organizar a interface em componentes reutilizáveis.



| Componente | Responsabilidade |
|---|---|
| App.tsx | Organização principal da aplicação |
| WorkoutList.tsx | Listagem e seleção de treinos |
| WorkoutBuilder.tsx | Criação e configuração de treinos |
| TreadmillPlayer.tsx | Execução das fases do treinamento |
| PhaseChart.tsx | Representação visual das fases |
| WorkoutSummary.tsx | Resumo do treino concluído |
| WorkoutHistory.tsx | Visualização do histórico |



\## 5. Lógica de negócio



A lógica de negócio contempla:



\- Configuração das fases do treinamento.

\- Validação dos parâmetros.

\- Controle do tempo de execução.

\- Transição entre fases.

\- Cálculo da distância prevista.

\- Registro dos resultados.

\- Emissão de alertas sonoros.



A organização da lógica utiliza componentes, hooks e funções auxiliares.



\## 6. Utilitários



| Arquivo | Responsabilidade |
|---|---|
| utils/calculations.ts | Cálculos relacionados aos treinamentos |
| utils/audio.ts | Recursos de áudio e alertas |
| utils/storage.ts | Persistência local |
| data/presets.ts | Treinos predefinidos |
| types/workout.ts | Definições de tipos do domínio |
| hooks/useWakeLock.ts | Controle da manutenção da tela ativa |



\## 7. Modelo conceitual do domínio



O domínio da aplicação é composto por três conceitos principais:



\### Treino



Representa um programa de treinamento configurado pelo usuário.



\### Fase do treino



Representa uma etapa individual com duração, velocidade e inclinação configuradas.



\### Sessão de treinamento



Representa uma execução concluída, contendo informações utilizadas no resumo e no histórico.



Este modelo é conceitual. As definições exatas dos tipos estão disponíveis em src/types/workout.ts.



\## 8. Fluxo de execução



```mermaid

flowchart TD

&#x20;   A\[Selecionar ou criar treino] --> B\[Iniciar execução]

&#x20;   B --> C\[Executar fase]

&#x20;   C --> D{Fase concluída?}

&#x20;   D -->|Não| C

&#x20;   D -->|Sim| E{Existem outras fases?}

&#x20;   E -->|Sim| F\[Avançar para próxima fase]

&#x20;   F --> C

&#x20;   E -->|Não| G\[Finalizar treino]

&#x20;   G --> H\[Apresentar resumo]

&#x20;   H --> I\[Registrar histórico]

```



O fluxo representa o comportamento principal da aplicação. Controles de pausa, reinício, avanço e saída antecipada complementam a execução.



\## 9. Cálculo da distância



A distância prevista é calculada a partir da velocidade configurada e da duração de cada fase.



Fórmula:



Distância em quilômetros = velocidade em km/h × duração em segundos ÷ 3600.



A distância total corresponde à soma das distâncias das fases consideradas no cálculo.



Exemplo:



| Fase | Velocidade | Duração | Distância aproximada |
|---|---:|---:|---:|
| Aquecimento | 4 km/h | 60 s | 0,0667 km |
| Caminhada | 6 km/h | 60 s | 0,1000 km |
| Corrida | 9 km/h | 60 s | 0,1500 km |
| Recuperação | 5 km/h | 60 s | 0,0833 km |
| Desaceleração | 3 km/h | 60 s | 0,0500 km |
| Total | — | 300 s | 0,4500 km |



A distância é estimada. A aplicação não recebe medições diretamente da esteira.



\## 10. Persistência de dados



A aplicação utiliza Local Storage para armazenar informações no navegador.



São persistidos dados relacionados aos treinos e ao histórico de atividades.



\### Benefícios



\- Funcionamento sem banco de dados remoto.

\- Disponibilidade offline.

\- Baixa complexidade de infraestrutura.



\### Limitações



\- Dados vinculados ao armazenamento local do navegador.

\- Ausência de sincronização automática.

\- Possibilidade de perda dos dados após limpeza do armazenamento.

\- Limitações de capacidade impostas pelo navegador.



\## 11. Arquitetura Progressive Web App



A implementação utiliza:



\- Web App Manifest.

\- Service Worker.

\- Cache Storage.

\- Contexto seguro HTTPS em produção.



\### Web App Manifest



Responsável por definir informações de instalação, identidade visual, escopo, endereço inicial, modo de exibição e orientação.



A orientação permite utilização em retrato e paisagem.



\### Service Worker



O arquivo public/sw.js gerencia os recursos necessários ao funcionamento offline.



A versão homologada utiliza o cache treadmillpro-v3.



Durante a instalação, são armazenados recursos essenciais, incluindo HTML, JavaScript, CSS, manifesto e ícone.



\### Estratégias de cache



\- Navegação: tentativa de acesso à rede, com fallback para o HTML armazenado quando a rede falha.

\- Recursos da aplicação: consulta prioritária ao cache, seguida de tentativa de acesso à rede.

\- Atualização: remoção de caches antigos pertencentes ao TreadmillPro.



O primeiro acesso exige conexão com a internet e instalação bem-sucedida dos recursos offline.



\## 12. Responsividade



A interface utiliza CSS responsivo para atender diferentes tamanhos de tela.



O modo paisagem utiliza regras específicas para dispositivos com altura reduzida, reorganizando os indicadores e controles do player.



A implementação preserva:



\- Cronômetro.

\- Indicadores de velocidade e inclinação.

\- Gráfico das fases.

\- Próxima fase.

\- Controles de execução.



O layout foi homologado em um viewport de 640 × 360 pixels e em um dispositivo Android Redmi.



\## 13. Screen Wake Lock API



O hook useWakeLock auxilia na manutenção da tela ativa durante o treinamento.



O funcionamento depende do suporte e das condições impostas pelo navegador e pelo sistema operacional.



\## 14. Integração e publicação contínuas



O GitHub Actions automatiza a validação e a publicação da aplicação.



```mermaid

flowchart TD

&#x20;   A\[Alteração no código] --> B\[Commit e Push]

&#x20;   B --> C\[GitHub Actions]

&#x20;   C --> D\[Instalação de dependências]

&#x20;   D --> E\[Auditoria de segurança]

&#x20;   E --> F\[Testes automatizados]

&#x20;   F --> G\[Validação do Service Worker]

&#x20;   G --> H\[Build de produção]

&#x20;   H --> I{Branch main?}

&#x20;   I -->|Não| J\[Encerrar validação]

&#x20;   I -->|Sim| K\[Preparar artefato]

&#x20;   K --> L\[Publicar GitHub Pages]

```



\## 15. Decisões arquiteturais



| Decisão | Justificativa |
|---|---|
| React | Organização da interface em componentes |
| TypeScript | Tipagem e manutenção do código |
| Vite | Desenvolvimento e compilação |
| Local Storage | Persistência sem infraestrutura remota |
| Service Worker nativo | Controle dos recursos offline |
| CSS responsivo | Adaptação a diferentes orientações |
| Vitest | Automação dos testes |
| GitHub Pages | Hospedagem estática |
| GitHub Actions | Automação da validação e publicação |



\## 16. Segurança e limitações



A aplicação é publicada por HTTPS e utiliza auditoria de dependências no pipeline de integração contínua.



A arquitetura atual não oferece autenticação, sincronização remota ou backup centralizado.



O versionamento do cache exige atenção durante futuras alterações nos recursos da aplicação.



\## 17. Possíveis evoluções arquiteturais



\- Exportação e importação de dados.

\- Backup e restauração.

\- Avaliação do IndexedDB para persistência mais estruturada.

\- Ampliação da cobertura de testes.

\- Automação do versionamento do cache.

\- Avaliação de backend para sincronização entre dispositivos.



Essas possibilidades não fazem parte obrigatoriamente da versão 1.0.0.



\---



\[Retornar ao README principal](../README.md)

