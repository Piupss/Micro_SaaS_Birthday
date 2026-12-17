# Migração / Setup do projeto

Site de 15 anos (landing page + RSVP + painel admin em `/admin`).

## Dependências

- Node.js 20+ e npm (gerenciador oficial do projeto; o lockfile é o `package-lock.json`).
- Principais pacotes: React 19, Vite, Tailwind CSS 4, react-router-dom, `@supabase/supabase-js`,
  motion, lucide-react, qrcode.react, canvas-confetti.
- Banco e autenticação: um projeto Supabase (tabelas de RSVP, presentes, galeria, convidados
  autorizados e configurações, com RLS ativado).

## Variáveis de ambiente

Definidas em `.env` (local, ignorado pelo Git) e nas Environment Variables do projeto na Vercel.
Use `.env.example` como modelo.

| Variável | De onde vem |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → chave `anon` (pública). Nunca usar `service_role` no front |
| `APP_URL` | URL do site (local: `http://localhost:3000`) |

Sem as variáveis do Supabase, o painel `/admin` só abre em desenvolvimento (`npm run dev`).
Em produção ele fica indisponível.

## Como rodar

```bash
npm install
cp .env.example .env   # preencha os valores
npm run dev            # http://localhost:3000
npm run build          # gera dist/
npm run lint           # checagem de tipos (tsc --noEmit)
```

## Supabase (checklist)

- Desabilitar signups públicos em Authentication → Providers → Email (o admin é criado
  manualmente em Authentication → Users).
- Conferir as políticas RLS: anônimos só podem inserir/consultar o necessário para o RSVP;
  leitura geral, edição e exclusão apenas para `authenticated`.

## Windows

- Instale Node.js LTS (nodejs.org) e Git for Windows.
- No PowerShell: `copy .env.example .env`, edite o `.env` e rode `npm install` e `npm run dev`.
- O `.gitattributes` força final de linha LF; se o Git perguntar, mantenha `core.autocrlf` em
  `false` ou `input`.
- O script `clean` do `package.json` usa `rm -rf` e não funciona no PowerShell; apague a pasta
  `dist` manualmente.

## Deploy

O deploy é feito pela integração da Vercel com o GitHub: a cada push no branch `main`, a Vercel
roda `npm install` e `npm run build` e publica. Não depende de nenhuma máquina local.
As variáveis de ambiente ficam configuradas no painel da Vercel.
