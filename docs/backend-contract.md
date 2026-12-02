# Contrato Backend — Code Battle API (REST + WebSocket)

Este documento especifica os contratos **REST** e **WebSocket** esperados pelo frontend `code-battle-web`.
Toda a camada `src/services/` do frontend foi projetada contra estas interfaces para permitir alternar entre modo `mock` e `live` via variáveis de ambiente sem alterações nos componentes de interface.

---

## 1. Configuração de Ambiente

| Variável | Exemplo | Descrição |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_MODE` | `mock` \| `live` | Define se os serviços utilizam o simulador local ou a API real. |
| `NEXT_PUBLIC_API_URL` | `https://api.codebattle.dev` | URL base para chamadas REST. |
| `NEXT_PUBLIC_WS_URL` | `wss://api.codebattle.dev/battle` | Endpoint WebSocket para fila, salas privadas e arena 1v1. |

---

## 2. Convenções Gerais (REST)

- **Content-Type**: `application/json; charset=utf-8`
- **Autenticação**: Header `Authorization: Bearer <accessToken>` (ou cookie HttpOnly equivalente configurado com `credentials: 'include'`).
- **Formato Padrão de Erro**:

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Mensagem legível em PT-BR para exibição ao usuário",
  "fieldErrors": {
    "username": "Este nome de usuário já está em uso"
  }
}
```

---

## 3. Endpoints REST

### 3.1 Autenticação (`/api/auth`)

#### `POST /api/auth/register`
Cria uma nova conta de usuário. Valida unicidade de `username` (case-insensitive) e `email`.

- **Request**:
```json
{
  "username": "pixel_dev",
  "email": "dev@example.com",
  "password": "StrongPassword123"
}
```
- **Response (`201 Created`)**:
```json
{
  "accessToken": "jwt...",
  "user": {
    "id": "usr_01",
    "username": "pixel_dev",
    "email": "dev@example.com",
    "avatarId": "cyber-knight",
    "avatarUrl": null,
    "bio": "",
    "favoriteLanguage": "typescript",
    "location": "São Paulo, BR",
    "githubUsername": "pixel-dev",
    "elo": 1200,
    "stats": {
      "wins": 0,
      "losses": 0,
      "draws": 0,
      "totalMatches": 0,
      "winRate": 0,
      "currentWinStreak": 0,
      "bestWinStreak": 0
    },
    "createdAt": "2026-01-01T12:00:00.000Z"
  }
}
```

#### `POST /api/auth/login`
Autentica via `username` **ou** `email` no campo `identifier`.

- **Request**:
```json
{
  "identifier": "pixel_dev",
  "password": "StrongPassword123"
}
```
- **Response (`200 OK`)**: Mesmo payload de `register` (`accessToken` + `user`).

#### `POST /api/auth/logout`
Encerra a sessão atual / revoga refresh token.
- **Response (`204 No Content`)**

#### `POST /api/auth/forgot-password`
Dispara e-mail com token/código de recuperação de senha. Sempre retorna `200 OK` para não enumerar contas.
- **Request**: `{ "email": "dev@example.com" }`
- **Response (`200 OK`)**: `{ "message": "Se o e-mail existir, enviamos as instruções de recuperação." }`

#### `POST /api/auth/reset-password`
Redefine a senha utilizando token recebido por e-mail.
- **Request**:
```json
{
  "token": "reset-token-xyz",
  "newPassword": "NewStrongPassword123"
}
```
- **Response (`200 OK`)**: `{ "message": "Senha redefinida com sucesso." }`

---

### 3.2 Usuário & Perfil (`/api/users`)

#### `GET /api/users/me`
Retorna perfil autenticado, ELO atual e estatísticas agregadas.
- **Response (`200 OK`)**: Objeto `UserProfile`.

#### `PATCH /api/users/me`
Atualiza dados do perfil (`username`, `email` de recuperação, `avatarId`, `bio`, `favoriteLanguage`, `location`, `githubUsername`).
- **Request**:
```json
{
  "username": "pixel_dev_pro",
  "email": "novo@example.com",
  "avatarId": "neon-mage",
  "bio": "Focado em grafos, DP e duelos 1v1.",
  "favoriteLanguage": "typescript",
  "location": "São Paulo, BR",
  "githubUsername": "pixel-dev"
}
```
- **Response (`200 OK`)**: Objeto `UserProfile` atualizado.

#### `POST /api/users/me/avatar`
Envia uma foto de perfil personalizada (`multipart/form-data`, campo `avatar`). Aceita `image/jpeg`, `image/png`, `image/webp` e `image/gif` até `2 MB`.
- **Response (`200 OK`)**: Objeto `UserProfile` atualizado com `avatarUrl`.

#### `DELETE /api/users/me/avatar`
Remove a foto de perfil personalizada e retorna ao avatar padrão (`avatarId`).
- **Response (`200 OK`)**: Objeto `UserProfile` atualizado com `avatarUrl: null`.

#### `PATCH /api/users/me/password`
Altera a senha do usuário autenticado (exige validação da senha atual).
- **Request**:
```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewStrongPassword123"
}
```
- **Response (`200 OK`)**: `{ "message": "Senha atualizada com sucesso." }`

---

### 3.3 Ranking Global (`/api/leaderboard`)

#### `GET /api/leaderboard?page=1&limit=20`
Retorna classificação global paginada ordenada por `elo DESC`, além da entrada do usuário autenticado (quando aplicável).

- **Response (`200 OK`)**:
```json
{
  "items": [
    {
      "rank": 1,
      "userId": "usr_top1",
      "username": "algo_master",
      "avatarId": "retro-crown",
      "elo": 2180,
      "wins": 84,
      "losses": 19,
      "draws": 4,
      "winRate": 78.5
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 142,
  "totalPages": 8,
  "currentUserEntry": {
    "rank": 14,
    "userId": "usr_01",
    "username": "pixel_dev",
    "avatarId": "cyber-knight",
    "elo": 1420,
    "wins": 18,
    "losses": 11,
    "draws": 2,
    "winRate": 58.1
  }
}
```

---

### 3.4 Salas Privadas (`/api/rooms`)

#### `POST /api/rooms`
Cria uma sala privada amistosa (sem impacto no ELO).

- **Request**:
```json
{
  "difficulty": "MEDIUM",
  "durationMinutes": 25
}
```
- **Response (`201 Created`)**:
```json
{
  "code": "CB-7K9P",
  "inviteUrl": "https://codebattle.dev/room/CB-7K9P",
  "hostId": "usr_01",
  "difficulty": "MEDIUM",
  "durationMinutes": 25,
  "status": "WAITING",
  "players": [
    {
      "userId": "usr_01",
      "username": "pixel_dev",
      "avatarId": "cyber-knight",
      "elo": 1420,
      "isHost": true,
      "isReady": true
    }
  ],
  "createdAt": "2026-01-01T12:00:00.000Z"
}
```

#### `GET /api/rooms/:code`
Consulta estado e configurações atuais de uma sala privada antes de ingressar.
- **Response (`200 OK`)**: Objeto `PrivateRoom`.

---

### 3.5 Partidas & Revisão Pós-Partida (`/api/matches`)

#### `GET /api/matches/history?page=1&limit=10`
Lista paginada de partidas encerradas do usuário autenticado.

- **Response (`200 OK`)**:
```json
{
  "items": [
    {
      "id": "match_001",
      "mode": "RANKED",
      "difficulty": "MEDIUM",
      "problemTitle": "Soma de Dois Números",
      "opponentUsername": "byte_ninja",
      "opponentElo": 1455,
      "outcome": "WIN",
      "reason": "SOLVED",
      "eloDelta": 18,
      "durationSeconds": 412,
      "playedAt": "2026-01-01T14:30:00.000Z"
    }
  ],
  "page": 1,
  "limit": 10,
  "total": 31,
  "totalPages": 4
}
```

#### `GET /api/matches/:id`
Detalhes completos da partida para a tela de revisão pós-partida, incluindo **as duas soluções finais** (lado a lado).

- **Response (`200 OK`)**:
```json
{
  "id": "match_001",
  "mode": "RANKED",
  "difficulty": "MEDIUM",
  "reason": "SOLVED",
  "winnerId": "usr_01",
  "startedAt": "2026-01-01T14:23:08.000Z",
  "finishedAt": "2026-01-01T14:30:00.000Z",
  "durationLimitSeconds": 1500,
  "problem": { "...": "Objeto Problem completo" },
  "players": [
    {
      "userId": "usr_01",
      "username": "pixel_dev",
      "avatarId": "cyber-knight",
      "eloBefore": 1402,
      "eloDelta": 18,
      "passedTests": 10,
      "totalTests": 10,
      "submissionsCount": 2,
      "bestSubmissionElapsedSeconds": 412,
      "finalLanguage": "typescript",
      "finalCode": "export function solve(...) { ... }"
    },
    {
      "userId": "usr_02",
      "username": "byte_ninja",
      "avatarId": "pixel-ghost",
      "eloBefore": 1455,
      "eloDelta": -18,
      "passedTests": 7,
      "totalTests": 10,
      "submissionsCount": 3,
      "bestSubmissionElapsedSeconds": 390,
      "finalLanguage": "python",
      "finalCode": "def solve(...): ..."
    }
  ]
}
```

---

## 4. Contrato WebSocket (Namespace `/battle`)

Conexão autenticada via token no handshake (`auth: { token }`).

### 4.1 Eventos Cliente → Servidor

| Evento | Payload | Descrição |
| :--- | :--- | :--- |
| `queue:join` | `{ difficulty: 'EASY' \| 'MEDIUM' \| 'HARD' }` | Entra na fila rápida ranqueada (15m / 25m / 40m). |
| `queue:leave` | `{}` | Cancela a busca na fila rápida. |
| `room:join` | `{ code: string }` | Entra no canal de uma sala privada. |
| `room:ready` | `{ code: string, isReady: boolean }` | Alterna estado de pronto na sala privada. |
| `room:update_config` | `{ code: string, difficulty: Difficulty, durationMinutes: number }` | Atualiza dificuldade/tempo da sala (apenas host). |
| `room:start` | `{ code: string }` | Inicia a partida privada (apenas host, com 2 jogadores prontos). |
| `battle:typing` | `{ matchId: string, isTyping: boolean }` | Sinaliza atividade de digitação (enviado com debounce). |
| `battle:run` | `{ matchId: string, language: SupportedLanguage, code: string }` | Executa o código contra casos públicos de exemplo. |
| `battle:submit` | `{ matchId: string, language: SupportedLanguage, code: string }` | Submete o código para a suíte completa (públicos + ocultos). |
| `battle:emote` | `{ matchId: string, emoteId: EmoteId }` | Envia reação rápida pixelada (`gg`, `fire`, `sweat`, `think`, `clap`). Cooldown mínimo: 3s. |
| `battle:forfeit` | `{ matchId: string }` | Desiste imediatamente da partida em andamento. |

### 4.2 Eventos Servidor → Cliente

| Evento | Payload | Descrição |
| :--- | :--- | :--- |
| `queue:matched` | `{ matchId: string, opponent: BattlePlayerBrief }` | Confirma encontro de oponente na fila rápida. |
| `room:updated` | `PrivateRoom` | Sincroniza estado da sala privada (jogadores, prontidão, config). |
| `battle:started` | `{ matchId, mode, difficulty, problem, startedAt, endsAt, durationLimitSeconds, players }` | Inicia a arena 1v1 sincronizada para ambos os jogadores. |
| `opponent:status` | `{ status: 'IDLE' \| 'TYPING' \| 'RUNNING' \| 'SUBMITTING' \| 'DISCONNECTED' }` | Atualiza indicador visual de atividade do adversário. |
| `opponent:progress` | `{ passedTests: number, totalTests: number, submissionsCount: number }` | Atualiza barra estilo HP de progresso do adversário. |
| `battle:run_result` | `{ status, results: TestCaseResult[], runtimeMs: number, stderr?: string }` | Resultado da execução nos casos públicos (`Testar`). |
| `battle:submit_result` | `{ status, passedTests, totalTests, failedCasePreview?, runtimeMs, stderr? }` | Resultado da submissão completa (`Enviar`). |
| `battle:emote` | `{ senderId: string, emoteId: EmoteId, sentAt: string }` | Exibe emote flutuante na arena. |
| `battle:reconnect_countdown` | `{ disconnectedUserId: string, remainingSeconds: number }` | Notifica queda de conexão com janela de 60s. Quando reconectado, envia `remainingSeconds: 0` com `cancelled: true`. |
| `battle:finished` | `{ matchId, reason, winnerId, eloDelta, matchSummaryUrl }` | Encerra a partida e libera revisão das duas soluções. |

---

## 5. Regras de Negócio & Critérios de Vitória

1. **Modos de Jogo**:
   - **Ranqueada (`RANKED`)**: tempos fixos por dificuldade (`EASY = 15 min`, `MEDIUM = 25 min`, `HARD = 40 min`). Altera ELO dos jogadores.
   - **Privada (`PRIVATE`)**: dificuldade e duração (5 a 90 min) configuráveis pelo host. Não altera ELO.
2. **Critérios de Encerramento e Desempate**:
   - **Vitória Imediata (`SOLVED`)**: primeiro jogador a atingir `100%` dos casos de teste (`passedTests === totalTests`).
   - **Tempo Esgotado (`TIMEOUT`)**:
     1. Maior número de testes aprovados (`passedTests`).
     2. Em caso de empate em testes aprovados (> 0): menor tempo decorrido até atingir aquela melhor marca (`bestSubmissionElapsedSeconds`).
     3. Se ambos empatarem novamente (ou 0 testes aprovados): menor número de submissões ou **Empate (`winnerId = null`)**.
   - **Desistência (`FORFEIT`)**: adversário vence imediatamente.
   - **W.O. por Desconexão (`WALKOVER`)**: após **60 segundos** contínuos desconectado sem reconexão, o jogador desconectado perde por W.O.
3. **Linguagens Suportadas no MVP**:
   - `javascript`, `typescript`, `python` — arquitetura extensível orientada a registro (`LANGUAGE_REGISTRY`).
