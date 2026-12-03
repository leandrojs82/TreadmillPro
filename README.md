# TreadmillPro — Treino Inteligente na Esteira

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-Build-646CFF?logo=vite)
![PWA](https://img.shields.io/badge/PWA-Offline-5A0FC8)
![Tests](https://img.shields.io/badge/Tests-7%2F7-brightgreen)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)

## Sobre o projeto

O TreadmillPro é uma aplicação web progressiva (PWA) desenvolvida para criação, gerenciamento e execução de treinos estruturados em esteiras.

A aplicação permite configurar diferentes fases de treinamento, acompanhar velocidade, inclinação e tempo de execução, receber alertas sonoros e consultar o histórico de atividades.

Sua interface responsiva e de alto contraste foi projetada para facilitar a visualização durante os exercícios, incluindo suporte aos modos retrato e paisagem.

O projeto também funciona offline após o carregamento inicial e a instalação dos recursos necessários.

## Demonstração

**Acesse a aplicação:**

https://leandrojs82.github.io/TreadmillPro/

## Funcionalidades

### Gerenciamento de treinos

- Criação de treinos personalizados.
- Treinos predefinidos.
- Configuração de fases de treinamento.
- Definição de duração, velocidade e inclinação.
- Visualização e exclusão de treinos.
- Validação dos parâmetros de treinamento.

### Modo Esteira

- Cronômetro regressivo.
- Indicadores de velocidade e inclinação.
- Gráfico das fases do treino.
- Barra de progresso.
- Visualização da próxima fase.
- Alertas visuais e sonoros.
- Controles de pausa, retomada, reinício e avanço.
- Controle dos alertas sonoros.
- Suporte à Screen Wake Lock API em dispositivos compatíveis.

### Interface responsiva

- Interface desktop.
- Interface mobile.
- Modo retrato.
- Modo paisagem.
- Layout compacto para telas com altura reduzida.
- Indicadores de alto contraste.
- Controles adaptados para dispositivos móveis.

### Resumo e histórico

- Registro dos treinos concluídos.
- Cálculo da distância prevista.
- Ajuste manual da distância realizada.
- Resumo de execução.
- Histórico persistente de atividades.

### Progressive Web App

- Instalação em dispositivos compatíveis.
- Execução em modo standalone.
- Funcionamento offline.
- Armazenamento local dos dados.
- Atualização dos recursos por Service Worker.

## Screenshots

## Screenshots

### Versão Desktop

![Interface desktop do TreadmillPro](docs/screenshots/tela-desktop.png)

### Versão Mobile

![Interface mobile do TreadmillPro](docs/screenshots/tela-mobile.png)

### Modo Paisagem

Player responsivo com indicadores de velocidade,
inclinação, cronômetro e controles de execução.

![Modo paisagem do TreadmillPro](docs/screenshots/tela-paisagem.png)

### PWA instalada no Windows

![TreadmillPro instalado no Windows](docs/screenshots/pwa-windows.png)

### PWA instalada no Android

![TreadmillPro instalado no Android](docs/screenshots/pwa-android.png)

### Funcionamento Offline

![TreadmillPro funcionando offline](docs/screenshots/modo-offline.png)

### Histórico de Treinos

![Histórico de atividades do TreadmillPro](docs/screenshots/historico.png)


### iOS

Em dispositivos compatíveis, acesse a aplicação pelo Safari, utilize o menu Compartilhar e selecione Adicionar à Tela de Início.

A instalação e o funcionamento no iOS ainda não foram homologados em dispositivo real.

## Funcionamento offline

O TreadmillPro utiliza Service Worker e Cache Storage para disponibilizar os recursos necessários à execução da aplicação sem conexão com a internet.

Os treinos e o histórico são armazenados por meio do Local Storage.

Após o primeiro carregamento completo, a aplicação permite:

- Consultar treinos existentes.
- Criar novos treinos.
- Executar atividades.
- Receber alertas sonoros.
- Utilizar os modos retrato e paisagem.
- Finalizar atividades.
- Registrar e consultar o histórico.

O funcionamento offline foi homologado no Windows e em um dispositivo Android Redmi.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
|---|---|
| React | Construção da interface |
| TypeScript | Tipagem estática |
| Vite | Desenvolvimento e compilação |
| CSS | Estilização e responsividade |
| Lucide React | Ícones |
| Vitest | Testes automatizados |
| Testing Library | Testes de componentes |
| Local Storage | Persistência dos dados |
| Cache Storage | Armazenamento dos recursos offline |
| Service Worker | Gerenciamento dos recursos offline |
| Web App Manifest | Configuração da PWA |
| Screen Wake Lock API | Manutenção da tela ativa |
| GitHub Actions | Integração e publicação contínuas |
| GitHub Pages | Hospedagem da aplicação |

## Estrutura do projeto

```text
TreadmillPro/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── docs/
│   └── screenshots/
├── public/
│   ├── icon.svg
│   ├── manifest.webmanifest
│   ├── robots.txt
│   └── sw.js
├── src/
│   ├── components/
│   ├── data/
│   ├── hooks/
│   ├── test/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── App.test.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── package-lock.json
├── vite.config.ts
└── README.md
```

## Executando localmente

### Pré-requisitos

- Node.js 24 LTS, conforme o ambiente homologado.
- npm.
- Git.
- Navegador moderno.

### Clonar o repositório

```bash
git clone https://github.com/leandrojs82/TreadmillPro.git
cd TreadmillPro
```

### Instalar as dependências

```bash
npm ci
```

### Executar em desenvolvimento

```bash
npm run dev
```

Acesse:

http://localhost:5173/TreadmillPro/

### Gerar o build de produção

```bash
npm run build
```

### Visualizar o build de produção

```bash
npm run preview
```

Acesse:

http://localhost:4173/TreadmillPro/

O Service Worker é registrado no ambiente de produção. Para testar o funcionamento offline localmente, utilize o build com o servidor preview.

## Testes automatizados

Execute:

```bash
npm test
```

Os testes utilizam Vitest e Testing Library.

### Auditoria de segurança

```bash
npm audit
```

## Qualidade e homologação

Resultados registrados durante o desenvolvimento:

| Validação | Resultado |
|---|---|
| Testes automatizados | 7/7 |
| Vulnerabilidades na última auditoria | 0 |
| Homologação funcional inicial | 19/19 |
| Homologação em produção | 35/35 |
| Homologação do modo paisagem no Android | 34/34 |
| Homologação offline em produção | 39/39 |
| Build de produção | Aprovado |
| CI/CD | Aprovado |

### Lighthouse

## Indicadores de qualidade — v1.0.0

### Auditoria Lighthouse

Auditoria final realizada em 03/12/2026 na aplicação publicada
no GitHub Pages, após a implementação do modo paisagem.

| Categoria | Mobile | Desktop |
|---|---:|---:|
| Performance | 100 | 100 |
| Accessibility | 100 | 100 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |

Os resultados representam a mediana de três auditorias por
dispositivo, totalizando seis execuções.

Todas as pontuações individuais atingiram 100 pontos.

### Segurança e testes

| Indicador | Resultado |
|---|---|
| Testes automatizados | 7/7 aprovados |
| Testes de cálculos | 4/4 aprovados |
| Testes da aplicação React | 3/3 aprovados |
| Auditoria npm completa | 0 vulnerabilidades detectadas |
| Auditoria npm de produção | 0 vulnerabilidades detectadas |
| Compilação TypeScript | Aprovada |
| Build de produção Vite | Aprovado |
| Sintaxe do Service Worker | Aprovada |
| Manifesto PWA | Válido |
| Cache da aplicação | treadmillpro-v3 |
| Integração contínua | Aprovada |
| Deploy GitHub Pages | Aprovado |

### Homologação funcional

| Validação | Resultado |
|---|---:|
| Homologação funcional inicial | 19/19 |
| Homologação em produção | 35/35 |
| Instalação PWA Windows | 26/26 |
| Homologação Android Redmi | 31/31 |
| Modo paisagem | 34/34 |
| Funcionamento offline | 39/39 |
| Publicação da documentação | 27/27 |
| Validação técnica final | 25/25 |

### Ambientes homologados

- Windows com Google Chrome.
- Android Redmi com Google Chrome.
- Aplicação instalada como PWA.
- GitHub Pages com HTTPS.
- Orientações retrato e paisagem.
- Funcionamento online e offline.

### Limitações da avaliação

Os resultados refletem as condições e os ambientes testados.

A pontuação máxima do Lighthouse não representa uma garantia
absoluta de acessibilidade, desempenho ou segurança.

A cobertura percentual dos testes automatizados ainda não
foi medida. A instalação e execução em dispositivos iOS
ainda não foram homologadas.

Para informações adicionais, consulte a
[documentação de testes](docs/TESTING.md).


## Integração e publicação contínuas

O projeto utiliza GitHub Actions para automatizar o processo de validação e publicação.

O pipeline realiza:

1. Checkout do repositório.
2. Configuração do Node.js.
3. Instalação das dependências.
4. Auditoria de segurança.
5. Execução dos testes automatizados.
6. Validação da sintaxe do Service Worker.
7. Compilação da aplicação.
8. Preparação do artefato.
9. Publicação no GitHub Pages após integração com a branch main.

## Limitações conhecidas

- O primeiro acesso exige conexão com a internet.
- Os dados são armazenados localmente em cada dispositivo.
- Não existe sincronização automática entre dispositivos.
- A limpeza dos dados do navegador pode causar perda dos treinos e do histórico.
- O funcionamento do Wake Lock depende do suporte do navegador e do sistema operacional.
- A distância calculada é uma estimativa baseada na velocidade e na duração configuradas.
- A aplicação não controla fisicamente a esteira.
- A aplicação não substitui orientação profissional de treinamento.

## Roadmap

### Implementações concluídas

- [x] Gerenciamento de treinos.
- [x] Player de treinamento.
- [x] Alertas sonoros.
- [x] Histórico de atividades.
- [x] Testes automatizados.
- [x] Progressive Web App.
- [x] Funcionamento offline.
- [x] Publicação no GitHub Pages.
- [x] Integração e publicação contínuas.
- [x] Suporte ao modo paisagem.
- [x] Homologação no Windows e Android.

### Possíveis evoluções

- [ ] Exportação e importação de treinos.
- [ ] Backup e restauração do histórico.
- [ ] Dashboard de evolução dos treinamentos.
- [ ] Gráficos de desempenho.
- [ ] Metas personalizadas.
- [ ] Sincronização entre dispositivos.
- [ ] Ampliação da cobertura de testes.
- [ ] Homologação em dispositivos iOS.

## Aprendizados do projeto

O desenvolvimento do TreadmillPro envolve conhecimentos de:

- Desenvolvimento frontend com React e TypeScript.
- Arquitetura de componentes.
- Gerenciamento de estado.
- Hooks personalizados.
- Design responsivo.
- Progressive Web Apps.
- Estratégias de cache e funcionamento offline.
- Persistência de dados no navegador.
- Testes automatizados.
- Segurança de dependências.
- Git e GitHub.
- CI/CD.
- Publicação de aplicações web.

## Documentação técnica

Para conhecer os detalhes da implementação e
das validações realizadas, consulte:

| Documento | Descrição |
|---|---|
| [Arquitetura de Software](docs/ARCHITECTURE.md) | Estrutura, componentes e decisões técnicas |
| [Documentação de Testes](docs/TESTING.md) | Estratégias, cenários e homologações |
| [Capturas de Tela](docs/screenshots/README.md) | Catálogo visual da aplicação |
| [Changelog](CHANGELOG.md) | Histórico de versões e alterações |


## Autor

Desenvolvido por Leandro Silva.

GitHub: https://github.com/leandrojs82

## Licença

A licença do projeto será definida antes da publicação da release oficial v1.0.0.

---

TreadmillPro — Treino Inteligente na Esteira.