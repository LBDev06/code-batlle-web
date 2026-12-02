<div align="center">

# ⚔️ Code Battle

**Duelos 1v1 de algoritmos em tempo real com ranking ELO e revisão de soluções lado a lado.**

[![Next.js](https://img.shields.io/badge/Next.js-15.3-131416?style=for-the-badge&logo=next.js&logoColor=F0F2F5)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-131416?style=for-the-badge&logo=react&logoColor=4C7EFF)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-131416?style=for-the-badge&logo=typescript&logoColor=4C7EFF)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-131416?style=for-the-badge&logo=tailwindcss&logoColor=2ECC8F)](https://tailwindcss.com/)
[![Monaco Editor](https://img.shields.io/badge/Monaco_Editor-IDE-131416?style=for-the-badge&logo=visualstudiocode&logoColor=A47CF3)](https://microsoft.github.io/monaco-editor/)
[![Vitest](https://img.shields.io/badge/Vitest-Testing-131416?style=for-the-badge&logo=vitest&logoColor=EAB34B)](https://vitest.dev/)

<p>
  <a href="#-funcionalidades">Funcionalidades</a> •
  <a href="#-como-executar">Como Executar</a> •
  <a href="#-regras--sistema-elo">Regras & ELO</a> •
  <a href="#-arquitetura">Arquitetura</a> •
  <a href="#-contrato-backend">Contrato Backend</a> •
  <a href="#-scripts">Scripts</a>
</p>

</div>

---

## ✨ Sobre o Projeto

O **Code Battle** é uma aplicação web de programação competitiva onde desenvolvedores se enfrentam em **duelos 1v1 em tempo real**. Resolva o mesmo desafio algorítmico contra um oponente, acompanhe o progresso dos casos de teste ao vivo em barras estilo HP, troque reações rápidas na arena e compare ambas as soluções lado a lado ao final da partida.

O projeto foi construído com estética dark **Smoked Basalt & Architectural Studio** e conta com uma camada de serviços desacoplada que permite rodar **100% localmente em modo `mock`** (com oponente bot simulado, banco em memória e avaliador de código) ou conectar-se diretamente a um **backend real REST + WebSocket (`live`)** sem alterar nenhum componente de interface.

---

## 🚀 Funcionalidades

### ⚔️ Arena 1v1 em Tempo Real
- **Editor Profissional (Monaco Editor)** com syntax highlighting e suporte a **JavaScript**, **TypeScript** e **Python 3**.
- **Execução & Submissão separadas**: teste contra casos públicos de exemplo (`Testar`) ou envie para a suíte completa com casos ocultos (`Enviar`).
- **HUD Competitivo**: barras estilo HP acompanhando a porcentagem de testes aprovados de cada jogador, status do oponente em tempo real (`digitando`, `testando`, `enviando`, `desconectado`) e cronômetro sincronizado com alerta visual nos últimos 60 segundos.
- **Emotes Rápidos**: envie reações flutuantes (`GG`, `🔥`, `😅`, `🤔`, `👏`) com cooldown de 3 segundos.
- **Resiliência de Conexão**: overlay de contagem regressiva com janela de **60 segundos** para reconexão antes de aplicar W.O.

### 🎮 Modos de Jogo
- **Fila Rápida Ranqueada (`RANKED`)**: matchmaking por nível de dificuldade com tempos padronizados e impacto direto no rating ELO.
- **Salas Privadas (`PRIVATE`)**: crie salas amistosas com código e link de convite (ex.: `CB-7K9P`), personalize dificuldade e duração (5 a 90 minutos) e jogue sem alterar o ELO.

### 🔍 Revisão Pós-Partida
- Visualização **lado a lado** das duas soluções finais (`SolutionDiffViewer`) com linguagem escolhida, testes aprovados, número de submissões, tempo da melhor entrega e variação de ELO.

### 🏆 Ranking Global, ELO & Perfil
- **Leaderboard Global** paginado com destaque automático para a posição do jogador logado.
- **Perfil Completo**: upload de foto personalizada (JPEG, PNG, WebP ou GIF até 2 MB) com fallback para 6 avatares temáticos, bio, localização, usuário do GitHub, linguagem favorita, histórico de partidas, taxa de vitória e sequência de vitórias (atual e recorde).
- **Fluxo Completo de Autenticação**: cadastro, login por username ou e-mail, recuperação e redefinição de senha com validação via **React Hook Form + Zod**.

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia | Uso no Projeto |
| :--- | :--- | :--- |
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router) | Roteamento por grupos `(auth)` e `(app)`, layouts e SSR/CSR |
| **UI & Core** | [React 19](https://react.dev/) + [TypeScript 5.8](https://www.typescriptlang.org/) | Componentes tipados e estado de sessão |
| **Estilização** | [Tailwind CSS 4](https://tailwindcss.com/) | Tokens semânticos, animações fluídas e responsividade |
| **Editor de Código** | [@monaco-editor/react](https://github.com/suren-atoyan/monaco-react) | Experiência de IDE dentro da arena de batalha |
| **Formulários & Validação** | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) | Validação tipada de autenticação, salas e perfil |
| **Testes** | [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) | Testes unitários, de serviços, telas e cobertura V8 |
| **Tipografia** | `Bricolage Grotesque`, `DM Sans`, `JetBrains Mono` | Hierarquia visual entre display, corpo e código |

---

## ⚡ Como Executar

### Pré-requisitos
- **Node.js** `20+`
- **npm** `10+`

### Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/LBDev06/code-batlle-web.git
cd code-batlle-web

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env.local

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse **[http://localhost:3000](http://localhost:3000)** no navegador.

> [!TIP]
> Por padrão, `NEXT_PUBLIC_API_MODE=mock` já vem configurado. Você pode testar toda a experiência — login, fila ranqueada com bot, salas privadas, arena 1v1, revisão pós-partida, ranking e edição de perfil — sem precisar subir um backend externo.

### 🧪 Dados de Demonstração (Modo `mock`)

| Recurso | Valor para Teste |
| :--- | :--- |
| **Usuário Demo** | `pixel_dev` ou `dev@codebattle.dev` |
| **Senha Demo** | `Battle123` |
| **Sala Privada Pronta** | Código `CB-7K9P` (`/room/CB-7K9P`) |
| **Token de Reset de Senha** | `CB-RESET-2026` |

<details>
<summary><strong>📚 Desafios incluídos no simulador local</strong></summary>

| Dificuldade | Desafios Disponíveis |
| :--- | :--- |
| 🟢 **Fácil** | Soma de Dois Números · Palíndromo Válido |
| 🟡 **Médio** | Parênteses Balanceados · Maior Substring Sem Repetição |
| 🔴 **Difícil** | Troco Mínimo de Moedas · Água da Chuva Retida |

</details>

---

## ⚙️ Variáveis de Ambiente

Copie `.env.example` para `.env.local` e ajuste conforme o ambiente:

| Variável | Padrão | Descrição |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_MODE` | `mock` | Alterna entre `mock` (simulador local completo) e `live` (backend real). |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | URL base das requisições REST quando em modo `live`. |
| `NEXT_PUBLIC_WS_URL` | `ws://localhost:4000/battle` | Endpoint WebSocket do namespace `/battle` quando em modo `live`. |

---

## 📐 Regras & Sistema ELO

### Dificuldades & Duração Ranqueada

| Dificuldade | Tempo (Ranqueada) | Foco dos Desafios |
| :--- | :---: | :--- |
| **Fácil** (`EASY`) | `15 min` | Estruturas básicas, arrays e lógica direta |
| **Médio** (`MEDIUM`) | `25 min` | Hash maps, janelas deslizantes, pilhas e ordenação |
| **Difícil** (`HARD`) | `40 min` | Programação dinâmica, grafos e otimização avançada |

### Critérios de Encerramento e Desempate
1. **Vitória Imediata (`SOLVED`)**: primeiro jogador a atingir `100%` dos casos de teste.
2. **Tempo Esgotado (`TIMEOUT`)**:
   - Maior número de testes aprovados;
   - Em caso de empate (> 0 testes), vence quem atingiu a marca em menor tempo;
   - Persistindo o empate, menor número de submissões ou **Empate**.
3. **Desistência (`FORFEIT`)**: o adversário vence imediatamente.
4. **W.O. por Desconexão (`WALKOVER`)**: após `60s` desconectado sem retorno.

### Patentes & Rating ELO

O cálculo ranqueado usa fórmula ELO padrão com fator $K = 32$ e pontuação inicial de `1200` ELO:

| Patente | Faixa de ELO |
| :--- | :---: |
| 🟣 **Mestre Pixel** | `2000+` |
| 🔵 **Diamante** | `1750 – 1999` |
| 🟢 **Platina** | `1500 – 1749` |
| 🟡 **Ouro** | `1300 – 1499` |
| ⚪ **Prata** | `1100 – 1299` |
| 🔴 **Bronze** | `0 – 1099` |

---

## 🏗️ Arquitetura

```mermaid
flowchart LR
    UI["App Router & Components<br/>(Landing, Lobby, Arena, Review, Profile)"]
    State["Hooks & Session Store<br/>(useBattleSession, useBattleTimer)"]
    Domain["Domain Layer<br/>(ELO, Regras, Schemas, Languages)"]
    Services["Services Layer<br/>(Auth, Lobby, Profile, BattleSocket)"]
    Mock["Mock Engine<br/>(In-Memory DB + Bot + Evaluator)"]
    Live["Backend Real<br/>(REST API + WebSocket /battle)"]

    UI --> State
    UI --> Domain
    State --> Services
    Services -->|NEXT_PUBLIC_API_MODE=mock| Mock
    Services -->|NEXT_PUBLIC_API_MODE=live| Live
```

### Estrutura de Diretórios

```text
code-battle-web/
├── docs/
│   └── backend-contract.md     # Especificação completa da API REST + WebSocket
└── src/
    ├── app/
    │   ├── (auth)/             # login, register, forgot-password, reset-password
    │   ├── (app)/              # lobby, room/[code], battle/[id], match/[id], leaderboard, profile
    │   ├── globals.css         # Tokens de cor (Smoked Basalt), animações e utilitários
    │   ├── layout.tsx          # Fontes Google e SessionProvider
    │   └── page.tsx            # Landing page com preview interativo da arena
    ├── components/
    │   ├── arena/              # BattleArenaView, CodeEditor, BattleHUD, TestConsole, EmoteTray...
    │   ├── layout/             # Navbar e AuthGuard
    │   ├── lobby/              # PrivateRoomView
    │   ├── match/              # MatchReviewView e SolutionDiffViewer
    │   ├── profile/            # ProfilePhotoUploader e ProfileInsightsGrid
    │   └── ui/                 # Design system base (Button, Card, Modal, Badge, HpProgressBar...)
    ├── domain/                 # Regras de batalha, cálculo ELO, schemas Zod, registro de linguagens
    ├── hooks/                  # useBattleSession e useBattleTimer
    ├── mocks/                  # Banco em memória, problemas e simulador de bot oponente
    ├── services/               # Clientes REST e WebSocket com chaveamento mock/live
    ├── stores/                 # Contexto global de autenticação e sessão
    └── types/                  # Contratos TypeScript compartilhados
```

### Rotas da Aplicação

| Rota | Descrição |
| :--- | :--- |
| `/` | Landing page com preview interativo da arena e Top 5 do ranking |
| `/login` · `/register` | Autenticação e criação de conta |
| `/forgot-password` · `/reset-password` | Fluxo de recuperação de senha |
| `/lobby` | Hub principal: fila rápida ranqueada e criação/entrada em salas privadas |
| `/room/[code]` | Sala de espera privada com configuração de partida e estado de pronto |
| `/battle/[id]` | Arena 1v1 em tempo real com Monaco Editor e console de testes |
| `/match/[id]` | Revisão pós-partida com comparador de soluções lado a lado |
| `/leaderboard` | Classificação global paginada por ELO |
| `/profile` | Edição de perfil, foto, segurança, estatísticas e histórico de partidas |

### Extensibilidade de Linguagens
A arena segue o princípio Aberto/Fechado (OCP) através do registro centralizado [`LANGUAGE_REGISTRY`](src/domain/languages.ts). Para adicionar novas linguagens no futuro (como Go, Rust, Java ou C++), basta registrar uma nova definição de linguagem e os respectivos templates.

---

## 🔌 Contrato Backend

Toda a comunicação esperada para conectar um servidor real está documentada em detalhes — incluindo payloads, códigos HTTP, upload de avatar e eventos WebSocket do namespace `/battle` — em:

👉 **[docs/backend-contract.md](./docs/backend-contract.md)**

---

## 📜 Scripts

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento Next.js (`localhost:3000`) |
| `npm run build` | Gera o build otimizado de produção |
| `npm run start` | Sobe o servidor de produção após o build |
| `npm run lint` | Executa a análise estática com ESLint |
| `npm run typecheck` | Valida tipagem TypeScript sem emitir arquivos (`tsc --noEmit`) |
| `npm run test` | Executa toda a suíte de testes automatizados com Vitest |
| `npm run test:watch` | Executa os testes em modo interativo (watch) |
| `npm run test:coverage` | Gera o relatório de cobertura de testes (V8 + HTML em `coverage/`) |

---

<div align="center">
  <sub>Feito para desenvolvedores que gostam de algoritmos sob pressão. ⚔️</sub>
</div>
