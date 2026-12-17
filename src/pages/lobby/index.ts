import { getRoom } from "../../api";
import { navigate } from "../../router";

type LobbyRoom = Awaited<ReturnType<typeof getRoom>> & {
  roundStartedAt?: number | null;
  startedById?: string | null;
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export function LobbyPage(container: Element) {
  const roomId = localStorage.getItem("roomId");
  const playerId = localStorage.getItem("playerId");

  if (!roomId || !playerId) {
    navigate("/");
    return;
  }

  container.innerHTML = `
    <main class="lobby-page">
      <header class="lobby-header">
        <p class="lobby-eyebrow">PIEDRA, PAPEL O TIJERA</p>
        <h1>Sala</h1>
      </header>

      <section class="lobby-card">
        <p class="lobby-label">Código para invitar</p>
        <p id="room-code" class="lobby-code"></p>
        <p id="lobby-status" class="lobby-status">Cargando sala...</p>
        <ul id="players" class="lobby-players"></ul>

        <div class="lobby-actions">
          <button id="start-game" class="lobby-primary" hidden>
            Empezar a jugar
          </button>
          <button id="back-home" class="lobby-secondary">
            Volver al inicio
          </button>
        </div>
      </section>
    </main>
  `;

  container.querySelector("#room-code")!.textContent = roomId;

  const status = container.querySelector<HTMLElement>("#lobby-status");
  const startButton =
    container.querySelector<HTMLButtonElement>("#start-game");
  let navigatingToGame = false;

  async function refresh() {
    try {
      const room = (await getRoom(roomId)) as LobbyRoom;
      const playersList =
        container.querySelector<HTMLUListElement>("#players");

      if (playersList) {
        playersList.replaceChildren(
          ...room.players.map((player, index) => {
            const item = document.createElement("li");
            item.className = "lobby-player";

            const number = document.createElement("span");
            number.className = "lobby-player-number";
            number.textContent = String(index + 1);

            const name = document.createElement("span");
            name.className = "lobby-player-name";
            name.textContent = player.name;

            item.append(number, name);
            return item;
          })
        );
      }

      if (room.roundStartedAt) {
        startButton?.setAttribute("hidden", "");

        const starter = room.players.find(
          (player) => player.id === room.startedById
        );

        if (status) {
          status.textContent = `${starter?.name || "Un jugador"} inició el juego. ¡Vamos!`;
        }

        if (!navigatingToGame) {
          navigatingToGame = true;
          window.setTimeout(() => navigate("/play"), 900);
        }

        return;
      }

      if (status) {
        status.textContent =
          room.status === "waiting"
            ? "Esperando al segundo jugador..."
            : "¡Ya están los dos jugadores! La sala está lista.";
      }

      if (startButton) {
        startButton.hidden = room.status !== "ready";
      }
    } catch {
      if (status) status.textContent = "No se pudo actualizar la sala.";
    }
  }

  startButton?.addEventListener("click", async () => {
    startButton.disabled = true;
    startButton.textContent = "Iniciando...";

    try {
      const response = await fetch(
        `${API_URL}/rooms/${encodeURIComponent(roomId)}/start`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerId }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo iniciar.");

      navigate("/play");
    } catch (error) {
      startButton.disabled = false;
      startButton.textContent = "Empezar a jugar";
      if (status) {
        status.textContent =
          error instanceof Error ? error.message : "No se pudo iniciar.";
      }
    }
  });

  container.querySelector("#back-home")?.addEventListener("click", () => {
    navigate("/");
  });

  void refresh();

  const interval = window.setInterval(() => void refresh(), 1000);
  window.addEventListener(
    "hashchange",
    () => window.clearInterval(interval),
    { once: true }
  );
}