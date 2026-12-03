# Documentação de Testes — TreadmillPro



## 1. Objetivo



Documentar as estratégias de teste, os ambientes homologados, os resultados registrados e os critérios de qualidade do TreadmillPro.



## 2. Estratégia de testes



O projeto utiliza diferentes formas de validação:



- Testes automatizados.
- Testes funcionais manuais.
- Testes de regressão.
- Testes de responsividade.
- Testes em dispositivos reais.
- Testes de funcionamento offline.
- Auditoria de dependências.
- Auditoria Lighthouse.
- Validação do pipeline CI/CD.



## 3. Ferramentas



| Ferramenta | Finalidade |
|---|---|
| Vitest | Execução dos testes automatizados |
| Testing Library | Testes de componentes |
| jest-dom | Validações relacionadas ao DOM |
| jsdom | Ambiente de execução dos testes de interface |
| Chrome DevTools | Diagnóstico e testes manuais |
| Lighthouse | Auditoria de qualidade web |
| npm audit | Auditoria de dependências |
| GitHub Actions | Validação automatizada |



## 4. Testes automatizados



### Arquivos de teste



| Arquivo | Testes aprovados no último resultado registrado |
|---|---:|
| src/utils/calculations.test.ts | 4 |
| src/App.test.tsx | 3 |
| Total | 7 |



### Execução



```bash

npm ci

npm test

```



Resultado esperado:



- Dois arquivos de teste aprovados.
- Sete testes aprovados.
- Nenhuma falha.



A quantidade de testes não representa uma medição percentual da cobertura do código.



## 5. Validação do build



```bash

npm run build

```



Critérios de aprovação:



- Compilação TypeScript sem erros.
- Build Vite concluído.
- Diretório dist gerado.
- Recursos necessários à publicação presentes.



## 6. Auditoria de segurança



```bash

npm audit

```



O último resultado registrado apresentou zero vulnerabilidades conhecidas pelo npm audit.



Novas auditorias devem ser executadas antes de cada release, pois vulnerabilidades podem ser identificadas posteriormente.



## 7. Homologações realizadas



| Homologação | Resultado registrado |
|---|---:|
| Funcional inicial | 19/19 |
| Funcional em produção | 35/35 |
| Instalação da PWA no Windows | 26/26 |
| Dispositivo Android Redmi | 31/31 |
| Modo paisagem no Redmi | 34/34 |
| Funcionamento offline em produção | 39/39 |



Os resultados representam registros de homologações manuais realizadas durante o desenvolvimento.



## 8. Ambientes homologados



| Ambiente | Situação |
|---|---|
| Windows com Google Chrome | Homologado |
| PWA instalada no Windows | Homologado |
| Android Redmi com Google Chrome | Homologado |
| PWA instalada no Android | Homologado |
| GitHub Pages | Homologado |
| iOS em dispositivo real | Não homologado |



## 9. Cenários funcionais de regressão



| ID | Cenário | Resultado esperado |
|---|---|---|
| TF-001 | Abrir aplicação | Interface carregada corretamente |
| TF-002 | Criar treino | Treino disponível na listagem |
| TF-003 | Excluir treino | Treino removido |
| TF-004 | Iniciar treino | Cronômetro iniciado |
| TF-005 | Pausar treino | Execução interrompida temporariamente |
| TF-006 | Retomar treino | Execução continuada |
| TF-007 | Transição de fase | Indicadores atualizados |
| TF-008 | Alertas sonoros | Alertas emitidos quando habilitados |
| TF-009 | Finalizar treino | Resumo apresentado |
| TF-010 | Consultar histórico | Sessão registrada |
| TF-011 | Reabrir aplicação | Dados preservados |
| TF-012 | Alterar orientação | Cronômetro e estado preservados |
| TF-013 | Executar treino offline | Funcionalidades essenciais disponíveis |
| TF-014 | Reabrir PWA offline | Aplicação e dados disponíveis |
| TF-015 | Restaurar conexão | Aplicação continua funcionando |



## 10. Cenário de validação da distância



Treino de referência: Homologação Offline v3.



| Fase | Duração | Velocidade | Inclinação |
|---|---:|---:|---:|
| 1 | 60 s | 4 km/h | 0% |
| 2 | 60 s | 6 km/h | 1% |
| 3 | 60 s | 9 km/h | 3% |
| 4 | 60 s | 5 km/h | 1% |
| 5 | 60 s | 3 km/h | 0% |



Resultados esperados:



- Duração total: 5 minutos.

- Distância prevista: 0,45 km.

- Velocidade média prevista: 5,4 km/h.

- Velocidade máxima configurada: 9 km/h.

- Inclinação média prevista: 1%.

- Inclinação máxima configurada: 3%.



A distância de 0,45 km foi conferida durante as homologações offline no Windows e no Android.



As demais métricas são valores teóricos de referência.



## 11. Testes do Service Worker



### Validação de sintaxe



```bash

node --check public/sw.js

```



### Validação em produção



No console do navegador:



```javascript

const registro = await navigator.serviceWorker.getRegistration();

const cachesAtivos = await caches.keys();



console.table({

&#x20; serviceWorker: registro?.active?.state,

&#x20; paginaControlada: !!navigator.serviceWorker.controller,

&#x20; cacheV3: cachesAtivos.includes('treadmillpro-v3'),

&#x20; cacheV2: cachesAtivos.includes('treadmillpro-v2')

});

```



