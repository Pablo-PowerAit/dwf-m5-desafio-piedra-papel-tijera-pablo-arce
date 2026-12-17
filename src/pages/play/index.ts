import { getRoom, sendMove, nextRound } from "../../api";
import type { Room } from "../../api";
import type { Move } from "../../state";
import { navigate } from "../../router";

type GameMove = Exclude<Move, "">;

type MatchRoom = Room & {
  roundStartedAt?: number | null;
  nextRoundPlayers?: string[];
  rematchPlayers?: string[];
  matchWinnerId?: string | null;
  abandonedById?: string | null;
  lastResult?: {
    winnerId: string | null;
    moves: Record<string, GameMove>;
    timedOut?: boolean;
    forfeitedPlayerIds?: string[];
  };
};

const viteEnv = (
  import.meta as ImportMeta & {
    env?: Record<string, string | undefined>;
  }
).env;

const API_URL = viteEnv?.VITE_API_URL || "http://localhost:3001/api";
const CHOICE_TIME_MS = 5000;

const moveLabels: Record<GameMove, string> = {
  piedra: "✊ Piedra",
  papel: "✋ Papel",
  tijera: "✌️ Tijera",
};

const moveEmojis: Record<GameMove, string> = {
  piedra: "✊",
  papel: "✋",
  tijera: "✌️",
};

