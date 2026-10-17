# Convite de 15 Anos — Pietra Leticia Berlanda Barreto

Uma landing page premium, responsiva e pronta para produção para o aniversário de 15 anos da debutante **Pietra Leticia Berlanda Barreto**, combinando estética de conto de fadas moderno (rosa choque, rosa claro e toques dourados) com um sistema robusto de RSVP e painel administrativo protegido via Supabase.

---

### Decisões Confirmadas com o Usuário

> [!IMPORTANT]
> - **Data & Local**: Configuráveis e editáveis diretamente na área administrativa, com valores padrão elegantes (ex: 15 de Novembro de 2026 às 20h00).
> - **Lista de Presentes**: Apresentação de sugestões selecionadas para o convidado escolher durante o RSVP, sem chave PIX.
> - **Acesso Administrativo**: Exclusivo via Supabase Auth (e-mail e senha) na rota `/admin`, com painel de estatísticas, busca, edição manual, exportação CSV e gerenciador de presentes.

---

## 1. Visão Geral & Conceito

- **Propósito**: Encantar os convidados com um convite digital de alto padrão (mobile-first para links de WhatsApp), permitindo confirmação rápida de presença (RSVP) com controle estrito de duplicidade por celular, limite de até 5 membros por família, escolha de presente, detalhes do evento e envio de fotos para pasta compartilhada do Google Drive via QR Code.
- **Público-Alvo**: Amigos, familiares e convidados da Pietra, além dos pais e cerimonialistas que gerenciam a lista de confirmações.
- **Diferencial**: Visual refinado e romântico sem poluição visual ("anti-slop"), tipografia serifada de luxo com sans-serif legível, animações suaves e arquitetura modular em React + TypeScript + Tailwind CSS pronta para deploy em produção no Vercel/Netlify/Cloud Run conectado ao Supabase.

---

## 2. Experiência do Usuário & Identidade Visual

### Fluxo de Navegação (Página Pública)
1. **Hero / Capa**:
   - Título e monograma refinado com o nome da Pietra Leticia Berlanda Barreto.
   - Frase marcante: *"Uma noite inesquecível de conto de fadas e celebração"*.
   - Contagem regressiva em tempo real (Dias, Horas, Minutos, Segundos).
   - Card fotográfico da debutante com efeito sutil de brilho e moldura dourada.
   - Botão de ação primário: *"Confirmar Presença"* (rolagem suave até a seção de RSVP).
2. **Sobre a Debutante**:
   - Mensagem carinhosa e citação inspiradora, destacando a transição para os 15 anos e o carinho pelos amigos e família.
3. **Galeria de Fotos**:
   - Grade elegante e fluida de momentos especiais com visualizador lightbox interativo ao clicar.
4. **Detalhes do Evento**:
   - Cards informativos: Data, Horário, Local/Espaço, Endereço com botão "Abrir no Waze / Google Maps".
   - Mapa incorporado interativo (Google Maps).
   - Dress Code com orientações visuais (Traje de Gala / Esporte Fino).
   - Informações úteis: Estacionamento, pontualidade e recepção.
5. **Lista de Sugestões de Presentes**:
   - Vitrine de presentes sugeridos com indicador de presentes já escolhidos ou disponíveis.
6. **Confirmação de Presença (RSVP) — O Núcleo do Sistema**:
   - Nome completo do responsável da família.
   - Telefone celular com máscara brasileira: `(XX) XXXXX-XXXX`.
   - Adição dinâmica de 1 a 5 convidados (com botão estilizado `+ Adicionar Convidado` que se oculta ao atingir 5).
   - Seleção da sugestão de presente preferida.
   - Campo opcional de observações / restrições alimentares.
   - **Validação de Duplicidade em Tempo Real**: Checagem automática do celular no Supabase. Caso já exista confirmação, exibe aviso amigável explicando que o número já confirmou para *[Nome]* e orientando a contatar a cerimonialista.
   - Modal de sucesso com celebração visual e agradecimento caloroso.
7. **Compartilhe as Fotos da Festa (Google Drive QR Code)**:
   - QR Code interativo e dinâmico gerado com `qrcode.react`.
   - Instruções para apontar a câmera do celular durante a festa.
   - Botão alternativo com link direto para o Google Drive.
8. **Rodapé**:
   - Mensagem de gratidão, monograma e créditos elegantes.

### Área Administrativa (`/admin`)
- Tela de login protegida por Supabase Auth (e-mail e senha).
- Dashboard com cartões de indicadores: Total de Famílias, Total de Pessoas Confirmadas, Presentes Selecionados.
- Tabela com busca em tempo real por nome do responsável ou telefone.
- Visualização detalhada dos acompanhantes e observações.
- Ações: Editar dados da família, remover confirmação (liberando o telefone) e exportar lista completa em formato CSV formatado para Excel.
- Aba de Gestão de Presentes e Configurações (edição da data/local do evento e URL do Google Drive).
- Painel com o script SQL completo e instruções para criar as tabelas no Supabase com um clique.

