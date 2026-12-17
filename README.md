# Base de front-end: Vue 3 + TypeScript

Ponto de partida para aplicações web em **Vue 3, TypeScript e Tailwind CSS**. Só a estrutura: pastas organizadas, roteador, estado global, cliente HTTP, lint, testes e Docker. Não tem login nem telas prontas. Você começa daqui e adiciona o que o projeto precisa.

## Como usar

1. Clique em **Use this template** no GitHub (ou copie a pasta).
2. Troque o nome do projeto em `package.json`, `index.html` e `src/layouts/LayoutPadrao.vue`.
3. Rode e comece a criar.

## O que já vem

- Vue 3, TypeScript e Vite
- Tailwind CSS
- Vue Router (rota inicial e página 404)
- Pinia (estado global), instalado e registrado
- Cliente HTTP único (`src/api/client.ts`), com testes
- ESLint, Prettier e Vitest
- Dockerfile (nginx) e `vercel.json` para publicar

## Organização das pastas

```
base-front-vue/
├── src/
│   ├── main.ts              # inicia o app, Pinia e o roteador
│   ├── App.vue
│   ├── style.css            # Tailwind
│   ├── api/                 # tudo que fala com o back-end
│   │   └── client.ts        # fetch único: token, erros, 401
│   ├── assets/              # imagens e fontes
│   ├── components/
│   │   └── ui/              # componentes genéricos (botão, campo...)
│   ├── composables/         # lógica reutilizável (use...)
│   ├── layouts/             # estrutura das páginas (cabeçalho etc.)
│   ├── router/              # rotas
│   ├── stores/              # estado global (Pinia)
│   ├── types/               # tipos que espelham a API
│   └── views/               # uma tela por arquivo
├── public/                  # arquivos estáticos
├── Dockerfile  nginx.conf   # publicação com Docker
├── vercel.json              # publicação na Vercel
└── .env.example
```

Regra simples: **views** montam a tela, **components** são peças reutilizáveis, **stores** guardam o estado, e **api** é o único lugar que faz requisições.

## Como rodar

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

| Comando          | O que faz                              |
| ---------------- | -------------------------------------- |
| `npm run dev`    | Servidor de desenvolvimento            |
| `npm run build`  | Confere os tipos e gera a pasta `dist` |
| `npm run lint`   | Verifica o código com ESLint           |
| `npm run format` | Formata com Prettier                   |
| `npm test`       | Roda os testes                         |

## Como criar uma tela nova

1. Crie a tela em `src/views/`.
2. Registre a rota em `src/router/index.ts`.
3. Se falar com a API, crie as chamadas em `src/api/` (use `requisicao` do `client.ts`) e os tipos em `src/types/`.
4. Se precisar de estado compartilhado, crie uma store em `src/stores/`.

## Publicar

- **Vercel:** importe o repositório e defina `VITE_API_URL`. O `vercel.json` já cuida do redirecionamento das rotas.
- **Docker:** `docker build --build-arg VITE_API_URL=https://sua-api -t meu-front .`

## Ainda não incluído

Login e rotas protegidas, componentes de interface prontos e CI. Adicione conforme o projeto pedir.
