# Documentação da arquitetura (Vue 3 + Router + PWA)

## Estrutura de pastas
```
front/
├── public/
│   ├── index.html            # Shell base; não colocar lógicas aqui
│   ├── manifest.json         # Metadados PWA (nome, cores, ícones)
│   ├── service-worker.js     # Cache offline e atualização imediata
│   └── icons/                # Ícones do app (192x192, 512x512)
├── src/
│   ├── assets/               # CSS global, imagens locais
│   │   └── images/           # Fotos usadas em telas (login, banners, etc.)
│   ├── components/           # Componentes reutilizáveis (botões, cards, modais)
│   ├── views/                # Páginas do app (ligadas a rotas)
│   ├── App.vue               # Layout/shell principal (header/footer/router-view)
│   ├── main.js               # Bootstrap Vue + Router + registro do SW
│   └── router.js             # Definição das rotas
├── package.json              # Scripts e dependências
├── babel.config.js           # Babel (preset do Vue CLI)
└── vue.config.js             # Config do devServer e PWA
```

## O que colocar em cada pasta
- **public/**: arquivos estáticos servidos sem build. Ajuste `index.html` se precisar meta tags globais. Em `manifest.json`, altere `name`, `short_name`, cores e `icons` conforme seu branding. Ícones ficam em `public/icons/` e são referenciados no manifest.
- **public/service-worker.js**: controla cache. Já está com `skipWaiting()` e `clients.claim()` para ativar rápido após mudanças. Ajuste `ASSETS_TO_CACHE` se adicionar estáticos públicos.
- **src/assets/**: estilos globais (`base.css`), imagens importadas por componentes. Importações de CSS globais acontecem em `main.js`.
- **src/assets/images/**: pasta dedicada para fotos e ilustrações usadas nas telas (login, banners, thumbnails). Importar via `import img from '@/assets/images/minha-foto.jpg'` ou usar com `<img :src=\"img\" />`.
- **src/components/**: componentes reutilizáveis e independentes de rota (ex.: `BaseButton.vue`, `NavBar.vue`). Não definem rotas; apenas UI lógica.
- **src/views/**: páginas mapeadas no roteador. Ex.: `HomeView.vue`, `AboutView.vue`. Cada rota aponta para uma view.
- **src/App.vue**: shell do app (topbar/footer) e `<RouterView />` para injetar a view atual.
- **src/router.js**: define rotas. Para adicionar página, crie nova view e registre rota aqui.
- **main.js**: cria o app, pluga o router e registra o service worker (quando disponível).

## Scripts principais
- `npm run dev` → inicia ambiente de desenvolvimento (hot reload).
- `npm run serve` → mesmo que dev (Vue CLI).
- `npm run build` → build de produção em `dist/`.
- `npm run lint` → checa lint.

## PWA e ícones
- Ícones atuais: `public/icons/icon-192x192.png` e `icon-512x512.png`. Substitua pelos seus mantendo nomes e dimensões.
- Atualize `theme_color` e `background_color` no `manifest.json` para casar com a marca.
- Depois de alterar SW/manifest, faça hard reload ou remova o service worker nas DevTools (Application > Service Workers) para forçar atualização.

## Como criar uma nova página
1. Criar `src/views/NovaPagina.vue`.
2. Adicionar rota em `src/router.js`:
   ```js
   { path: '/nova', name: 'Nova', component: () => import('./views/NovaPagina.vue') }
   ```
3. Adicionar link de navegação (ex.: em `App.vue`).

## Boas práticas rápidas
- Preferir componentes em `components/` para UI repetida.
- Manter CSS de página dentro da view ou em módulos; usar `scoped` quando fizer sentido.
- Evitar colocar lógica em `public/index.html`; use Vue.
- Para assets estáticos acessados via URL direta, use `public/`; para import via bundler, `src/assets/`.

## Onde personalizar para seu produto
- Branding: `manifest.json` (nome, cores), ícones em `public/icons/`.
- Layout global: `src/App.vue` e `src/assets/base.css`.
- Conteúdo inicial: `src/views/HomeView.vue`.
- Rotas/fluxos: `src/router.js` + novas views/components.
