# Ferlita XP

Um Windows XP retrô em React + Vite + TypeScript + Framer Motion.

## Rodar

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # typecheck + build em dist/
npm run preview
```

Requer Node >= 22.12.

## Estrutura

```
public/                 arquivos estáticos (avatars/, photos/, assets/game/)
src/
  config/site.ts        nome, avatar, dica e hash da senha
  lib/                  asset() (caminhos p/ GitHub Pages) e verifyPassword()
  components/           Avatar (placeholder da Kuromi), UnderConstruction
  features/
    login/              LoginScreen, WelcomeScreen
    desktop/            Desktop, XpWindow, Taskbar, StartMenu, useWindowManager
  apps/
    registry.tsx        <- ÚNICO lugar para plugar conteúdo novo
    types.ts            contrato AppDefinition
    readme/ gallery/ catos/ plaulist/ msn/ superMigas/
```

## Como adicionar conteúdo

1. Crie `src/apps/meu-app/MeuApp.tsx`.
2. Registre em `src/apps/registry.tsx` (`id`, `title`, `icon`, `component`).

Ícone, item do menu Iniciar, janela e botão na barra de tarefas aparecem sozinhos.

- **Fotos:** coloque em `public/photos/` e liste em `PHOTOS` (`src/apps/gallery/GalleryApp.tsx`).
- Use sempre `asset('photos/x.jpg')` de `src/lib/asset.ts` para referenciar arquivos de `public/`.

## Trocar a senha

A senha não está em texto puro: `src/config/site.ts` guarda um hash PBKDF2-SHA256.
Para gerar outro:

```bash
python3 -c "import hashlib;print(hashlib.pbkdf2_hmac('sha256', b'NOVA_SENHA', b'fefeandbixinha-4ever', 100000, 32).hex())"
```

Cole o resultado em `PASSWORD_CHECK.hashHex`. Lembre: em site estático isso é só uma brincadeira, não
segurança real. Não coloque nada sensível no repositório.

## Deploy no GitHub Pages

O `vite.config.ts` usa `base: './'` (caminhos relativos), então funciona com qualquer nome de repo.

1. Crie o repositório no GitHub e faça push da branch `main`.
2. Em **Settings > Pages > Build and deployment > Source**, escolha **GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` publica a cada push.
4. URL: `https://<usuario>.github.io/<repo>/` — é essa que vai no QR Code.

Não use roteador por URL (BrowserRouter); a navegação é por estado, o que evita 404 no Pages.
