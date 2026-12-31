# Orientações para agentes

## Onde trabalhar

- `src/components/`: interface e fluxo do treino; `src/App.tsx`: navegação e estado principal; `src/index.css`: estilos responsivos.
- `src/types/`, `src/data/`, `src/hooks/` e `src/utils/`: tipos do domínio, treinos predefinidos, hooks, cálculos, áudio e persistência local.
- `src/App.test.tsx` e `src/utils/*.test.ts`: testes; `src/test/setup.ts`: configuração do ambiente de teste.
- `public/`: manifesto, ícone e Service Worker da PWA; `docs/`: arquitetura e procedimentos de teste; `.github/workflows/deploy.yml`: validação e publicação.

## Comandos de validação

- `npm ci` instala as dependências conforme `package-lock.json`.
- `npm test` executa os testes Vitest uma vez (`vitest run`).
- `npm run build` executa `tsc -b` e o build Vite.
- `node --check public/sw.js` valida a sintaxe do Service Worker; o workflow de CI também executa esse comando.

## Convenções observadas

- Use React, TypeScript e CSS existentes; mantenha os tipos do domínio em `src/types/workout.ts` e os cálculos compartilhados em `src/utils/calculations.ts`.
- A persistência de treinos, histórico e preferência de som passa por `src/utils/storage.ts` e usa `localStorage`.
- O Service Worker é registrado apenas em produção (`src/main.tsx`). Para conferir o modo offline localmente, use `npm run build` seguido de `npm run preview`.
- O Vite usa a base `/TreadmillPro/`; preserve essa base ao alterar caminhos de recursos ou a PWA.