export function PlayPage(container: Element) {
  const roomId = localStorage.getItem("roomId");
  const playerId = localStorage.getItem("playerId");

  if (!roomId || !playerId) {
    container.textContent = "Faltan los datos de la sala.";
    return;
  }

  // Desde acá TypeScript sabe que ambos valores existen.
  const activeRoomId: string = roomId;
  const activePlayerId: string = playerId;

  container.innerHTML = `
    <main class="online-game">
      <h1>Piedra, Papel o Tijera</h1>
      <p id="round-count" class="round-count">Ronda 1/3</p>
      <p id="game-status" class="game-status" hidden></p>
      <p id="match-score" class="match-score"></p>

      <div id="countdown" class="countdown" hidden>5</div>

      <div id="move-buttons" class="hands">
        <button data-move="piedra" aria-label="Piedra">✊</button>
        <button data-move="papel" aria-label="Papel">✋</button>
        <button data-move="tijera" aria-label="Tijera">✌️</button>
      </div>

      <section id="battle-animation" class="battle-stage" hidden>
        <div id="top-hand" class="battle-hand battle-top"></div>
        <div id="bottom-hand" class="battle-hand battle-bottom"></div>
      </section>

      <section id="round-result" class="round-result" hidden>
        <h2 id="result-message"></h2>
        <p id="round-moves"></p>
        <p id="score" class="score"></p>
        <p id="match-winner" class="match-winner" hidden></p>

        <div class="result-actions">
          <button id="next-round" class="primary-button">
            Siguiente ronda, ¡a ver si ganás!
          </button>
          <button id="rematch" class="primary-button rematch-button" hidden>
            Volver a jugar
          </button>
        </div>
      </section>

      <section id="abandoned-panel" class="round-result abandoned-panel" hidden>
        <h2 id="abandoned-message"></h2>
      </section>

      <button id="exit-game" class="secondary-button exit-game">
        Abandonar partida
      </button>
    </main>
  `;

  const status = container.querySelector<HTMLElement>("#game-status");
  const roundCount = container.querySelector<HTMLElement>("#round-count");
  const countdown = container.querySelector<HTMLElement>("#countdown");
  const matchScore = container.querySelector<HTMLElement>("#match-score");
  const moveContainer = container.querySelector<HTMLElement>("#move-buttons");
  const moveButtons = container.querySelectorAll<HTMLButtonElement>(
    "#move-buttons button"
  );
  const battle = container.querySelector<HTMLElement>("#battle-animation");
  const topHand = container.querySelector<HTMLElement>("#top-hand");
  const bottomHand = container.querySelector<HTMLElement>("#bottom-hand");
  const resultPanel = container.querySelector<HTMLElement>("#round-result");
  const resultMessage = container.querySelector<HTMLElement>("#result-message");
  const roundMoves = container.querySelector<HTMLElement>("#round-moves");
  const score = container.querySelector<HTMLElement>("#score");
  const matchWinner = container.querySelector<HTMLElement>("#match-winner");
  const nextRoundButton =
    container.querySelector<HTMLButtonElement>("#next-round");
  const rematchButton =
    container.querySelector<HTMLButtonElement>("#rematch");
  const exitButton =
    container.querySelector<HTMLButtonElement>("#exit-game");
  const abandonedPanel =
    container.querySelector<HTMLElement>("#abandoned-panel");
  const abandonedMessage =
    container.querySelector<HTMLElement>("#abandoned-message");

  let activeDeadline = 0;
  let countdownTimer = 0;
  let timeoutSentForDeadline = 0;
  let animatedRound = -1;
  let animationFinished = false;
  let returningHome = false;

  function stopCountdown() {
    window.clearInterval(countdownTimer);
    countdownTimer = 0;
    activeDeadline = 0;
    if (countdown) countdown.hidden = true;
  }

  function showError(message: string) {
    if (!status) return;
    status.hidden = false;
    status.textContent = message;
  }

  function showAbandoned(room: MatchRoom) {
    stopCountdown();
    returningHome = true;

    if (moveContainer) moveContainer.hidden = true;
    if (battle) battle.hidden = true;
    if (resultPanel) resultPanel.hidden = true;
    if (exitButton) exitButton.hidden = true;
    if (abandonedPanel) abandonedPanel.hidden = false;

    const quitter = room.players.find(
      (player) => player.id === room.abandonedById
    );

    if (abandonedMessage) {
      abandonedMessage.textContent =
        room.abandonedById === activePlayerId
          ? "Abandonaste la partida. ¡Volviendo al inicio!"
          : `¡${quitter?.name || "Tu rival"} abandonó! No le dio para enfrentarte y salió corriendo 😂`;
    }

    window.setTimeout(() => navigate("/"), 2800);
  }

  async function reportTimeout() {
    try {
      const response = await fetch(
        `${API_URL}/rooms/${encodeURIComponent(activeRoomId)}/timeout`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerId: activePlayerId }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (data.error === "Todavía queda tiempo para elegir") {
          timeoutSentForDeadline = 0;
          stopCountdown();
          window.setTimeout(() => void refreshRoom(), 250);
          return;
        }

        throw new Error(data.error || "No se pudo cerrar la ronda.");
      }

      await refreshRoom();
    } catch (error) {
      timeoutSentForDeadline = 0;
      stopCountdown();

      if (error instanceof Error) showError(error.message);
      window.setTimeout(() => void refreshRoom(), 500);
    }
  }

  function startCountdown(room: MatchRoom) {
    if (!room.roundStartedAt) return;

    const deadline = room.roundStartedAt + CHOICE_TIME_MS;
    if (activeDeadline === deadline) return;

    stopCountdown();
    activeDeadline = deadline;

    const updateTimer = () => {
      const remaining = deadline - Date.now();
      const seconds = Math.max(0, Math.ceil(remaining / 1000));

      if (countdown) {
        countdown.hidden = false;
        countdown.textContent = String(seconds);
      }

      if (remaining <= 0) {
        window.clearInterval(countdownTimer);
        countdownTimer = 0;
        moveButtons.forEach((button) => (button.disabled = true));

        if (timeoutSentForDeadline !== deadline) {
          timeoutSentForDeadline = deadline;
          void reportTimeout();
        }

        return;
      }

      moveButtons.forEach((button) => {
        button.disabled = Boolean(room.moves[activePlayerId]);
      });
    };

    updateTimer();

    if (deadline > Date.now()) {
      countdownTimer = window.setInterval(updateTimer, 100);
    }
  }

  function showResult(room: MatchRoom) {
    const lastResult = room.lastResult;
    const roundWinner = room.players.find(
      (player) => player.id === lastResult?.winnerId
    );

    if (lastResult?.timedOut) {
      const forfeitedIds = lastResult.forfeitedPlayerIds || [];
      const forfeitedPlayers = room.players.filter((player) =>
        forfeitedIds.includes(player.id)
      );

      if (resultMessage) {
        resultMessage.textContent =
          forfeitedPlayers.length === 2
            ? "Los dos perdieron por tiempo. Ronda empatada."
            : `${forfeitedPlayers[0]?.name || "Un jugador"} perdió por tiempo. Punto para ${roundWinner?.name || "el rival"}.`;
      }
    } else if (resultMessage) {
      resultMessage.textContent = roundWinner
        ? `Ganó ${roundWinner.name}`
        : "¡Empate!";
    }

    if (roundMoves && lastResult) {
      roundMoves.textContent = room.players
        .map((player) => {
          const move = lastResult.moves[player.id];
          return `${player.name}: ${
            move ? moveLabels[move] : "No eligió a tiempo"
          }`;
        })
        .join(" — ");
    }

    if (score) {
      score.textContent = room.players
        .map(
          (player) => `${player.name}: ${room.scores[player.id] ?? 0} puntos`
        )
        .join(" | ");
    }

    const finished = room.status === "finished";
    const champion = room.players.find(
      (player) => player.id === room.matchWinnerId
    );
    const opponent = room.players.find(
      (player) => player.id !== activePlayerId
    );

    if (matchWinner) {
      matchWinner.hidden = !finished;
      matchWinner.textContent = !finished
        ? ""
        : champion
          ? `🏆 ¡${champion.name} ganó la partida!`
          : "🤝 La partida terminó empatada.";
    }

    if (nextRoundButton) {
      nextRoundButton.hidden = finished;
      const alreadyReady =
        room.nextRoundPlayers?.includes(activePlayerId) ?? false;
      nextRoundButton.disabled = alreadyReady;
      nextRoundButton.textContent = alreadyReady
        ? `Esperando a ${opponent?.name || "tu rival"}...`
        : "Siguiente ronda, ¡a ver si ganás!";
    }

    if (rematchButton) {
      rematchButton.hidden = !finished;
      const alreadyAsked =
        room.rematchPlayers?.includes(activePlayerId) ?? false;
      rematchButton.disabled = alreadyAsked;
      rematchButton.textContent = alreadyAsked
        ? `Esperando a ${opponent?.name || "tu rival"}...`
        : `Volver a jugar con ${opponent?.name || "tu rival"}`;
    }

    if (exitButton) {
      exitButton.textContent = finished
        ? "Volver al inicio"
        : "Abandonar partida";
    }

    if (resultPanel) resultPanel.hidden = false;
  }

  async function refreshRoom() {
    try {
      const room = (await getRoom(activeRoomId)) as MatchRoom;

      if (returningHome) return;

      if (status) {
        status.hidden = true;
        status.textContent = "";
      }

      if (room.status === "abandoned") {
        showAbandoned(room);
        return;
      }

      if (matchScore) {
        matchScore.textContent = room.players
          .map(
            (player) => `${player.name}: ${room.scores[player.id] ?? 0}`
          )
          .join("  ·  ");
      }

      if (roundCount) {
        const currentRound =
          room.status === "result" || room.status === "finished"
            ? room.round
            : Math.min(room.round + 1, 3);

        roundCount.textContent = `Ronda ${currentRound || 1}/3`;
      }

      if (room.status === "result" || room.status === "finished") {
        stopCountdown();
        moveButtons.forEach((button) => (button.disabled = true));
        if (moveContainer) moveContainer.hidden = true;

        if (room.lastResult?.timedOut) {
          if (battle) battle.hidden = true;
          showResult(room);
          return;
        }

        if (animatedRound !== room.round) {
          animatedRound = room.round;
          animationFinished = false;

          if (resultPanel) resultPanel.hidden = true;
          if (battle) battle.hidden = false;

          // Primer jugador arriba y segundo jugador abajo en ambas pantallas.
          const [playerOne, playerTwo] = room.players;
          const moveOne = room.moves[playerOne.id] as GameMove;
          const moveTwo = room.moves[playerTwo.id] as GameMove;

          if (topHand) topHand.textContent = moveEmojis[moveOne] || "";
          if (bottomHand) bottomHand.textContent = moveEmojis[moveTwo] || "";

          window.setTimeout(() => {
            if (animatedRound !== room.round) return;
            animationFinished = true;
            if (battle) battle.hidden = true;
            showResult(room);
          }, 1400);

          return;
        }

        if (animationFinished) {
          if (battle) battle.hidden = true;
          showResult(room);
        }

        return;
      }

      if (resultPanel) resultPanel.hidden = true;
      if (battle) battle.hidden = true;
      if (moveContainer) moveContainer.hidden = false;
      if (exitButton) exitButton.textContent = "Abandonar partida";

      if (room.status === "waiting") {
        stopCountdown();
        moveButtons.forEach((button) => (button.disabled = true));
        return;
      }

      if (room.status === "ready" || room.status === "playing") {
        const myMove = room.moves[activePlayerId];

        if (!room.roundStartedAt) {
          stopCountdown();
          moveButtons.forEach((button) => (button.disabled = true));
          return;
        }

        if (myMove) {
          stopCountdown();
          moveButtons.forEach((button) => (button.disabled = true));
          return;
        }

        startCountdown(room);
      }
    } catch (error) {
      if (error instanceof Error) showError(error.message);
    }
  }

  async function submitRoundAction() {
    try {
      await nextRound(activeRoomId, activePlayerId);
      await refreshRoom();
    } catch (error) {
      showError(
        error instanceof Error
          ? error.message
          : "No se pudo continuar la partida."
      );
    }
  }

  async function abandonGame() {
    if (!exitButton) return;

    exitButton.disabled = true;
    exitButton.textContent = "Avisando al rival...";

    try {
      const response = await fetch(
        `${API_URL}/rooms/${encodeURIComponent(activeRoomId)}/abandon`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerId: activePlayerId }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo abandonar la partida.");
      }

      await refreshRoom();
    } catch (error) {
      exitButton.disabled = false;
      exitButton.textContent = "Abandonar partida";
      showError(
        error instanceof Error
          ? error.message
          : "No se pudo abandonar la partida."
      );
    }
  }

  moveButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      if (!activeDeadline || Date.now() >= activeDeadline) return;

      const move = button.dataset.move as GameMove;
      moveButtons.forEach((item) => (item.disabled = true));

      try {
        await sendMove(activeRoomId, activePlayerId, move);
        await refreshRoom();
      } catch (error) {
        showError(
          error instanceof Error
            ? error.message
            : "No se pudo enviar la jugada."
        );
        await refreshRoom();
      }
    });
  });

  nextRoundButton?.addEventListener("click", () => {
    nextRoundButton.disabled = true;
    void submitRoundAction();
  });

  rematchButton?.addEventListener("click", () => {
    rematchButton.disabled = true;
    void submitRoundAction();
  });

  exitButton?.addEventListener("click", async () => {
    try {
      const room = (await getRoom(activeRoomId)) as MatchRoom;

      if (room.status === "finished") {
        navigate("/");
        return;
      }

      await abandonGame();
    } catch (error) {
      showError(
        error instanceof Error
          ? error.message
          : "No se pudo cargar la partida."
      );
    }
  });

  void refreshRoom();

  const interval = window.setInterval(() => void refreshRoom(), 1000);
  window.addEventListener(
    "hashchange",
    () => {
      window.clearInterval(interval);
      window.clearInterval(countdownTimer);
    },
    { once: true }
  );
}