### Paleta de Cores & Tipografia
- **Paleta de Cores**:
  - Rosa Choque (*Hot Pink*): `#E6007E` / `#FF1493` (acentos primários, CTAs, monograma)
  - Rosa Pétala Suave: `#FFF0F5` / `#FDF2F8` / `#FCE7F3` (fundos estruturais, sutileza)
  - Ouro Champanhe (*Luxury Gold*): `#D4AF37` / `#C5A059` / `#F3E5AB` (bordas finas, detalhes, divisores)
  - Neutros: Branco puro `#FFFFFF`, carvão elegante `#1E293B` para legibilidade máxima.
- **Tipografia**:
  - Títulos & Destaques: `Cormorant Garamond` / `Playfair Display` (serifas clássicas de alta costura).
  - Textos & Formulários: `Plus Jakarta Sans` / `Inter` (sans-serif moderno, claro e sem fadiga visual).
  - Numerais de Contagem & Tabela: `font-mono tabular-nums`.

---

## 3. Decisões Arquiteturais & Boas Práticas

1. **Normalização do Celular**:
   - Armazenamento com dígitos puros (`DD9XXXXXXXX`) no banco para garantir unicidade estrita (`UNIQUE INDEX`) no Supabase, independentemente da formatação digitada.
2. **Resiliência e Demonstração Imediata**:
   - O cliente Supabase detecta automaticamente se as chaves `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` estão presentes no `.env`. Se ainda não estiverem configuradas, o sistema opera em modo de demonstração local sincronizado, permitindo testar o fluxo de confirmação e o painel admin imediatamente no preview, enquanto exibe o assistente de conexão com Supabase.
3. **Segurança no Backend & RLS**:
   - Fornecimento de script SQL com Row Level Security (RLS) configurado: inserção e leitura de checagem liberada para convidados (anon), enquanto visualização irrestrita, exclusão e edição ficam reservadas para o usuário autenticado (`authenticated`).

---

## 4. Arquitetura Técnica & Modelo de Dados

### Diagrama de Componentes & Fluxo de Dados

```
┌──────────────────────────────────────────────────────────────┐
│                        React Router                          │
├──────────────────────────────┬───────────────────────────────┤
│    Rota Pública: "/"         │    Rota Privada: "/admin"     │
│                              │                               │
│  ┌────────────────────────┐  │  ┌─────────────────────────┐  │
│  │ Hero & Countdown       │  │  │ Supabase Auth Guard     │  │
│  ├────────────────────────┤  │  ├─────────────────────────┤  │
│  │ Sobre a Debutante      │  │  │ Dashboard KPIs          │  │
│  ├────────────────────────┤  │  ├─────────────────────────┤  │
│  │ Galeria de Fotos       │  │  │ Tabela de Confirmações  │  │
│  ├────────────────────────┤  │  │ (Filtro, Edição, CSV)   │  │
│  │ Detalhes & Google Maps │  │  ├─────────────────────────┤  │
│  ├────────────────────────┤  │  │ Gerenciador de Presentes│  │
│  │ Lista de Presentes     │  │  ├─────────────────────────┤  │
│  ├────────────────────────┤  │  │ Configurações & SQL     │  │
│  │ Form RSVP (1-5 nomes)  │  │  └─────────────────────────┘  │
│  ├────────────────────────┤  │                               │
│  │ QR Code Google Drive   │  │                               │
│  ├────────────────────────┤  │                               │
│  │ Rodapé & Agradecimento │  │                               │
│  └───────────┬────────────┘  │                               │
└──────────────┼───────────────────────────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────────────────────────┐
│                    Camada de Dados                           │
│   (lib/supabaseClient.ts & services/rsvpService.ts)          │
│                                                              │
│   • Tabela `rsvps` (celular único, responsável, convidados)  │
│   • Tabela `gifts` (lista de sugestões e status)             │
│   • Tabela `event_settings` (data, local, link Drive)        │
└──────────────────────────────────────────────────────────────┘
```

### Esquema do Banco de Dados no Supabase (SQL)

```sql
-- Tabela de Confirmações de Presença
CREATE TABLE IF NOT EXISTS public.rsvps (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  responsavel_nome TEXT NOT NULL,
  celular TEXT NOT NULL UNIQUE,
  convidados JSONB NOT NULL DEFAULT '[]'::jsonb,
  presente_id UUID REFERENCES public.gifts(id),
  presente_nome TEXT,
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Tabela de Sugestões de Presentes
CREATE TABLE IF NOT EXISTS public.gifts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  categoria TEXT DEFAULT 'Geral',
  reservado_por_celular TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Tabela de Configurações do Evento
CREATE TABLE IF NOT EXISTS public.event_settings (
  id TEXT PRIMARY KEY DEFAULT 'pietra15',
  debutante_nome TEXT DEFAULT 'Pietra Leticia Berlanda Barreto',
  data_evento TIMESTAMPTZ DEFAULT '2026-11-15T20:00:00-03:00',
  local_nome TEXT DEFAULT 'Espaço Jardins Real',
  endereco TEXT DEFAULT 'Av. das Flores, 1500 - Salão Nobre',
  google_maps_url TEXT,
  google_drive_url TEXT DEFAULT 'https://drive.google.com',
  dress_code TEXT DEFAULT 'Traje Passeio Completo / Gala'
);
```
