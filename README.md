# Fefe and Bixinha | 4ever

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