Resultado esperado para a implementação atual:



| Indicador | Valor |
|---|---|
| serviceWorker | activated |
| paginaControlada | true |
| cacheV3 | true |
| cacheV2 | false |



## 12. Testes offline



Procedimento:



1\. Abrir a aplicação com internet.

2\. Confirmar que o Service Worker está ativo.

3\. Fechar a aplicação.

4\. Desativar as conexões de rede.

5\. Abrir novamente a PWA instalada.

6\. Consultar os treinos existentes.

7\. Criar e executar um treino.

8\. Finalizar e consultar o histórico.

9\. Fechar e reabrir a aplicação ainda offline.

10\. Conferir a persistência dos dados.

11\. Restaurar a conexão.



Resultado registrado: 39/39 critérios aprovados.



## 13. Testes de responsividade



Resoluções de referência para regressão:



| Resolução | Orientação |
|---|---|
| 360 × 800 | Retrato |
| 640 × 360 | Paisagem |
| 800 × 360 | Paisagem |
| 915 × 412 | Paisagem |
| 1024 × 600 | Paisagem |
| 1366 × 768 | Desktop |



Critérios:



- Indicadores legíveis.

- Controles acessíveis.

- Ausência de rolagem horizontal indevida.

- Ausência de cortes nas informações essenciais.

- Preservação do estado durante a rotação.



O modo paisagem foi homologado em dispositivo Android real.




## Auditoria Lighthouse final — v1.0.0

**Data:** 03/12/2026

**Ambiente:** GitHub Pages — produção

**Metodologia:** três auditorias Mobile e três auditorias Desktop,
utilizando o Google Chrome sem interferência de extensões.

### Resultados Mobile

| Categoria | Teste 1 | Teste 2 | Teste 3 | Mediana |
|---|---:|---:|---:|---:|
| Performance | 100 | 100 | 100 | 100 |
| Accessibility | 100 | 100 | 100 | 100 |
| Best Practices | 100 | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 | 100 |

### Resultados Desktop

| Categoria | Teste 1 | Teste 2 | Teste 3 | Mediana |
|---|---:|---:|---:|---:|
| Performance | 100 | 100 | 100 | 100 |
| Accessibility | 100 | 100 | 100 | 100 |
| Best Practices | 100 | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 | 100 |

### Critérios de aprovação

| Categoria | Meta mínima | Mobile | Desktop |
|---|---:|---:|---:|
| Performance | 90 | 100 | 100 |
| Accessibility | 95 | 100 | 100 |
| Best Practices | 95 | 100 | 100 |
| SEO | 90 | 100 | 100 |

Resultado: 8 de 8 metas atingidas.

### Condições verificadas

- Aplicação publicada em produção.
- Conexão HTTPS.
- Ausência de interferência de extensões.
- Service Worker ativo.
- Cache treadmillpro-v3 confirmado.
- Console sem erros durante a homologação.
- Seis relatórios Lighthouse salvos.

### Conclusão

A aplicação atingiu 100 pontos em todas as categorias
nas seis auditorias realizadas.

Os resultados foram obtidos após a implementação
do modo paisagem e a atualização do Service Worker.

A avaliação está limitada aos ambientes e condições testados.

## 15. Critérios para futuras releases

- \[ ] Dependências instaladas corretamente.

- \[ ] Auditoria de segurança executada.

- \[ ] Testes automatizados aprovados.

- \[ ] Build de produção aprovado.

- \[ ] Service Worker validado.

- \[ ] Regressão funcional aprovada.

- \[ ] Funcionamento offline validado.

- \[ ] Responsividade validada.

- \[ ] Lighthouse dentro das metas.

- \[ ] Documentação atualizada.

- \[ ] CI/CD aprovado.

- \[ ] Versão e CHANGELOG atualizados.



## 16. Limitações dos testes atuais



- Cobertura percentual de código ainda não mensurada.

- Ausência de homologação em dispositivo iOS real.

- Ausência de uma suíte automatizada completa de testes ponta a ponta.

- Dependência de testes manuais para determinados recursos da PWA.

- Resultados do Lighthouse sujeitos às condições de execução.



## 17. Possíveis melhorias



- Medição de cobertura de código.

- Ampliação dos testes unitários.

- Testes de integração adicionais.

- Testes automatizados ponta a ponta com Playwright.

- Automação de testes de responsividade.

- Auditorias Lighthouse automatizadas.



---

## Validação técnica final da release

| Procedimento | Resultado |
|---|---|
| npm ci | Aprovado |
| npm audit | 0 vulnerabilidades detectadas |
| npm audit --omit=dev | 0 vulnerabilidades detectadas |
| npm ls --all | Sem inconsistências identificadas |
| npm test | 7/7 aprovados |
| node --check public/sw.js | Aprovado |
| Validação JSON do manifesto | Aprovada |
| npm run build | Aprovado |
| git diff --check | Aprovado |
| Verificação preliminar de credenciais | Aprovada |

A homologação técnica final obteve 25 de 25 critérios aprovados.

A cobertura percentual dos testes não foi medida.
A verificação de credenciais não substitui uma auditoria
especializada de segurança.

[Retornar ao README principal](../README.md)
